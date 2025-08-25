import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, ApiStatus } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-debug-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-sm z-50" 
         *ngIf="showPanel">
      <div class="flex justify-between items-center mb-3">
        <h3 class="font-semibold text-gray-800">Debug Panel</h3>
        <button (click)="togglePanel()" class="text-gray-500 hover:text-gray-700">×</button>
      </div>
      
      <div class="space-y-2 text-sm">
        <div class="flex items-center">
          <span class="w-3 h-3 rounded-full mr-2" 
                [class]="apiStatus.isOnline ? 'bg-green-500' : 'bg-red-500'"></span>
          <span>API: {{ apiStatus.isOnline ? 'Online' : 'Offline' }}</span>
        </div>
        
        <div class="text-xs text-gray-600">
          <div>Última verificação: {{ apiStatus.lastChecked | date:'HH:mm:ss' }}</div>
          <div>Falhas consecutivas: {{ apiStatus.consecutiveFailures }}</div>
        </div>
        
        <div class="flex gap-2 mt-3">
          <button (click)="testConnection()" 
                  [disabled]="testing"
                  class="px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 disabled:opacity-50">
            {{ testing ? 'Testando...' : 'Testar API' }}
          </button>
          
          <button (click)="clearLogs()" 
                  class="px-2 py-1 bg-gray-500 text-white text-xs rounded hover:bg-gray-600">
            Limpar Logs
          </button>
        </div>
        
        <div class="mt-3 max-h-32 overflow-y-auto text-xs">
          <div class="font-medium mb-1">Console Logs:</div>
          <div class="bg-gray-100 p-2 rounded font-mono" 
               [innerHTML]="getConsoleLogs()"></div>
        </div>
      </div>
    </div>
    
    <button (click)="togglePanel()" 
            class="fixed bottom-4 right-4 bg-blue-500 text-white p-2 rounded-full shadow-lg hover:bg-blue-600 z-40"
            *ngIf="!showPanel">
      🐛
    </button>
  `,
  styles: [`
    .z-40 { z-index: 40; }
    .z-50 { z-index: 50; }
  `]
})
export class DebugPanelComponent implements OnInit, OnDestroy {
  showPanel = false;
  testing = false;
  apiStatus: ApiStatus = {
    isOnline: false,
    lastChecked: new Date(),
    consecutiveFailures: 0
  };
  
  private subscriptions: Subscription[] = [];
  private consoleLogs: string[] = [];

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    const statusSub = this.apiService.getApiStatus().subscribe(status => {
      this.apiStatus = status;
    });
    this.subscriptions.push(statusSub);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  togglePanel() {
    this.showPanel = !this.showPanel;
  }

  testConnection() {
    this.testing = true;
    this.apiService.checkApiHealth().subscribe({
      next: () => {
        this.testing = false;
        this.addLog('✅ Conexão com API bem-sucedida');
      },
      error: (error) => {
        this.testing = false;
        this.addLog(`❌ Erro na conexão: ${error.message}`);
      }
    });
  }

  clearLogs() {
    this.consoleLogs = [];
  }

  getConsoleLogs(): string {
    return this.consoleLogs.slice(-10).join('<br>');
  }

  private addLog(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.consoleLogs.push(`[${timestamp}] ${message}`);
    if (this.consoleLogs.length > 50) {
      this.consoleLogs = this.consoleLogs.slice(-50);
    }
  }
}