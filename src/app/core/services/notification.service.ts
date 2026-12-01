import { Injectable, signal } from '@angular/core';
import { AppNotification } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _notification = signal<AppNotification | null>(null);
  readonly notification = this._notification.asReadonly();

  showError(message: string): void {
    this._notification.set({ type: 'error', message });
  }

  showSuccess(message: string): void {
    this._notification.set({ type: 'success', message });
  }

  clear(): void {
    this._notification.set(null);
  }
}