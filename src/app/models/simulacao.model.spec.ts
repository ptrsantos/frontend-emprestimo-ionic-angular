import { TestBed } from '@angular/core/testing';
import { SimulacaoRequest, SimulacaoResponse, MemoriaCalculo } from './simulacao.model';

describe('Simulacao Models', () => {
  it('should create a valid SimulacaoRequest', () => {
    const request: SimulacaoRequest = {
      produtoId: 1,
      valorEmprestimo: 10000,
      numeroMeses: 12
    };

    expect(request.produtoId).toBe(1);
    expect(request.valorEmprestimo).toBe(10000);
    expect(request.numeroMeses).toBe(12);
  });

  it('should create a valid SimulacaoResponse', () => {
    const response: SimulacaoResponse = {
      produto: 'Empréstimo Pessoal',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo: []
    };

    expect(response.produto).toBe('Empréstimo Pessoal');
    expect(response.valorSolicitado).toBe(10000);
    expect(response.prazo).toBe(12);
    expect(response.taxaEfetivaMensal).toBe(1.39);
    expect(response.parcelaMensal).toBe(931.50);
    expect(response.valorTotalComJuros).toBe(11178.00);
    expect(Array.isArray(response.memoriaCalculo)).toBeTruthy();
  });

  it('should create a valid MemoriaCalculo', () => {
    const memoria: MemoriaCalculo = {
      mes: 1,
      juros: 139.78,
      amortizacao: 791.72,
      saldo: 9208.28
    };

    expect(memoria.mes).toBe(1);
    expect(memoria.juros).toBe(139.78);
    expect(memoria.amortizacao).toBe(791.72);
    expect(memoria.saldo).toBe(9208.28);
  });

  it('should validate all properties types', () => {
    const request: SimulacaoRequest = {
      produtoId: 1,
      valorEmprestimo: 10000,
      numeroMeses: 12
    };

    expect(typeof request.produtoId).toBe('number');
    expect(typeof request.valorEmprestimo).toBe('number');
    expect(typeof request.numeroMeses).toBe('number');
  });

  it('should create response with memoria calculo array', () => {
    const memoriaCalculo: MemoriaCalculo[] = [
      { mes: 1, juros: 139.78, amortizacao: 791.72, saldo: 9208.28 },
      { mes: 2, juros: 128.74, amortizacao: 802.76, saldo: 8405.52 }
    ];

    const response: SimulacaoResponse = {
      produto: 'Teste',
      valorSolicitado: 10000,
      prazo: 12,
      taxaEfetivaMensal: 1.39,
      parcelaMensal: 931.50,
      valorTotalComJuros: 11178.00,
      memoriaCalculo
    };

    expect(response.memoriaCalculo.length).toBe(2);
    expect(response.memoriaCalculo[0].mes).toBe(1);
    expect(response.memoriaCalculo[1].mes).toBe(2);
  });
});