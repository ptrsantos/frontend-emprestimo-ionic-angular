import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DebugPanelComponent } from './debug-panel.component';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';

describe('DebugPanelComponent', () => {
  let component: DebugPanelComponent;
  let fixture: ComponentFixture<DebugPanelComponent>;
  let mockApiService: jasmine.SpyObj<ApiService>;
  let mockNotificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    const apiSpy = jasmine.createSpyObj('ApiService', ['getApiStatus', 'checkApiHealth']);
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['showSuccess', 'showError']);

    await TestBed.configureTestingModule({
      imports: [DebugPanelComponent],
      providers: [
        { provide: ApiService, useValue: apiSpy },
        { provide: NotificationService, useValue: notificationSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DebugPanelComponent);
    component = fixture.componentInstance;
    mockApiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
    mockNotificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;

    mockApiService.getApiStatus.and.returnValue(of({ isOnline: true, lastChecked: new Date(), consecutiveFailures: 0 }));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle panel', () => {
    expect(component.showPanel).toBeFalsy();
    component.togglePanel();
    expect(component.showPanel).toBeTruthy();
  });

  it('should test connection successfully', () => {
    mockApiService.checkApiHealth.and.returnValue(of(true));
    
    component.testConnection();
    
    expect(component.testing).toBeFalsy();
  });

  it('should handle connection error', () => {
    mockApiService.checkApiHealth.and.returnValue(of(false));
    
    component.testConnection();
    
    expect(component.testing).toBeFalsy();
  });

  it('should clear logs', () => {
    component['consoleLogs'] = ['log1', 'log2'];
    component.clearLogs();
    expect(component['consoleLogs'].length).toBe(0);
  });

  it('should get console logs', () => {
    component['consoleLogs'] = ['log1', 'log2', 'log3'];
    const result = component.getConsoleLogs();
    expect(result).toContain('log1');
  });

  it('should handle more than 50 console logs', () => {
    // Adiciona mais de 50 logs para testar rotação
    for (let i = 0; i < 55; i++) {
      component['consoleLogs'].push(`log${i}`);
    }
    const result = component.getConsoleLogs();
    expect(result.split('\n').length).toBeLessThanOrEqual(50);
  });

  it('should format logs correctly when empty', () => {
    component['consoleLogs'] = [];
    const result = component.getConsoleLogs();
    expect(result).toBe('');
  });

  it('should add log', () => {
    const initialLength = component['consoleLogs'].length;
    component['addLog']('test message');
    expect(component['consoleLogs'].length).toBe(initialLength + 1);
  });

  it('should limit logs to 50', () => {
    for (let i = 0; i < 60; i++) {
      component['addLog'](`log ${i}`);
    }
    expect(component['consoleLogs'].length).toBe(50);
  });
});