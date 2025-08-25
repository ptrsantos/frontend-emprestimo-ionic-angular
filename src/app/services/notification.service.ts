import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications$ = new BehaviorSubject<Notification[]>([]);

  constructor() {}

  getNotifications(): Observable<Notification[]> {
    return this.notifications$.asObservable();
  }

  showNotification(notification: Omit<Notification, 'id' | 'timestamp'>): void {
    const newNotification: Notification = {
      ...notification,
      id: this.generateId(),
      timestamp: new Date()
    };

    const currentNotifications = this.notifications$.value;
    this.notifications$.next([...currentNotifications, newNotification]);

    // Auto remove notification after duration
    if (notification.duration !== 0) {
      const duration = notification.duration || 5000;
      setTimeout(() => {
        this.removeNotification(newNotification.id);
      }, duration);
    }
  }

  removeNotification(id: string): void {
    const currentNotifications = this.notifications$.value;
    const filteredNotifications = currentNotifications.filter(n => n.id !== id);
    this.notifications$.next(filteredNotifications);
  }

  clearAll(): void {
    this.notifications$.next([]);
  }

  // Métodos de conveniência
  showSuccess(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'success', title, message, duration });
  }

  showError(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'error', title, message, duration });
  }

  showWarning(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'warning', title, message, duration });
  }

  showInfo(title: string, message: string, duration?: number): void {
    this.showNotification({ type: 'info', title, message, duration });
  }

  // Notificações específicas para problemas de API
  showApiConnectionError(): void {
    this.showError(
      'Erro de Conexão',
      'Não foi possível conectar com o servidor. Verifique sua conexão com a internet e tente novamente.',
      0 // Não remove automaticamente
    );
  }

  showApiOfflineWarning(): void {
    this.showWarning(
      'Servidor Indisponível',
      'O servidor está temporariamente fora do ar. Tentando reconectar...',
      0 // Não remove automaticamente
    );
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}