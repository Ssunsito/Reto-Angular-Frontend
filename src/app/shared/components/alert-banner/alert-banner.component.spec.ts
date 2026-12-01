import { TestBed } from '@angular/core/testing';
import { NotificationService } from '../../../core/services/notification.service';
import { AlertBannerComponent } from './alert-banner.component';

describe('AlertBannerComponent', () => {
  let notificationService: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertBannerComponent],
    }).compileComponents();

    notificationService = TestBed.inject(NotificationService);
  });

  it('should render error banner and dismiss it when clicking close', () => {
    notificationService.showError('Error de conexión con el servicio');

    const fixture = TestBed.createComponent(AlertBannerComponent);
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('.alert--error') as HTMLElement;
    expect(alert).toBeTruthy();
    expect(alert.textContent).toContain('Error de conexión con el servicio');

    const closeBtn = fixture.nativeElement.querySelector('.alert__close') as HTMLButtonElement;
    closeBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.alert')).toBeNull();
  });
});