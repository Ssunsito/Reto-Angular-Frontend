import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AlertBannerComponent } from './shared/components/alert-banner/alert-banner.component';
import { HeaderComponent } from './shared/components/header/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, AlertBannerComponent],
  template: `
    <app-header />
    <app-alert-banner />
    <main class="page-container">
      <router-outlet />
    </main>
  `,
  styles: [`
    .page-container {
      max-width: 1120px;
      margin: 2rem auto;
      padding: 0 1.25rem;
    }
  `],
})
export class AppComponent {}