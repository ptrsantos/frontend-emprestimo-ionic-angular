import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { ApiService, ApiStatus } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { Produto } from '../../models/produto.model';
import { IonButton, IonSpinner, IonIcon, IonRouterLink, IonContent } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, calculator, create, trash, refresh, time, cash, checkmarkCircle, arrowBack } from 'ionicons/icons';

@Component({
  selector: 'app-lista-produtos',
  standalone: true,
  imports: [CommonModule, RouterLink, IonButton, IonSpinner, IonIcon, IonRouterLink, IonContent],
  templateUrl: './lista-produtos.component.html',
  styleUrls: ['./lista-produtos.component.css']
})
export class ListaProdutosComponent implements OnInit, OnDestroy {
  produtos: Produto[] = [];
  loading = true;
  produtoParaExcluir: Produto | null = null;
  showConfirmDialog = false;
  
  // Estados da API
  apiStatus: ApiStatus = { isOnline: true, lastChecked: new Date(), consecutiveFailures: 0 };
  showEmptyState = false;
  showConnectionError = false;
  
  private destroy$ = new Subject<void>();
  private hasShownOfflineNotification = false;

  constructor(
    private apiService: ApiService, 
    private router: Router,
    private notificationService: NotificationService
  ) {
    addIcons({ add, calculator, create, trash, refresh, time, cash, checkmarkCircle, arrowBack });
  }

  ngOnInit() {
    // Monitora o status da API
    this.apiService.getApiStatus()
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.apiStatus = status;
        this.handleApiStatusChange(status);
      });

    this.carregarProdutos();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private handleApiStatusChange(status: ApiStatus): void {
    if (!status.isOnline && status.consecutiveFailures > 0) {
      this.showConnectionError = true;
      this.showEmptyState = false;
      
      // Mostra notificação apenas uma vez por período offline
      if (!this.hasShownOfflineNotification) {
        if (status.consecutiveFailures === 1) {
          this.notificationService.showApiConnectionError();
        } else if (status.consecutiveFailures >= 3) {
          this.notificationService.showApiOfflineWarning();
        }
        this.hasShownOfflineNotification = true;
      }
    } else if (status.isOnline) {
      // API voltou online
      if (this.hasShownOfflineNotification) {
        this.notificationService.showSuccess(
          'Conexão Restabelecida',
          'A conexão com o servidor foi restabelecida com sucesso.'
        );
        this.hasShownOfflineNotification = false;
        // Recarrega os produtos quando a conexão é restabelecida
        this.carregarProdutos();
      }
      this.showConnectionError = false;
    }
  }

  carregarProdutos() {
    this.loading = true;
    this.showEmptyState = false;
    this.showConnectionError = false;

    this.apiService.listarProdutos().subscribe({
      next: (produtos) => {
        this.produtos = produtos;
        this.loading = false;
        
        // Só mostra "Nenhum produto cadastrado" se realmente não há produtos
        // O status da API será atualizado automaticamente pelo makeRequest
        if (produtos.length === 0) {
          this.showEmptyState = true;
        }
      },
      error: (error) => {
        console.error('Erro ao carregar produtos:', error);
        this.loading = false;
        
        // Só mostra erro de conexão para erros reais de conectividade
        if (error.status === 0 || error.status >= 500 || error.message?.includes('timeout')) {
          this.showConnectionError = true;
          this.showEmptyState = false;
        }
        
        // Mostra notificação de erro específica
        this.notificationService.showError(
          'Erro ao Carregar Produtos',
          error.userMessage || 'Não foi possível carregar a lista de produtos. Tente novamente.'
        );
      }
    });
  }

  selecionarProduto(produto: Produto) {
    this.router.navigate(['/simulacao'], { queryParams: { produtoId: produto.id } });
  }

  editarProduto(produto: Produto) {
    this.router.navigate(['/cadastro-produto'], { queryParams: { produtoId: produto.id } });
  }

  confirmarExclusao(produto: Produto) {
    this.produtoParaExcluir = produto;
    this.showConfirmDialog = true;
  }

  cancelarExclusao() {
    this.produtoParaExcluir = null;
    this.showConfirmDialog = false;
  }

  excluirProduto() {
    if (!this.produtoParaExcluir?.id) return;

    this.apiService.excluirProduto(this.produtoParaExcluir.id).subscribe({
      next: () => {
        this.produtos = this.produtos.filter(p => p.id !== this.produtoParaExcluir!.id);
        this.notificationService.showSuccess(
          'Produto Excluído',
          `O produto "${this.produtoParaExcluir!.nome}" foi excluído com sucesso.`
        );
        this.cancelarExclusao();
        
        // Atualiza o estado vazio se necessário
        if (this.produtos.length === 0 && this.apiStatus.isOnline) {
          this.showEmptyState = true;
        }
      },
      error: (error) => {
        console.error('Erro ao excluir produto:', error);
        this.notificationService.showError(
          'Erro ao Excluir Produto',
          error.userMessage || 'Não foi possível excluir o produto. Tente novamente.'
        );
        this.cancelarExclusao();
      }
    });
  }

  // Método para tentar reconectar manualmente
  tentarReconectar() {
    this.notificationService.showInfo(
      'Tentando Reconectar',
      'Verificando conexão com o servidor...'
    );
    this.carregarProdutos();
  }
}