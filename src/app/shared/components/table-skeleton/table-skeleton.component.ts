import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="skeleton-table" role="status" aria-label="Cargando productos financieros">
      @for (row of rowsArray(); track $index) {
        <div class="skeleton-row">
          <div class="skeleton-circle shimmer"></div>
          <div class="skeleton-line shimmer"></div>
          <div class="skeleton-line skeleton-line--wide shimmer"></div>
          <div class="skeleton-line skeleton-line--short shimmer"></div>
          <div class="skeleton-line skeleton-line--short shimmer"></div>
        </div>
      }
    </div>
  `,
  styles: [`
    .skeleton-table {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem 0;
    }
    .skeleton-row {
      display: grid;
      grid-template-columns: 56px 1.2fr 1.8fr 1fr 1fr;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #eef0f4;
    }
    .skeleton-circle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }
    .skeleton-line {
      height: 14px;
      border-radius: 4px;
      width: 80%;
    }
    .skeleton-line--wide {
      width: 95%;
    }
    .skeleton-line--short {
      width: 65%;
    }
    .shimmer {
      background: linear-gradient(90deg, #eceff4 25%, #f7f9fc 50%, #eceff4 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite linear;
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `],
})
export class TableSkeletonComponent {
  readonly rows = input<number>(5);

  protected rowsArray(): number[] {
    return Array.from({ length: this.rows() }, (_, i) => i);
  }
}