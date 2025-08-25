import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SimulacaoComponent } from './simulacao.component';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { PdfService } from '../../services/pdf.service';

describe('SimulacaoComponent', () => {
  let component: SimulacaoComponent;
  let fixture: ComponentFixture<SimulacaoComponent>;
  let mockApiService: jasmine.SpyObj<ApiService>;
  let mockNotificationService: jasmine.SpyObj<NotificationService>;
  let mockPdfService: jasmine.SpyObj<PdfService>;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    const apiSpy = jasmine.createSpyObj('ApiService', ['listarProdutos', 'simularEmprestimo']);
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['showSuccess', 'showError', 'showWarning']);
    const pdfSpy = jasmine.createSpyObj('PdfService', ['gerarPdfSimulacao']);
    
    mockActivatedRoute = {
      queryParams: of({})
    };

    await TestBed.configureTestingModule({
      imports: [SimulacaoComponent, ReactiveFormsModule],
      providers: [
        { provide: ApiService, useValue: apiSpy },
        { provide: NotificationService, useValue: notificationSpy },
        { provide: PdfService, useValue: pdfSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SimulacaoComponent);
    component = fixture.componentInstance;
    mockApiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
    mockNotificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
    mockPdfService = TestBed.inject(PdfService) as jasmine.SpyObj<PdfService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    const mockProdutos = [
      { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 }
    ];
    mockApiService.listarProdutos.and.returnValue(of(mockProdutos));

    component.ngOnInit();

    expect(mockApiService.listarProdutos).toHaveBeenCalled();
    expect(component.produtos).toEqual(mockProdutos);
  });

  it('should simulate loan successfully', () => {
    const mockResponse = {
      produto: 'Teste',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo: []
    };
    
    mockApiService.simularEmprestimo.and.returnValue(of(mockResponse));

    component.simulacaoForm.patchValue({
      produtoId: 1,
      valorEmprestimo: 10000,
      numeroMeses: 12
    });

    component.simular();

    expect(mockApiService.simularEmprestimo).toHaveBeenCalled();
    expect(component.resultado).toEqual(mockResponse);
    expect(mockNotificationService.showSuccess).toHaveBeenCalled();
  });

  it('should handle simulation errors', () => {
    const error = { userMessage: 'Erro de simulação' };
    mockApiService.simularEmprestimo.and.returnValue(throwError(() => error));

    component.simulacaoForm.patchValue({
      produtoId: 1,
      valorEmprestimo: 10000,
      numeroMeses: 12
    });

    component.simular();

    expect(mockNotificationService.showError).toHaveBeenCalled();
  });

  it('should format currency correctly', () => {
    const formatted = component.formatarMoeda('123456');
    expect(formatted).toBe('1.234,56');
  });

  it('should convert formatted value to number', () => {
    const number = component.converterParaNumero('1.234,56');
    expect(number).toBe(1234.56);
  });

  it('should format currency for Brazil', () => {
    const formatted = component.formatarMoedaBR(1234.56);
    expect(formatted).toBe('R$ 1.234,56');
  });

  it('should generate PDF when resultado exists', () => {
    component.resultado = {
      produto: 'Teste',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo: []
    };

    component.gerarPdf();

    expect(mockPdfService.gerarPdfSimulacao).toHaveBeenCalledWith(component.resultado);
    expect(mockNotificationService.showSuccess).toHaveBeenCalled();
  });

  it('should get selected product', () => {
    component.produtos = [
      { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 }
    ];
    component.simulacaoForm.patchValue({ produtoId: 1 });

    const selected = component.produtoSelecionado;
    expect(selected?.id).toBe(1);
  });

  it('should handle form validation', () => {
    component.simular();
    expect(mockNotificationService.showWarning).toHaveBeenCalled();
  });

  it('should handle valor emprestimo change', () => {
    const event = { target: { value: '10000' } };
    component.onValorEmprestimoChange(event);
    
    expect(component.valorEmprestimoFormatado).toBe('100,00');
  });

  it('should initialize formatted value', () => {
    component.simulacaoForm.patchValue({ valorEmprestimo: 1000 });
    component.inicializarValorFormatado();
    
    expect(component.valorEmprestimoFormatado).toBe('1.000,00');
  });

  it('should not generate PDF when resultado does not exist', () => {
    component.resultado = null;
    component.gerarPdf();
    
    expect(mockPdfService.gerarPdfSimulacao).not.toHaveBeenCalled();
    // A implementação atual não mostra warning, só não faz nada
  });

  it('should handle pre-selected product from query params', () => {
    mockActivatedRoute.queryParams = of({ produtoId: '123' });
    mockApiService.listarProdutos.and.returnValue(of([])); // Mock necessário
    
    component.ngOnInit();
    
    expect(component.simulacaoForm.get('produtoId')?.value).toBe('123');
  });

  it('should update validators when product is selected', () => {
    const produto: any = { id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 24 };
    component.produtos = [produto];
    
    component.simulacaoForm.patchValue({ produtoId: 1 });
    
    // O getter produtoSelecionado deve retornar o produto correto
    expect(component.produtoSelecionado).toEqual(produto);
  });

  it('should return undefined for produtoSelecionado when no product is selected', () => {
    component.produtos = [{ id: 1, nome: 'Produto 1', taxa: 0.05, prazo: 12 }];
    component.simulacaoForm.patchValue({ produtoId: '' });
    
    const selected = component.produtoSelecionado;
    expect(selected).toBeUndefined();
  });

  it('should handle empty string in formatarMoeda', () => {
    const formatted = component.formatarMoeda('');
    expect(formatted).toBe('');
  });

  it('should handle empty string in converterParaNumero', () => {
    const number = component.converterParaNumero('');
    expect(number).toBeNaN(); // parseFloat('') / 100 = NaN
  });

  it('should handle invalid currency format in converterParaNumero', () => {
    const number = component.converterParaNumero('invalid');
    expect(number).toBeNaN(); // parseFloat('') / 100 = NaN
  });

  it('should handle valor emprestimo change with empty value', () => {
    const event = { target: { value: '' } };
    component.onValorEmprestimoChange(event);
    
    expect(component.valorEmprestimoFormatado).toBe('');
    expect(component.simulacaoForm.get('valorEmprestimo')?.value).toBeNaN();
  });

  it('should handle valor emprestimo change with non-numeric value', () => {
    const event = { target: { value: 'abc' } };
    component.onValorEmprestimoChange(event);
    
    expect(component.valorEmprestimoFormatado).toBe('');
    expect(component.simulacaoForm.get('valorEmprestimo')?.value).toBeNaN();
  });

  it('should not update valorEmprestimoFormatado when valor is null in inicializarValorFormatado', () => {
    component.simulacaoForm.patchValue({ valorEmprestimo: null });
    component.inicializarValorFormatado();
    
    expect(component.valorEmprestimoFormatado).toBe('');
  });

  // Testes adicionais para aumentar cobertura
  it('should handle formatarMoeda edge cases', () => {
    expect(component.formatarMoeda('')).toBe('');
    expect(component.formatarMoeda('0')).toBe('0,00'); // Retorna sem R$
    expect(component.formatarMoeda('100')).toBe('1,00'); // Retorna sem R$
  });

  it('should test getter produtoSelecionado with no product', () => {
    component.produtos = [];
    component.simulacaoForm.patchValue({ produtoId: 999 });
    expect(component.produtoSelecionado).toBeUndefined();
  });

  it('should handle simulate success with PDF generation', () => {
    const mockResultado = { 
      produto: 'Test', 
      valorSolicitado: 10000, 
      prazo: 12, 
      taxaEfetivaMensal: 1.5,
      parcelaMensal: 100, 
      valorTotalComJuros: 1200,
      memoriaCalculo: []
    };
    component.resultado = mockResultado;
    component.gerarPdf();
    
    expect(mockPdfService.gerarPdfSimulacao).toHaveBeenCalledWith(mockResultado);
  });

  it('should handle error when loading products without userMessage', () => {
    const errorResponse = { status: 500 };
    mockApiService.listarProdutos.and.returnValue(throwError(() => errorResponse));
    spyOn(console, 'error');

    component.carregarProdutos();

    expect(console.error).toHaveBeenCalledWith('Erro ao carregar produtos:', errorResponse);
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      'Erro ao Carregar Produtos',
      'Não foi possível carregar a lista de produtos.'
    );
  });

  it('should handle simulation with no produto found', () => {
    component.produtos = [];
    component.simulacaoForm.patchValue({
      produtoId: 999,
      valorEmprestimo: 10000,
      numeroMeses: 12
    });
    mockApiService.simularEmprestimo.and.returnValue(of({
      produto: 'Produto Teste',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo: []
    }));

    component.simular();

    expect(mockApiService.simularEmprestimo).toHaveBeenCalled();
  });
});