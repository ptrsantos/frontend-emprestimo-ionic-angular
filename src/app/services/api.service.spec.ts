import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService } from './api.service';
import { Produto } from '../models/produto.model';
import { SimulacaoRequest, SimulacaoResponse } from '../models/simulacao.model';
import { environment } from '../../environments/environment';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch products', () => {
    const mockProdutos: Produto[] = [
      { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 },
      { id: 2, nome: 'Produto 2', taxa: 0.03, prazo: 24 }
    ];

    service.listarProdutos().subscribe(produtos => {
      expect(produtos.length).toBe(2);
      expect(produtos).toEqual(mockProdutos);
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    expect(req.request.method).toBe('GET');
    req.flush(mockProdutos);
  });

  it('should create product', () => {
    const newProduto: Omit<Produto, 'id'> = {
      nome: 'Novo Produto',
      taxa: 0.04,
      prazo: 18
    };
    const createdProduto: Produto = { id: 3, ...newProduto };

    service.cadastrarProduto(newProduto).subscribe(produto => {
      expect(produto).toEqual(createdProduto);
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    expect(req.request.method).toBe('POST');
    req.flush(createdProduto);
  });

  it('should update product', () => {
    const updatedProduto: Omit<Produto, 'id'> = {
      nome: 'Produto Atualizado',
      taxa: 0.06,
      prazo: 36
    };
    const produto: Produto = { id: 1, ...updatedProduto };

    service.atualizarProduto(1, updatedProduto).subscribe(result => {
      expect(result).toEqual(produto);
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(produto);
  });

  it('should delete product', () => {
    service.excluirProduto(1).subscribe();

    const req = httpMock.expectOne(`${apiUrl}/produtos/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });

  it('should simulate loan', () => {
    const simulacaoRequest: SimulacaoRequest = {
      produtoId: 1,
      valorEmprestimo: 10000,
      numeroMeses: 12
    };
    
    const simulacaoResponse: SimulacaoResponse = {
      produto: 'Produto Teste',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo: [
        { mes: 1, juros: 139.78, amortizacao: 791.72, saldo: 9208.28 }
      ]
    };

    service.simularEmprestimo(simulacaoRequest).subscribe(response => {
      expect(response).toEqual(simulacaoResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/simulacoes/`);
    expect(req.request.method).toBe('POST');
    req.flush(simulacaoResponse);
  });

  it('should check API health', () => {
    service.checkApiHealth().subscribe(result => {
      expect(result).toBeDefined();
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush([]);
  });

  it('should handle errors', () => {
    service.listarProdutos().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.userMessage).toBeDefined();
        expect(error.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush('Error', { status: 500, statusText: 'Server Error' });
  });

  it('should get API status', () => {
    service.getApiStatus().subscribe(status => {
      expect(status).toBeDefined();
      expect(status.isOnline).toBeDefined();
    });
  });

  it('should handle 401 unauthorized errors', () => {
    service.listarProdutos().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.status).toBe(401);
        expect(error.userMessage).toBe('Acesso não autorizado');
      }
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
  });

  it('should handle 422 validation errors', () => {
    const produtoData = { nome: '', taxa: 0, prazo: 0 };
    
    service.cadastrarProduto(produtoData).subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.status).toBe(422);
        expect(error.userMessage).toBe('Dados inválidos fornecidos');
      }
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush({ message: 'Validation failed' }, { status: 422, statusText: 'Unprocessable Entity' });
  });

  it('should handle ErrorEvent network errors', () => {
    service.listarProdutos().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.userMessage).toBe('Erro de conexão com o servidor');
        expect(error.status).toBeUndefined();
      }
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.error(new ErrorEvent('network error', { message: 'Connection failed' }));
  });

  it('should handle timeout errors', () => {
    service.listarProdutos().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.userMessage).toBeDefined();
      }
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush({ message: 'timeout' }, { status: 408, statusText: 'Request Timeout' });
  });

  it('should handle 404 not found errors', () => {
    service.listarProdutos().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.status).toBe(404);
        expect(error.userMessage).toBeDefined();
      }
    });

    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });
  });

  it('should update API status on success', () => {
    let statusReceived: any;
    service.getApiStatus().subscribe(status => {
      statusReceived = status;
    });

    service.listarProdutos().subscribe();
    
    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush([]);
    
    expect(statusReceived.isOnline).toBe(true);
    expect(statusReceived.consecutiveFailures).toBe(0);
  });

  it('should update API status on failure', () => {
    let statusReceived: any;
    service.getApiStatus().subscribe(status => {
      statusReceived = status;
    });

    service.listarProdutos().subscribe({
      next: () => fail('should have failed'),
      error: () => {
        // Expected error
      }
    });
    
    const req = httpMock.expectOne(`${apiUrl}/produtos/`);
    req.flush({}, { status: 500, statusText: 'Server Error' });
    
    expect(statusReceived.isOnline).toBe(false);
  });
});