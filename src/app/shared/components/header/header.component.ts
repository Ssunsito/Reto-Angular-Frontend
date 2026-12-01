import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bp-header">
      <a routerLink="/products" class="bp-header__brand" aria-label="Banco Pichincha Inicio">
        <svg class="bp-header__icon" viewBox="0 0 36 36" aria-hidden="true">
          <rect width="36" height="36" rx="4" fill="#F5DF66" />
          <path d="M12 10h12v12h-4v-8h-8v-4z" fill="#0F265C" />
        </svg>
        <span class="bp-header__title">BANCO<br />PICHINCHA</span>
      </a>
    </header>
  `,
  styles: [`
    .bp-header {
      background-color: var(--bp-bg-surface);
      padding: 1rem 1.5rem;
      display: flex;
      justify-content: center;
      align-items: center;
      border-bottom: 1px solid #eef0f4;
    }
    .bp-header__brand {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
    }
    .bp-header__icon {
      width: 32px;
      height: 32px;
    }
    .bp-header__title {
      color: var(--bp-navy);
      font-weight: 800;
      font-size: 1rem;
      line-height: 1.05;
      letter-spacing: 0.04em;
    }
  `],
})
export class HeaderComponent {}