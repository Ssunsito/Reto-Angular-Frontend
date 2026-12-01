import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ClickOutsideDirective } from '../../../../shared/directives/click-outside.directive';
import { BpDatePipe } from '../../../../shared/pipes/bp-date.pipe';

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [BpDatePipe, ClickOutsideDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.scss',
})
export class ProductTableComponent {
  readonly products = input.required<FinancialProduct[]>();
  readonly editProduct = output<FinancialProduct>();
  readonly deleteProduct = output<FinancialProduct>();

  private readonly failedLogos = signal<Set<string>>(new Set());
  protected readonly openMenuProductId = signal<string | null>(null);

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

  protected toggleMenu(productId: string): void {
    this.openMenuProductId.update((current) =>
      current === productId ? null : productId
    );
  }

  protected closeMenu(productId: string): void {
    if (this.openMenuProductId() === productId) {
      this.openMenuProductId.set(null);
    }
  }

  protected onEditClick(product: FinancialProduct): void {
    this.openMenuProductId.set(null);
    this.editProduct.emit(product);
  }

  protected onDeleteClick(product: FinancialProduct): void {
    this.openMenuProductId.set(null);
    this.deleteProduct.emit(product);
  }
}