import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../services/notification.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 notification-container">
      <div *ngFor="let notification of notifications; trackBy: trackByNotificationId"
           class="mb-3 shadow-lg rounded-lg pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden notification-card"
           [ngClass]="getNotificationCardClasses(notification)">
        
        <div class="p-3 sm:p-4">
          <div class="flex items-start">
            <!-- Icon -->
            <div class="flex-shrink-0 hidden sm:block">
              <ng-container [ngSwitch]="notification.type">
                <svg *ngSwitchCase="'success'" class="h-5 w-5 sm:h-6 sm:w-6 text-positive-90" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                <svg *ngSwitchCase="'error'" class="h-5 w-5 sm:h-6 sm:w-6 text-negative-90" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                </svg>
                <svg *ngSwitchCase="'warning'" class="h-5 w-5 sm:h-6 sm:w-6 text-attention-90" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
                </svg>
                <svg *ngSwitchCase="'info'" class="h-5 w-5 sm:h-6 sm:w-6 text-informative-90" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
                </svg>
              </ng-container>
            </div>
            
            <!-- Content -->
            <div class="ml-0 sm:ml-3 w-0 flex-1 pt-0.5">
              <p class="text-xs sm:text-sm font-medium" [ngClass]="getTitleClasses(notification)">{{ notification.title }}</p>
              <p class="mt-1 text-xs sm:text-sm" [ngClass]="getMessageClasses(notification)">{{ notification.message }}</p>
            </div>
            
            <!-- Close Button -->
            <div class="ml-2 sm:ml-4 flex-shrink-0 flex">
              <button (click)="removeNotification(notification.id)" class="bg-transparent rounded-md inline-flex text-grayscale-70 hover:text-grayscale-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-50">
                <span class="sr-only">Close</span>
                <svg class="h-4 w-4 sm:h-5 sm:w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    .shadow-lg {
        animation: slideIn 0.3s ease-out;
    }
    .notification-container {
      max-width: calc(100vw - 32px);
      width: 100%;
    }
    .notification-card {
      max-width: 100%;
      width: 100%;
    }
    @media (min-width: 640px) {
      .notification-container {
        max-width: 400px;
        width: auto;
      }
    }
  `]
})
export class NotificationComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  private destroy$ = new Subject<void>();

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationService.getNotifications()
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        this.notifications = notifications;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  removeNotification(id: string): void {
    this.notificationService.removeNotification(id);
  }

  getNotificationCardClasses(notification: Notification): string {
    switch (notification.type) {
      case 'success': return 'bg-positive-10';
      case 'error': return 'bg-negative-10';
      case 'warning': return 'bg-attention-10';
      case 'info': return 'bg-informative-10';
      default: return 'bg-grayscale-10';
    }
  }

  getTitleClasses(notification: Notification): string {
    switch (notification.type) {
      case 'success': return 'text-positive-130';
      case 'error': return 'text-negative-130';
      case 'warning': return 'text-attention-130';
      case 'info': return 'text-informative-130';
      default: return 'text-grayscale-130';
    }
  }

  getMessageClasses(notification: Notification): string {
    switch (notification.type) {
      case 'success': return 'text-positive-110';
      case 'error': return 'text-negative-110';
      case 'warning': return 'text-attention-110';
      case 'info': return 'text-informative-110';
      default: return 'text-grayscale-110';
    }
  }

  trackByNotificationId(index: number, notification: Notification): string {
    return notification.id;
  }
}
