import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FinancialProduct } from '../../../../core/models/product.model';
import { BpDatePipe } from '../../../../shared/pipes/bp-date.pipe';

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [BpDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.scss',
})
export class ProductTableComponent {
  readonly products = input.required<FinancialProduct[]>();
  private readonly failedLogos = signal<Set<string>>(new Set());

  protected hasImageFailed(productId: string): boolean {
    return this.failedLogos().has(productId);
  }

  protected onImageError(productId: string): void {
    this.failedLogos.update((prev) => {
      const next = new Set(prev);
      next.add(productId);
      return next;
    });
  }

  protected getInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return name.trim().slice(0, 2).toUpperCase() || 'BP';
  }
}