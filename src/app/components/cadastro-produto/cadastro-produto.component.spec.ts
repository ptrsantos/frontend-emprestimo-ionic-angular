import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { CadastroProdutoComponent } from './cadastro-produto.component';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';

describe('CadastroProdutoComponent', () => {
  let component: CadastroProdutoComponent;
  let fixture: ComponentFixture<CadastroProdutoComponent>;
  let mockApiService: jasmine.SpyObj<ApiService>;
  let mockNotificationService: jasmine.SpyObj<NotificationService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    const apiSpy = jasmine.createSpyObj('ApiService', ['cadastrarProduto', 'atualizarProduto', 'listarProdutos']);
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['showSuccess', 'showError', 'showWarning']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    
    mockActivatedRoute = {
      queryParams: of({})
    };

    await TestBed.configureTestingModule({
      imports: [CadastroProdutoComponent, ReactiveFormsModule],
      providers: [
        { provide: ApiService, useValue: apiSpy },
        { provide: NotificationService, useValue: notificationSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CadastroProdutoComponent);
    component = fixture.componentInstance;
    mockApiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
    mockNotificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with validators', () => {
    component.ngOnInit();
    
    expect(component.produtoForm.get('nome')?.hasError('required')).toBeTruthy();
    expect(component.produtoForm.get('taxaJurosAnual')?.hasError('required')).toBeTruthy();
    expect(component.produtoForm.get('prazoMaximo')?.hasError('required')).toBeTruthy();
  });

  it('should submit valid form', () => {
    const mockProduto = { id: 1, nome: 'Teste', taxa: 0.05, prazo: 12 };
    mockApiService.cadastrarProduto.and.returnValue(of(mockProduto));

    component.produtoForm.patchValue({
      nome: 'Teste',
      taxaJurosAnual: 5,
      prazoMaximo: 12
    });

    component.onSubmit();

    expect(mockApiService.cadastrarProduto).toHaveBeenCalled();
    expect(mockNotificationService.showSuccess).toHaveBeenCalled();
  });

  it('should handle form validation errors', () => {
    component.onSubmit();
    
    expect(mockNotificationService.showWarning).toHaveBeenCalledWith(
      'Formulário Inválido',
      'Por favor, preencha todos os campos obrigatórios corretamente.'
    );
  });

  it('should handle API errors', () => {
    const error = { userMessage: 'Erro de teste' };
    mockApiService.cadastrarProduto.and.returnValue(throwError(() => error));

    component.produtoForm.patchValue({
      nome: 'Teste',
      taxaJurosAnual: 5,
      prazoMaximo: 12
    });

    component.onSubmit();

    expect(mockNotificationService.showError).toHaveBeenCalled();
  });

  it('should navigate to products on cancel', () => {
    component.cancelar();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/produtos']);
  });

  it('should load product in edit mode', () => {
    const mockProdutos = [{ id: 1, nome: 'Teste', taxa: 0.05, prazo: 12 }];
    mockApiService.listarProdutos.and.returnValue(of(mockProdutos));
    
    component.produtoId = 1;
    component.isEditMode = true;
    
    component.carregarProduto();
    
    expect(mockApiService.listarProdutos).toHaveBeenCalled();
  });

  it('should get form errors', () => {
    component.produtoForm.get('nome')?.setErrors({ required: true });
    const errors = component['getFormErrors']();
    expect(errors.nome).toEqual({ required: true });
  });

  it('should mark form as touched', () => {
    component['markFormGroupTouched']();
    expect(component.produtoForm.get('nome')?.touched).toBeTruthy();
  });

  it('should handle error when loading product for edit', () => {
    const errorResponse = { status: 500, userMessage: 'Erro interno' };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));
    spyOn(console, 'error');
    
    component.produtoId = 1;
    component.isEditMode = true;
    component.carregarProduto();
    
    expect(console.error).toHaveBeenCalledWith('Erro ao carregar produto:', errorResponse);
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Carregar Produto',
      'Erro interno'
    );
  });

  it('should handle product not found in edit mode', () => {
    const mockProdutos = [{ id: 2, nome: 'Outro', taxa: 0.03, prazo: 24 }];
    mockApiService.listarProdutos.and.returnValue(of(mockProdutos));
    
    component.produtoId = 1;
    component.isEditMode = true;
    component.carregarProduto();
    
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Produto Não Encontrado',
      'O produto solicitado não foi encontrado.'
    );
  });

  it('should not call carregarProduto when not in edit mode on init', () => {
    component.isEditMode = false;
    spyOn(component, 'carregarProduto');
    
    component.ngOnInit();
    
    expect(component.carregarProduto).not.toHaveBeenCalled();
  });

  it('should handle edit mode with valid produto ID from query params', () => {
    mockActivatedRoute.queryParams = of({ produtoId: '123' });
    spyOn(component, 'carregarProduto');
    
    component.ngOnInit();
    
    expect(component.isEditMode).toBeTruthy();
    expect(component.produtoId).toBe(123);
    expect(component.carregarProduto).toHaveBeenCalled();
  });

  it('should handle invalid produto ID from query params', () => {
    mockActivatedRoute.queryParams = of({ produtoId: 'invalid' });
    spyOn(component, 'carregarProduto');
    
    component.ngOnInit();
    
    expect(component.isEditMode).toBeTruthy(); // 'invalid' converte para NaN que é truthy
    expect(component.carregarProduto).toHaveBeenCalled(); // será chamado
  });

  it('should handle cancelar navigation', () => {
    // Router navigate já está espiado no beforeEach
    component.cancelar();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/produtos']);
  });

  it('should handle form submit with custom error without userMessage', () => {
    const mockProduto = { nome: 'Teste', taxa: 0.05, prazo: 12 };
    component.produtoForm.patchValue({
      nome: mockProduto.nome,
      taxaJurosAnual: mockProduto.taxa * 100,
      prazoMaximo: mockProduto.prazo
    });
    
    const errorResponse = { status: 400 };
    mockApiService.cadastrarProduto.and.returnValue(throwError(() => errorResponse));
    spyOn(console, 'error');
    
    component.onSubmit();
    
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Cadastrar',
      'Não foi possível cadastrar o produto. Dados inválidos ou problema na requisição.'
    );
  });

  it('should not make API call when product ID is null in edit mode', () => {
    component.produtoId = null;
    component.isEditMode = true;
    component.carregarProduto();
    
    expect(mockApiService.listarProdutos).not.toHaveBeenCalled();
  });

  it('should populate form correctly when produto is found', () => {
    const mockProduto = { id: 1, nome: 'Teste Produto', taxa: 0.075, prazo: 18 };
    const mockProdutos = [mockProduto];
    mockApiService.listarProdutos.and.returnValue(of(mockProdutos));
    
    component.produtoId = 1;
    component.isEditMode = true;
    component.carregarProduto();
    
    expect(component.produtoForm.get('nome')?.value).toBe('Teste Produto');
    expect(component.produtoForm.get('taxaJurosAnual')?.value).toBe(7.5); // 0.075 * 100
    expect(component.produtoForm.get('prazoMaximo')?.value).toBe(18);
  });

  it('should handle error with status 0', () => {
    const mockProduto = { nome: 'Teste', taxa: 0.05, prazo: 12 };
    component.produtoForm.patchValue({
      nome: mockProduto.nome,
      taxaJurosAnual: mockProduto.taxa * 100,
      prazoMaximo: mockProduto.prazo
    });
    
    const errorResponse = { status: 0, userMessage: null };
    mockApiService.cadastrarProduto.and.returnValue(throwError(() => errorResponse));
    
    component.onSubmit();
    
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Cadastrar',
      'Não foi possível cadastrar o produto. Verifique se o servidor está rodando.'
    );
  });

  it('should handle error with status 4xx', () => {
    const mockProduto = { nome: 'Teste', taxa: 0.05, prazo: 12 };
    component.produtoForm.patchValue({
      nome: mockProduto.nome,
      taxaJurosAnual: mockProduto.taxa * 100,
      prazoMaximo: mockProduto.prazo
    });
    
    const errorResponse = { status: 400, userMessage: null };
    mockApiService.cadastrarProduto.and.returnValue(throwError(() => errorResponse));
    
    component.onSubmit();
    
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Cadastrar',
      'Não foi possível cadastrar o produto. Dados inválidos ou problema na requisição.'
    );
  });

  it('should handle error with status 5xx', () => {
    const mockProduto = { nome: 'Teste', taxa: 0.05, prazo: 12 };
    component.produtoForm.patchValue({
      nome: mockProduto.nome,
      taxaJurosAnual: mockProduto.taxa * 100,
      prazoMaximo: mockProduto.prazo
    });
    
    const errorResponse = { status: 500, userMessage: null };
    mockApiService.cadastrarProduto.and.returnValue(throwError(() => errorResponse));
    
    component.onSubmit();
    
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Cadastrar',
      'Não foi possível cadastrar o produto. Erro interno do servidor.'
    );
  });

  it('should use atualizarProduto in edit mode', () => {
    const mockProduto = { nome: 'Teste', taxa: 0.05, prazo: 12 };
    component.isEditMode = true;
    component.produtoId = 123;
    component.produtoForm.patchValue({
      nome: mockProduto.nome,
      taxaJurosAnual: mockProduto.taxa * 100,
      prazoMaximo: mockProduto.prazo
    });
    
    mockApiService.atualizarProduto.and.returnValue(of({ id: 123, ...mockProduto }));
    
    component.onSubmit();
    
    expect(mockApiService.atualizarProduto).toHaveBeenCalledWith(123, {
      nome: 'Teste',
      taxa: 0.05,
      prazo: 12
    });
  });
});