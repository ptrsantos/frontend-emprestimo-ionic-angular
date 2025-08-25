import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { NotificationComponent } from './notification.component';
import { NotificationService, Notification } from '../../services/notification.service';

describe('NotificationComponent', () => {
  let component: NotificationComponent;
  let fixture: ComponentFixture<NotificationComponent>;
  let mockNotificationService: jasmine.SpyObj<NotificationService>;
  let notificationSubject: Subject<Notification[]>;

  beforeEach(async () => {
    notificationSubject = new Subject<Notification[]>();
    const spy = jasmine.createSpyObj('NotificationService', ['getNotifications', 'removeNotification']);
    spy.getNotifications.and.returnValue(notificationSubject.asObservable());

    await TestBed.configureTestingModule({
      imports: [NotificationComponent],
      providers: [
        { provide: NotificationService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationComponent);
    component = fixture.componentInstance;
    mockNotificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should subscribe to notifications on init', () => {
    const mockNotifications: Notification[] = [
      { id: '1', title: 'Test', message: 'Test message', type: 'success', timestamp: new Date() }
    ];

    fixture.detectChanges(); // ngOnInit

    notificationSubject.next(mockNotifications);

    expect(mockNotificationService.getNotifications).toHaveBeenCalled();
    expect(component.notifications).toEqual(mockNotifications);
  });

  it('should remove notification when removeNotification is called', () => {
    component.removeNotification('test-id');
    expect(mockNotificationService.removeNotification).toHaveBeenCalledWith('test-id');
  });

  it('should return correct notification classes', () => {
    const successNotification: Notification = { id: '1', title: 'Test', message: 'Message', type: 'success', timestamp: new Date() };
    const errorNotification: Notification = { id: '2', title: 'Test', message: 'Message', type: 'error', timestamp: new Date() };
    const warningNotification: Notification = { id: '3', title: 'Test', message: 'Message', type: 'warning', timestamp: new Date() };
    const infoNotification: Notification = { id: '4', title: 'Test', message: 'Message', type: 'info', timestamp: new Date() };

    expect(component.getNotificationClasses(successNotification)).toBe('notification-success');
    expect(component.getNotificationClasses(errorNotification)).toBe('notification-error');
    expect(component.getNotificationClasses(warningNotification)).toBe('notification-warning');
    expect(component.getNotificationClasses(infoNotification)).toBe('notification-info');
  });

  it('should return correct title classes', () => {
    const successNotification: Notification = { id: '1', title: 'Test', message: 'Message', type: 'success', timestamp: new Date() };
    const errorNotification: Notification = { id: '2', title: 'Test', message: 'Message', type: 'error', timestamp: new Date() };
    const warningNotification: Notification = { id: '3', title: 'Test', message: 'Message', type: 'warning', timestamp: new Date() };
    const infoNotification: Notification = { id: '4', title: 'Test', message: 'Message', type: 'info', timestamp: new Date() };
    const defaultNotification: Notification = { id: '5', title: 'Test', message: 'Message', type: 'default' as any, timestamp: new Date() };

    expect(component.getTitleClasses(successNotification)).toBe('font-medium text-green-800');
    expect(component.getTitleClasses(errorNotification)).toBe('font-medium text-red-800');
    expect(component.getTitleClasses(warningNotification)).toBe('font-medium text-yellow-800');
    expect(component.getTitleClasses(infoNotification)).toBe('font-medium text-blue-800');
    expect(component.getTitleClasses(defaultNotification)).toBe('font-medium text-gray-800');
  });

  it('should return correct message classes', () => {
    const successNotification: Notification = { id: '1', title: 'Test', message: 'Message', type: 'success', timestamp: new Date() };
    const errorNotification: Notification = { id: '2', title: 'Test', message: 'Message', type: 'error', timestamp: new Date() };
    const warningNotification: Notification = { id: '3', title: 'Test', message: 'Message', type: 'warning', timestamp: new Date() };
    const infoNotification: Notification = { id: '4', title: 'Test', message: 'Message', type: 'info', timestamp: new Date() };
    const defaultNotification: Notification = { id: '5', title: 'Test', message: 'Message', type: 'default' as any, timestamp: new Date() };

    expect(component.getMessageClasses(successNotification)).toBe('text-green-700');
    expect(component.getMessageClasses(errorNotification)).toBe('text-red-700');
    expect(component.getMessageClasses(warningNotification)).toBe('text-yellow-700');
    expect(component.getMessageClasses(infoNotification)).toBe('text-blue-700');
    expect(component.getMessageClasses(defaultNotification)).toBe('text-gray-700');
  });

  it('should track notifications by id', () => {
    const notification: Notification = { id: 'test-123', title: 'Test', message: 'Message', type: 'info', timestamp: new Date() };
    const result = component.trackByNotificationId(0, notification);
    expect(result).toBe('test-123');
  });

  it('should update notifications when service emits new values', () => {
    const initialNotifications: Notification[] = [
      { id: '1', title: 'First', message: 'First message', type: 'info', timestamp: new Date() }
    ];
    const updatedNotifications: Notification[] = [
      { id: '1', title: 'First', message: 'First message', type: 'info', timestamp: new Date() },
      { id: '2', title: 'Second', message: 'Second message', type: 'success', timestamp: new Date() }
    ];

    fixture.detectChanges(); // ngOnInit

    notificationSubject.next(initialNotifications);
    expect(component.notifications).toEqual(initialNotifications);

    notificationSubject.next(updatedNotifications);
    expect(component.notifications).toEqual(updatedNotifications);
  });

  it('should properly destroy component', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });
});
