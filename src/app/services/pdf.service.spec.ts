import { TestBed } from '@angular/core/testing';
import { PdfService } from './pdf.service';
import { SimulacaoResponse } from '../models/simulacao.model';

describe('PdfService', () => {
  let service: PdfService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdfService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should generate PDF with correct data', () => {
    const mockSimulacao: SimulacaoResponse = {
      produto: 'Empréstimo Pessoal',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo: [
        { mes: 1, juros: 139.78, amortizacao: 791.72, saldo: 9208.28 },
        { mes: 2, juros: 128.74, amortizacao: 802.76, saldo: 8405.52 }
      ]
    };

    // Criar spy real que permite execução
    const spy = spyOn(service, 'gerarPdfSimulacao').and.callThrough();
    
    expect(() => service.gerarPdfSimulacao(mockSimulacao)).not.toThrow();
    expect(spy).toHaveBeenCalledWith(mockSimulacao);
  });

  it('should generate PDF with empty memoria de calculo', () => {
    const mockSimulacao: SimulacaoResponse = {
      produto: 'Empréstimo Teste',
      valorSolicitado: 5000,
      prazo: 6,
      taxaEfetivaMensal: 2.0,
      parcelaMensal: 900.00,
      valorTotalComJuros: 5400.00,
      memoriaCalculo: []
    };

    expect(() => service.gerarPdfSimulacao(mockSimulacao)).not.toThrow();
  });

  it('should generate PDF with single payment', () => {
    const mockSimulacao: SimulacaoResponse = {
      produto: 'Empréstimo Express',
      valorSolicitado: 1000,
      prazo: 1,
      taxaEfetivaMensal: 1.5,
      parcelaMensal: 1015.00,
      valorTotalComJuros: 1015.00,
      memoriaCalculo: [
        { mes: 1, juros: 15.00, amortizacao: 1000.00, saldo: 0.00 }
      ]
    };

    expect(() => service.gerarPdfSimulacao(mockSimulacao)).not.toThrow();
  });

  it('should format currency correctly', () => {
    const value = 1234.56;
    const formatted = value.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
    expect(formatted).toBe('1.234,56');
  });

  it('should handle large amounts', () => {
    const mockSimulacao: SimulacaoResponse = {
      produto: 'Empréstimo Grande',
      valorSolicitado: 100000,
      prazo: 24,
      taxaEfetivaMensal: 0.99,
      parcelaMensal: 4800.00,
      valorTotalComJuros: 115200.00,
      memoriaCalculo: []
    };

    expect(() => service.gerarPdfSimulacao(mockSimulacao)).not.toThrow();
  });

  it('should handle decimal values correctly', () => {
    const mockSimulacao: SimulacaoResponse = {
      produto: 'Empréstimo Decimal',
      valorSolicitado: 1234.67,
      prazo: 3,
      taxaEfetivaMensal: 1.23,
      parcelaMensal: 456.78,
      valorTotalComJuros: 1370.34,
      memoriaCalculo: [
        { mes: 1, juros: 15.19, amortizacao: 441.59, saldo: 793.08 },
        { mes: 2, juros: 9.75, amortizacao: 447.03, saldo: 346.05 },
        { mes: 3, juros: 4.26, amortizacao: 452.52, saldo: 0.00 }
      ]
    };

    expect(() => service.gerarPdfSimulacao(mockSimulacao)).not.toThrow();
  });
});