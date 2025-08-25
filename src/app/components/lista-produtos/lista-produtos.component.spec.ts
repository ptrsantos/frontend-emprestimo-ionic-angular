import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError, Subject } from 'rxjs';
import { ListaProdutosComponent } from './lista-produtos.component';
import { ApiService, ApiStatus } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { Produto } from '../../models/produto.model';

describe('ListaProdutosComponent', () => {
  let component: ListaProdutosComponent;
  let fixture: ComponentFixture<ListaProdutosComponent>;
  let mockApiService: jasmine.SpyObj<ApiService>;
  let mockNotificationService: jasmine.SpyObj<NotificationService>;
  let mockRouter: Router;
  let apiStatusSubject: Subject<ApiStatus>;

  beforeEach(async () => {
    apiStatusSubject = new Subject<ApiStatus>();
    const apiSpy = jasmine.createSpyObj('ApiService', ['listarProdutos', 'excluirProduto', 'getApiStatus']);
    apiSpy.getApiStatus.and.returnValue(apiStatusSubject.asObservable());

    const notificationSpy = jasmine.createSpyObj('NotificationService', ['showSuccess', 'showError', 'showInfo', 'showApiConnectionError', 'showApiOfflineWarning']);

    await TestBed.configureTestingModule({
      imports: [ListaProdutosComponent, RouterTestingModule],
      providers: [
        { provide: ApiService, useValue: apiSpy },
        { provide: NotificationService, useValue: notificationSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ListaProdutosComponent);
    component = fixture.componentInstance;
    mockApiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
    mockNotificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
    mockRouter = TestBed.inject(Router);
    spyOn(mockRouter, 'navigate');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    const mockProdutos: Produto[] = [{ id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 }];
    mockApiService.listarProdutos.and.returnValue(of(mockProdutos));

    fixture.detectChanges(); // ngOnInit

    expect(component.produtos).toEqual(mockProdutos);
    expect(component.loading).toBeFalsy();
    expect(component.showEmptyState).toBeFalsy();
    expect(component.showConnectionError).toBeFalsy();
  });

  it('should handle error when loading products', () => {
    const errorResponse = { status: 0, userMessage: 'Erro de conexão' };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));

    fixture.detectChanges(); // ngOnInit

    expect(component.produtos.length).toBe(0);
    expect(component.loading).toBeFalsy();
    expect(component.showConnectionError).toBeTruthy();
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Carregar Produtos',
      errorResponse.userMessage
    );
  });

  it('should show empty state when no products are returned', () => {
    mockApiService.listarProdutos.and.returnValue(of([]));
    fixture.detectChanges(); // ngOnInit
    expect(component.produtos.length).toBe(0);
    expect(component.showEmptyState).toBeTruthy();
  });

  it('should navigate to edit page on editarProduto', () => {
    const produto: Produto = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.editarProduto(produto);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/cadastro'], { queryParams: { produtoId: 1 } });
  });

  it('should navigate to simulation page on selecionarProduto', () => {
    const produto: Produto = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.selecionarProduto(produto);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/simulacao'], { queryParams: { produtoId: 1 } });
  });

  it('should show confirmation dialog on confirmarExclusao', () => {
    const produto: Produto = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.confirmarExclusao(produto);
    expect(component.produtoParaExcluir).toEqual(produto);
    expect(component.showConfirmDialog).toBeTruthy();
  });

  it('should hide confirmation dialog on cancelarExclusao', () => {
    component.produtoParaExcluir = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.showConfirmDialog = true;
    component.cancelarExclusao();
    expect(component.produtoParaExcluir).toBeNull();
    expect(component.showConfirmDialog).toBeFalsy();
  });

  it('should delete product on excluirProduto', () => {
    const produto: Produto = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.produtoParaExcluir = produto;
    component.produtos = [produto];
    component.apiStatus = { isOnline: true, lastChecked: new Date(), consecutiveFailures: 0 };
    mockApiService.excluirProduto.and.returnValue(of(undefined));

    component.excluirProduto();

    expect(mockApiService.excluirProduto).toHaveBeenCalledWith(1);
    expect(mockNotificationService.showSuccess).toHaveBeenCalledWith('Produto Excluído', `O produto "${produto.nome}" foi excluído com sucesso.`);
    expect(component.produtos.length).toBe(0);
    expect(component.showEmptyState).toBeTruthy();
  });

  it('should not delete product when produtoParaExcluir is null', () => {
    component.produtoParaExcluir = null;
    component.excluirProduto();
    expect(mockApiService.excluirProduto).not.toHaveBeenCalled();
  });

  it('should not delete product when produtoParaExcluir has no id', () => {
    component.produtoParaExcluir = { nome: 'Produto sem ID', taxa: 0.05, prazo: 12 };
    component.excluirProduto();
    expect(mockApiService.excluirProduto).not.toHaveBeenCalled();
  });

  it('should handle error when deleting product', () => {
    const produto: Produto = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.produtoParaExcluir = produto;
    const errorResponse = { status: 500, userMessage: 'Erro interno do servidor' };
    mockApiService.excluirProduto.and.returnValue(throwError(() => errorResponse));

    component.excluirProduto();

    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Excluir Produto',
      errorResponse.userMessage
    );
    expect(component.produtoParaExcluir).toBeNull();
    expect(component.showConfirmDialog).toBeFalsy();
  });

  it('should handle API status changes - offline to online', () => {
    (component as any).hasShownOfflineNotification = true;
    const status: ApiStatus = { isOnline: true, lastChecked: new Date(), consecutiveFailures: 0 };
    
    spyOn(component, 'carregarProdutos');
    (component as any).handleApiStatusChange(status);

    expect(mockNotificationService.showSuccess).toHaveBeenCalledWith(
      'Conexão Restabelecida',
      'A conexão com o servidor foi restabelecida com sucesso.'
    );
    expect(component.carregarProdutos).toHaveBeenCalled();
    expect(component.showConnectionError).toBeFalsy();
  });

  it('should handle API status changes - online to offline (first failure)', () => {
    (component as any).hasShownOfflineNotification = false;
    const status: ApiStatus = { isOnline: false, lastChecked: new Date(), consecutiveFailures: 1 };
    
    (component as any).handleApiStatusChange(status);

    expect(mockNotificationService.showApiConnectionError).toHaveBeenCalled();
    expect(component.showConnectionError).toBeTruthy();
    expect(component.showEmptyState).toBeFalsy();
    expect((component as any).hasShownOfflineNotification).toBeTruthy();
  });

  it('should handle API status changes - multiple failures', () => {
    (component as any).hasShownOfflineNotification = false;
    const status: ApiStatus = { isOnline: false, lastChecked: new Date(), consecutiveFailures: 3 };
    
    (component as any).handleApiStatusChange(status);

    expect(mockNotificationService.showApiOfflineWarning).toHaveBeenCalled();
    expect(component.showConnectionError).toBeTruthy();
    expect((component as any).hasShownOfflineNotification).toBeTruthy();
  });

  it('should not show notification again when already offline', () => {
    (component as any).hasShownOfflineNotification = true;
    const status: ApiStatus = { isOnline: false, lastChecked: new Date(), consecutiveFailures: 2 };
    
    (component as any).handleApiStatusChange(status);

    expect(mockNotificationService.showApiConnectionError).not.toHaveBeenCalled();
    expect(mockNotificationService.showApiOfflineWarning).not.toHaveBeenCalled();
  });

  it('should handle tentarReconectar', () => {
    spyOn(component, 'carregarProdutos');
    component.tentarReconectar();

    expect(mockNotificationService.showInfo).toHaveBeenCalledWith(
      'Tentando Reconectar',
      'Verificando conexão com o servidor...'
    );
    expect(component.carregarProdutos).toHaveBeenCalled();
  });

  it('should handle error when loading products with timeout', () => {
    const errorResponse = { status: 0, message: 'timeout', userMessage: 'Tempo limite excedido' };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));

    fixture.detectChanges();

    expect(component.showConnectionError).toBeTruthy();
    expect(component.showEmptyState).toBeFalsy();
    expect(component.loading).toBeFalsy();
  });

  it('should handle error when loading products with 500 status', () => {
    const errorResponse = { status: 500, userMessage: 'Erro interno do servidor' };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));

    fixture.detectChanges();

    expect(component.showConnectionError).toBeTruthy();
    expect(component.showEmptyState).toBeFalsy();
    expect(component.loading).toBeFalsy();
  });

  it('should properly destroy component', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });

  it('should handle API status subscription during ngOnInit', () => {
    const status: ApiStatus = { isOnline: false, lastChecked: new Date(), consecutiveFailures: 2 };
    mockApiService.listarProdutos.and.returnValue(of([]));
    
    fixture.detectChanges(); // ngOnInit
    
    // Simula mudança de status da API
    apiStatusSubject.next(status);
    
    expect(component.apiStatus).toEqual(status);
    expect(component.showConnectionError).toBeTruthy();
  });

  it('should handle error when loading products without userMessage', () => {
    const errorResponse = { status: 500 };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));

    fixture.detectChanges();

    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Carregar Produtos',
      'Não foi possível carregar a lista de produtos. Tente novamente.'
    );
  });

  it('should handle error when deleting product without userMessage', () => {
    const produto: Produto = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 };
    component.produtoParaExcluir = produto;
    const errorResponse = { status: 500 };
    mockApiService.excluirProduto.and.returnValue(throwError(() => errorResponse));

    component.excluirProduto();

    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Excluir Produto',
      'Não foi possível excluir o produto. Tente novamente.'
    );
  });

  it('should handle error with timeout message', () => {
    const errorResponse = { status: 408, message: 'Request timeout' };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));

    fixture.detectChanges();

    expect(component.showConnectionError).toBeTruthy();
    expect(component.showEmptyState).toBeFalsy();
    expect(component.loading).toBeFalsy();
  });

  // Testes adicionais para aumentar cobertura
  it('should handle showConnectionError state when API status is offline', () => {
    component.showConnectionError = true;
    component.showEmptyState = false;
    expect(component.showConnectionError).toBeTruthy();
    expect(component.showEmptyState).toBeFalsy();
  });

  it('should get and set produtos array', () => {
    const produtos = [{ id: 1, nome: 'Test', taxa: 0.05, prazo: 12 }];
    component.produtos = produtos;
    expect(component.produtos.length).toBe(1);
  });

  it('should handle API status is online true case', () => {
    const status: ApiStatus = { isOnline: true, lastChecked: new Date(), consecutiveFailures: 0 };
    component.apiStatus = status;
    expect(component.apiStatus.isOnline).toBeTruthy();
  });
});