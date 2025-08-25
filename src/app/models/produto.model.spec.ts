import { TestBed } from '@angular/core/testing';
import { Produto } from './produto.model';

describe('Produto Model', () => {
  it('should create a valid produto', () => {
    const produto: Produto = {
      id: 1,
      nome: 'Empréstimo Pessoal',
      taxa: 0.125,
      prazo: 60
    };

    expect(produto.id).toBe(1);
    expect(produto.nome).toBe('Empréstimo Pessoal');
    expect(produto.taxa).toBe(0.125);
    expect(produto.prazo).toBe(60);
  });

  it('should create produto without id', () => {
    const produto: Omit<Produto, 'id'> = {
      nome: 'Financiamento Imóvel',
      taxa: 0.125,
      prazo: 360
    };

    expect(produto.nome).toBe('Financiamento Imóvel');
    expect('id' in produto).toBeFalsy();
  });

  it('should validate produto properties types', () => {
    const produto: Produto = {
      id: 1,
      nome: 'Teste',
      taxa: 0.01,
      prazo: 12
    };

    expect(typeof produto.id).toBe('number');
    expect(typeof produto.nome).toBe('string');
    expect(typeof produto.taxa).toBe('number');
    expect(typeof produto.prazo).toBe('number');
  });

  it('should allow optional id', () => {
    const produto: Produto = {
      nome: 'Produto Sem ID',
      taxa: 0.05,
      prazo: 24
    };

    expect(produto.id).toBeUndefined();
    expect(produto.nome).toBe('Produto Sem ID');
  });
});