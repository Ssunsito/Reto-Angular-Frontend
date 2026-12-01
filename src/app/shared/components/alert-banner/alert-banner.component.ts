import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (notification(); as alert) {
      <div class="alert" [class.alert--error]="alert.type === 'error'" role="alert">
        <span>{{ alert.message }}</span>
        <button type="button" class="alert__close" (click)="close()" aria-label="Cerrar alerta">
          &times;
        </button>
      </div>
    }
  `,
  styles: [`
    .alert {
      max-width: 1120px;
      margin: 1rem auto 0;
      padding: 0.875rem 1.25rem;
      border-radius: var(--bp-radius-md);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.9rem;
      background-color: #e6f4ea;
      color: #137333;
      border: 1px solid #a8dab5;
    }
    .alert--error {
      background-color: #fdecea;
      color: var(--bp-error);
      border-color: #f5c2c0;
    }
    .alert__close {
      background: transparent;
      border: none;
      font-size: 1.25rem;
      cursor: pointer;
      color: inherit;
      line-height: 1;
    }
  `],
})
export class AlertBannerComponent {
  private readonly notificationService = inject(NotificationService);
  readonly notification = this.notificationService.notification;

  close(): void {
    this.notificationService.clear();
  }
}