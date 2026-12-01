import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-search-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toolbar">
      <input
        type="search"
        class="toolbar__search"
        placeholder="Search..."
        aria-label="Buscar productos financieros"
        [value]="searchTerm()"
        (input)="onInput($event)"
      />
      <div class="toolbar__actions">
        <ng-content select="[actions]" />
      </div>
    </div>
  `,
  styles: [`
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .toolbar__search {
      width: 240px;
      max-width: 100%;
      padding: 0.625rem 0.875rem;
      border: 1px solid var(--bp-border);
      border-radius: var(--bp-radius-md);
      background-color: var(--bp-bg-surface);
      color: var(--bp-text-primary);
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s ease;
    }
    .toolbar__search:focus {
      border-color: var(--bp-navy);
    }
    .toolbar__actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    @media (max-width: 576px) {
      .toolbar__search {
        width: 100%;
      }
    }
  `],
})
export class ProductSearchBarComponent {
  readonly searchTerm = input<string>('');
  readonly searchChange = output<string>();

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchChange.emit(value);
  }
}