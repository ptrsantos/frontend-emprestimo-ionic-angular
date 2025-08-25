import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'cadastro-produto',
    loadComponent: () => import('./components/cadastro-produto/cadastro-produto.component').then(m => m.CadastroProdutoComponent)
  },
  {
    path: 'lista-produtos',
    loadComponent: () => import('./components/lista-produtos/lista-produtos.component').then(m => m.ListaProdutosComponent)
  },
  {
    path: 'simulacao',
    loadComponent: () => import('./components/simulacao/simulacao.component').then(m => m.SimulacaoComponent)
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
