import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bp-header">
      <a routerLink="/products" class="bp-header__brand" aria-label="Banco Pichincha Inicio">
        @if (logoUrl() && !logoFailed()) {
          <img
            class="bp-header__logo"
            [src]="logoUrl()"
            alt="Banco Pichincha"
            (error)="onLogoError()"
          />
        } @else {
          <span class="bp-header__fallback">BANCO PICHINCHA</span>
        }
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
      min-height: 68px;
    }

    .bp-header__brand {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
    }

    .bp-header__logo {
      display: block;
      height: 36px;
      max-width: 220px;
      width: auto;
      object-fit: contain;
    }

    .bp-header__fallback {
      color: var(--bp-navy);
      font-weight: 800;
      font-size: 1.05rem;
      letter-spacing: 0.05em;
    }
  `],
})
export class HeaderComponent {
  readonly logoUrl = input<string>(environment.brandLogoUrl);
  protected readonly logoFailed = signal(false);

  protected onLogoError(): void {
    this.logoFailed.set(true);
  }
}