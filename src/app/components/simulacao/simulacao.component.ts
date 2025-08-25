import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButton, 
  IonIcon, 
  IonInput, 
  IonSelect, 
  IonSelectOption, 
  IonItem, 
  IonLabel, 
  IonCard, 
  IonCardHeader, 
  IonCardTitle, 
  IonCardSubtitle, 
  IonCardContent,
  IonList,
  IonGrid,
  IonRow,
  IonCol,
  IonText,
  IonLoading,
  IonAlert,
  IonBackButton,
  IonButtons,
  IonNote,
  IonSpinner,
  IonRouterLink
} from '@ionic/angular/standalone';
// Ícones serão referenciados diretamente pelos nomes no template

import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { PdfService } from '../../services/pdf.service';
import { Produto } from '../../models/produto.model';
import { SimulacaoRequest, SimulacaoResponse } from '../../models/simulacao.model';

@Component({
  selector: 'app-simulacao',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    ReactiveFormsModule, 
    RouterModule,
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonContent, 
    IonButton, 
    IonIcon, 
    IonInput, 
    IonSelect, 
    IonSelectOption, 
    IonItem, 
    IonLabel, 
    IonCard, 
    IonCardHeader, 
    IonCardTitle, 
    IonCardSubtitle, 
    IonCardContent,
    IonList,
    IonGrid,
    IonRow,
    IonCol,
    IonText,
    IonLoading,
    IonAlert,
    IonBackButton,
    IonButtons,
    IonNote,
    IonSpinner,
    IonRouterLink
  ],
  templateUrl: './simulacao.component.html',
  styleUrls: ['./simulacao.component.css']
})
export class SimulacaoComponent implements OnInit {
  simulacaoForm: FormGroup;
  produtos: Produto[] = [];
  resultado: SimulacaoResponse | null = null;
  loading = false;
  valorEmprestimoFormatado = '';
  error: { header?: string; message?: string } | null = null;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
    private pdfService: PdfService
  ) {
    this.simulacaoForm = this.fb.group({
      produtoId: ['', [Validators.required]],
      valorEmprestimo: ['', [Validators.required, Validators.min(100)]],
      numeroMeses: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit() {
    this.carregarProdutos();
    
    // Verificar se há produto pré-selecionado na URL
    this.route.queryParams.subscribe(params => {
      if (params['produtoId']) {
        this.simulacaoForm.patchValue({ produtoId: params['produtoId'] });
      }
    });

    // Atualizar validação do prazo quando produto for selecionado
    this.simulacaoForm.get('produtoId')?.valueChanges.subscribe(produtoId => {
      const produto = this.produtos.find(p => p.id == produtoId);
      if (produto) {
        this.simulacaoForm.get('numeroMeses')?.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(produto.prazo)
        ]);
        this.simulacaoForm.get('numeroMeses')?.updateValueAndValidity();
      }
    });

    // Inicializar valor formatado se já houver valor
    this.inicializarValorFormatado();
  }

  get produtoSelecionado(): Produto | undefined {
    const produtoId = this.simulacaoForm.get('produtoId')?.value;
    return this.produtos.find(p => p.id == produtoId);
  }

  carregarProdutos() {
    this.apiService.listarProdutos().subscribe({
      next: (produtos) => {
        this.produtos = produtos;
      },
      error: (error) => {
        console.error('Erro ao carregar produtos:', error);
        this.notificationService.showError(
          'Erro ao Carregar Produtos',
          error.userMessage || 'Não foi possível carregar a lista de produtos.'
        );
      }
    });
  }

  simular() {
    if (this.simulacaoForm.valid) {
      this.loading = true;
      this.resultado = null;
      this.error = null;

      const simulacao: SimulacaoRequest = {
        produtoId: Number(this.simulacaoForm.value.produtoId),
        valorEmprestimo: Number(this.simulacaoForm.value.valorEmprestimo),
        numeroMeses: Number(this.simulacaoForm.value.numeroMeses)
      };

      this.apiService.simularEmprestimo(simulacao).subscribe({
        next: (response: any) => {
          this.loading = false;
          // Mapeia a resposta da API para o formato esperado pelo componente
          this.resultado = {
            produto: response.produto || 'Empréstimo',
            valorEmprestimo: response.valorSolicitado || 0,
            numeroMeses: response.prazo || 0,
            taxaJuros: response.taxaEfetivaMensal || 0,
            valorParcela: response.parcelaMensal || 0,
            valorTotal: response.valorTotalComJuros || 0,
            parcelas: (response.memoriaCalculo || []).map((item: any) => ({
              mes: item.mes,
              juros: item.juros,
              amortizacao: item.amortizacao,
              saldoDevedor: item.saldo || 0,
              valorParcela: item.valorParcela || 0
            }))
          };
          this.notificationService.showSuccess(
            'Simulação Concluída',
            'A simulação foi realizada com sucesso!'
          );
        },
        error: (error) => {
          this.loading = false;
          console.error('Erro:', error);
          this.error = {
            header: 'Erro na Simulação',
            message: error.userMessage || 'Não foi possível realizar a simulação. Tente novamente.'
          };
        }
      });
    } else {
      this.notificationService.showWarning(
        'Formulário Inválido',
        'Por favor, preencha todos os campos obrigatórios corretamente.'
      );
    }
  }

  // Formatar valor como moeda brasileira
  formatarMoeda(valor: string): string {
    // Remove tudo que não é dígito
    const apenas_numeros = valor.replace(/\D/g, '');
    
    // Se não há números, retorna vazio
    if (!apenas_numeros) return '';
    
    // Converte para número (divide por 100 para ter as casas decimais)
    const numero = parseFloat(apenas_numeros) / 100;
    
    // Formata como moeda brasileira
    return numero.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Converter valor formatado para número
  converterParaNumero(valorFormatado: string): number {
    const apenas_numeros = valorFormatado.replace(/\D/g, '');
    return parseFloat(apenas_numeros) / 100;
  }

  // Evento quando o usuário digita no campo de valor
  onValorEmprestimoChange(event: any): void {
    const valor = event.target.value;
    const valorFormatado = this.formatarMoeda(valor);
    
    // Atualiza o valor formatado para exibição
    this.valorEmprestimoFormatado = valorFormatado;
    
    // Atualiza o valor numérico no formulário
    const valorNumerico = this.converterParaNumero(valorFormatado);
    this.simulacaoForm.get('valorEmprestimo')?.setValue(valorNumerico, { emitEvent: false });
    
    // Atualiza o valor no campo de input
    event.target.value = valorFormatado;
  }

  // Evento quando o campo perde o foco
  onValorEmprestimoBlur(event: any): void {
    const valorFormatado = this.valorEmprestimoFormatado;
    if (valorFormatado) {
      event.target.value = valorFormatado;
    }
  }

  // Inicializar valor formatado se já houver valor
  inicializarValorFormatado(): void {
    const valorAtual = this.simulacaoForm.get('valorEmprestimo')?.value;
    if (valorAtual) {
      this.valorEmprestimoFormatado = (valorAtual).toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });
    }
  }

  formatarMoedaBR(valor: number): string {
    return 'R$ ' + valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  gerarPdf(): void {
    if (this.resultado) {
      this.pdfService.gerarPdfSimulacao(this.resultado);
      this.notificationService.showSuccess(
        'PDF Gerado',
        'O arquivo PDF foi gerado e baixado com sucesso!'
      );
    }
  }
}