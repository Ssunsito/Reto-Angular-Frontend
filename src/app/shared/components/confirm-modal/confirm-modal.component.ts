import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    <div class="modal-backdrop" (click)="onBackdropClick($event)">
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-message"
      >
        <div class="modal__body">
          <p id="confirm-modal-message" class="modal__message">{{ message() }}</p>
        </div>

        <footer class="modal__footer">
          <button
            type="button"
            class="modal-btn modal-btn--secondary"
            [disabled]="isProcessing()"
            (click)="cancel.emit()"
          >
            {{ cancelLabel() }}
          </button>

          <button
            type="button"
            class="modal-btn modal-btn--primary"
            [disabled]="isProcessing()"
            (click)="confirm.emit()"
          >
            @if (isProcessing()) {
              Eliminando...
            } @else {
              {{ confirmLabel() }}
            }
          </button>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background-color: rgba(15, 23, 42, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 100;
      animation: fadeIn 0.15s ease-out;
    }

    .modal {
      width: 100%;
      max-width: 480px;
      background-color: var(--bp-bg-surface);
      border-radius: 8px;
      box-shadow: 0 20px 40px rgba(15, 38, 92, 0.22);
      overflow: hidden;
      animation: scaleIn 0.15s ease-out;

      &__body {
        padding: 2rem 1.75rem 3rem;
      }

      &__message {
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--bp-text-primary);
        line-height: 1.5;
      }

      &__footer {
        display: flex;
        gap: 1rem;
        padding: 1.25rem 1.75rem 1.5rem;
        border-top: 1px solid #eef0f4;
      }
    }

    .modal-btn {
      flex: 1;
      padding: 0.85rem 1rem;
      border: none;
      border-radius: var(--bp-radius-sm);
      font-size: 0.92rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      transition: background-color 0.2s ease, opacity 0.2s ease;

      &--secondary {
        background-color: var(--bp-bg-subtle);
        color: var(--bp-navy);

        &:hover:not(:disabled) {
          background-color: #dde0ea;
        }
      }

      &--primary {
        background-color: var(--bp-yellow);
        color: var(--bp-navy);

        &:hover:not(:disabled) {
          background-color: var(--bp-yellow-hover);
        }
      }

      &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes scaleIn {
      from {
        opacity: 0;
        transform: scale(0.96);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    @media (max-width: 480px) {
      .modal__body {
        padding: 1.5rem 1.25rem 2rem;
      }
      .modal__footer {
        padding: 1rem 1.25rem 1.25rem;
      }
    }
  `],
})
export class ConfirmModalComponent {
  readonly message = input.required<string>();
  readonly cancelLabel = input<string>('Cancelar');
  readonly confirmLabel = input<string>('Confirmar');
  readonly isProcessing = input<boolean>(false);

  readonly cancel = output<void>();
  readonly confirm = output<void>();

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.isProcessing()) {
      this.cancel.emit();
    }
  }

  protected onEscape(): void {
    if (!this.isProcessing()) {
      this.cancel.emit();
    }
  }
}