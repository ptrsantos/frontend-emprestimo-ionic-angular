import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, timer } from 'rxjs';
import { catchError, retry, timeout, tap, finalize } from 'rxjs/operators';
import { Produto } from '../models/produto.model';
import { SimulacaoRequest, SimulacaoResponse } from '../models/simulacao.model';
import { environment } from '../../environments/environment';

export interface ApiStatus {
  isOnline: boolean;
  lastChecked: Date;
  consecutiveFailures: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;
  private apiStatus$ = new BehaviorSubject<ApiStatus>({
    isOnline: true,
    lastChecked: new Date(),
    consecutiveFailures: 0
  });

  constructor(private http: HttpClient) {
    // O status será atualizado com base nas requisições reais
    // Removido o monitoramento periódico automático para evitar interferências
  }

  // Observa o status da API
  getApiStatus(): Observable<ApiStatus> {
    return this.apiStatus$.asObservable();
  }

  // Verifica se a API está online usando endpoint existente
  checkApiHealth(): Observable<boolean> {
    return this.http.get<any>(`${this.apiUrl}/produtos/`, { 
      headers: { 'Cache-Control': 'no-cache' }
    }).pipe(
      timeout(5000), // 5 segundos de timeout
      tap(() => this.updateApiStatus(true)),
      catchError((error) => {
        this.updateApiStatus(false);
        return throwError(() => error);
      })
    );
  }

  // Atualiza o status da API
  private updateApiStatus(isOnline: boolean): void {
    const currentStatus = this.apiStatus$.value;
    const newStatus: ApiStatus = {
      isOnline,
      lastChecked: new Date(),
      consecutiveFailures: isOnline ? 0 : currentStatus.consecutiveFailures + 1
    };
    this.apiStatus$.next(newStatus);
  }

  // Wrapper para requisições com tratamento de erro
  private makeRequest<T>(request: Observable<T>): Observable<T> {
    return request.pipe(
      timeout(10000), // 10 segundos de timeout
      tap((response) => {
        console.log('✅ Resposta da API:', response);
        this.updateApiStatus(true);
      }),
      retry({
        count: 2,
        delay: 1000 // 1 segundo entre tentativas
      }),
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Erro na API:', error);
        console.error('Status:', error.status);
        console.error('URL:', error.url);
        console.error('Headers:', error.headers);
        
        // Só marca como offline em erros de conectividade real
        if (error.status === 0 || error.status >= 500 || error.message?.includes('timeout')) {
          this.updateApiStatus(false);
        }
        return this.handleError(error);
      })
    );
  }

  // Tratamento centralizado de erros
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Erro desconhecido';
    
    if (error.error instanceof ErrorEvent) {
      // Erro do lado do cliente
      errorMessage = `Erro de rede: ${error.error.message}`;
    } else {
      // Erro do servidor
      switch (error.status) {
        case 0:
          errorMessage = 'Servidor indisponível. Verifique sua conexão.';
          break;
        case 404:
          errorMessage = 'Recurso não encontrado.';
          break;
        case 500:
          errorMessage = 'Erro interno do servidor.';
          break;
        case 503:
          errorMessage = 'Serviço temporariamente indisponível.';
          break;
        default:
          errorMessage = `Erro ${error.status}: ${error.message}`;
      }
    }

    return throwError(() => ({
      ...error,
      userMessage: errorMessage
    }));
  }

  cadastrarProduto(produto: Omit<Produto, 'id'>): Observable<Produto> {
    console.log('🚀 Cadastrando produto:', produto);
    console.log('URL:', `${this.apiUrl}/produtos/`);
    
    return this.makeRequest(
      this.http.post<Produto>(`${this.apiUrl}/produtos/`, produto, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
    );
  }

  listarProdutos(): Observable<Produto[]> {
    return this.makeRequest(
      this.http.get<Produto[]>(`${this.apiUrl}/produtos/`)
    );
  }

  atualizarProduto(id: number, produto: Omit<Produto, 'id'>): Observable<Produto> {
    return this.makeRequest(
      this.http.put<Produto>(`${this.apiUrl}/produtos/${id}`, produto)
    );
  }

  excluirProduto(id: number): Observable<void> {
    return this.makeRequest(
      this.http.delete<void>(`${this.apiUrl}/produtos/${id}`)
    );
  }

  simularEmprestimo(simulacao: SimulacaoRequest): Observable<SimulacaoResponse> {
    return this.makeRequest(
      this.http.post<SimulacaoResponse>(`${this.apiUrl}/simulacoes/`, simulacao)
    );
  }
}