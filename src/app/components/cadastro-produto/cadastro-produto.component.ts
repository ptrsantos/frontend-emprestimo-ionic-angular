import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { Produto } from '../../models/produto.model';
import { IonContent, IonButton, IonIcon, IonInput, IonLabel } from '@ionic/angular/standalone';

@Component({
  selector: 'app-cadastro-produto',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonContent, IonButton, IonIcon, IonInput, IonLabel],
  templateUrl: './cadastro-produto.component.html',
  styleUrls: ['./cadastro-produto.component.css']
})
export class CadastroProdutoComponent implements OnInit {
  produtoForm: FormGroup;
  loading = false;
  isEditMode = false;
  produtoId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) {
    this.produtoForm = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      taxaJurosAnual: ['', [Validators.required, Validators.min(0.01), Validators.max(100)]],
      prazoMaximo: ['', [Validators.required, Validators.min(1), Validators.max(360)]]
    });
    
    // Log mudanças no formulário para debug
    this.produtoForm.valueChanges.subscribe(value => {
      console.log('📝 Form value changed:', value);
    });
    
    this.produtoForm.statusChanges.subscribe(status => {
      console.log('📊 Form status changed:', status);
    });
  }

  ngOnInit() {
    // Verifica se há um produtoId na query string para modo de edição
    this.route.queryParams.subscribe(params => {
      if (params['produtoId']) {
        this.produtoId = +params['produtoId'];
        this.isEditMode = true;
        this.carregarProduto();
      }
    });
  }

  carregarProduto() {
    if (!this.produtoId) return;
    
    this.loading = true;
    // Como não temos um endpoint para buscar produto por ID, vamos buscar todos e filtrar
    this.apiService.listarProdutos().subscribe({
      next: (produtos) => {
        const produto = produtos.find(p => p.id === this.produtoId);
        if (produto) {
          this.produtoForm.patchValue({
            nome: produto.nome,
            taxaJurosAnual: produto.taxa * 100, // Converte decimal para porcentagem
            prazoMaximo: produto.prazo
          });
        } else {
          this.notificationService.showError(
            'Produto Não Encontrado',
            'O produto solicitado não foi encontrado.'
          );
          this.router.navigate(['/produtos']);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar produto:', error);
        this.notificationService.showError(
          'Erro ao Carregar Produto',
          error.userMessage || 'Não foi possível carregar os dados do produto.'
        );
        this.loading = false;
        this.router.navigate(['/produtos']);
      }
    });
  }

  onSubmit() {
    console.log('=== INÍCIO DO CADASTRO ===');
    console.log('Form válido:', this.produtoForm.valid);
    console.log('Form value:', this.produtoForm.value);
    console.log('Form errors:', this.getFormErrors());
    
    if (this.produtoForm.valid) {
      this.loading = true;

      const formValue = this.produtoForm.value;
      const produto: Omit<Produto, 'id'> = {
        nome: formValue.nome?.trim(),
        taxa: Number(formValue.taxaJurosAnual) / 100,
        prazo: Number(formValue.prazoMaximo)
      };

      console.log('Produto a ser enviado:', produto);
      console.log('Modo edição:', this.isEditMode);
      console.log('Produto ID:', this.produtoId);

      const operacao = this.isEditMode && this.produtoId
        ? this.apiService.atualizarProduto(this.produtoId, produto)
        : this.apiService.cadastrarProduto(produto);

      console.log('Iniciando requisição...');
      
      operacao.subscribe({
        next: (response) => {
          console.log('✅ Sucesso na requisição:', response);
          this.loading = false;
          
          const mensagemSucesso = this.isEditMode 
            ? `Produto "${produto.nome}" atualizado com sucesso!`
            : `Produto "${produto.nome}" cadastrado com sucesso!`;
          
          this.notificationService.showSuccess(
            this.isEditMode ? 'Produto Atualizado' : 'Produto Cadastrado',
            mensagemSucesso
          );
          
          setTimeout(() => {
            this.router.navigate(['/produtos']);
          }, 1500);
        },
        error: (error) => {
          console.error('❌ Erro na requisição:', error);
          console.error('Status:', error.status);
          console.error('Message:', error.message);
          console.error('Error body:', error.error);
          
          this.loading = false;
          
          let mensagemErro = this.isEditMode 
            ? 'Não foi possível atualizar o produto.'
            : 'Não foi possível cadastrar o produto.';
            
          // Mensagens específicas por tipo de erro
          if (error.status === 0) {
            mensagemErro += ' Verifique se o servidor está rodando.';
          } else if (error.status >= 400 && error.status < 500) {
            mensagemErro += ' Dados inválidos ou problema na requisição.';
          } else if (error.status >= 500) {
            mensagemErro += ' Erro interno do servidor.';
          }
          
          this.notificationService.showError(
            this.isEditMode ? 'Erro ao Atualizar' : 'Erro ao Cadastrar',
            error.userMessage || mensagemErro
          );
        },
        complete: () => {
          console.log('Requisição finalizada');
        }
      });
    } else {
      console.log('❌ Formulário inválido');
      this.markFormGroupTouched();
      this.notificationService.showWarning(
        'Formulário Inválido',
        'Por favor, preencha todos os campos obrigatórios corretamente.'
      );
    }
  }

  private getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.produtoForm.controls).forEach(key => {
      const control = this.produtoForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.produtoForm.controls).forEach(key => {
      const control = this.produtoForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  cancelar() {
    this.router.navigate(['/produtos']);
  }
}