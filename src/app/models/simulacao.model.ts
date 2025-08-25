export interface SimulacaoRequest {
  produtoId: number;
  valorEmprestimo: number;
  numeroMeses: number;
}

export interface SimulacaoResponse {
  produto: string;
  valorEmprestimo: number;
  numeroMeses: number;
  taxaJuros: number;
  valorParcela: number;
  valorTotal: number;
  parcelas: Parcela[];
  error?: {
    header?: string;
    message?: string;
  };
}

export interface Parcela {
  mes: number;
  juros: number;
  amortizacao: number;
  saldoDevedor: number;
  valorParcela: number;
}