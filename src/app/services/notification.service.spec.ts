import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should show success notification', () => {
    service.showSuccess('Test Title', 'Test Message');
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(1);
      expect(notifications[0].type).toBe('success');
      expect(notifications[0].title).toBe('Test Title');
      expect(notifications[0].message).toBe('Test Message');
    });
  });

  it('should show error notification', () => {
    service.showError('Error Title', 'Error Message');
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(1);
      expect(notifications[0].type).toBe('error');
    });
  });

  it('should show warning notification', () => {
    service.showWarning('Warning Title', 'Warning Message');
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(1);
      expect(notifications[0].type).toBe('warning');
    });
  });

  it('should show info notification', () => {
    service.showInfo('Info Title', 'Info Message');
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(1);
      expect(notifications[0].type).toBe('info');
    });
  });

  it('should remove notification by id', () => {
    service.showSuccess('Test', 'Test');
    
    let notificationId: string;
    service.getNotifications().subscribe(notifications => {
      if (notifications.length > 0) {
        notificationId = notifications[0].id;
        service.removeNotification(notificationId);
      }
    });

    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(0);
    });
  });

  it('should clear all notifications', () => {
    service.showSuccess('Test 1', 'Test 1');
    service.showError('Test 2', 'Test 2');
    
    service.clearAll();
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(0);
    });
  });

  it('should show API connection error', () => {
    service.showApiConnectionError();
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(1);
      expect(notifications[0].type).toBe('error');
      expect(notifications[0].title).toBe('Erro de Conexão');
    });
  });

  it('should show API offline warning', () => {
    service.showApiOfflineWarning();
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications.length).toBe(1);
      expect(notifications[0].type).toBe('warning');
      expect(notifications[0].title).toBe('Servidor Indisponível');
    });
  });

  it('should generate unique IDs', () => {
    service.showSuccess('Test 1', 'Test 1');
    service.showSuccess('Test 2', 'Test 2');
    
    service.getNotifications().subscribe(notifications => {
      expect(notifications[0].id).not.toBe(notifications[1].id);
    });
  });

  it('should auto-remove notifications after duration', (done) => {
    service.showSuccess('Test', 'Test', 100);
    
    setTimeout(() => {
      service.getNotifications().subscribe(notifications => {
        expect(notifications.length).toBe(0);
        done();
      });
    }, 150);
  });
});