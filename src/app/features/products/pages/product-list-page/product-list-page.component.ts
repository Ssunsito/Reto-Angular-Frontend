import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ProductRepository } from '../../../../core/repositories/product.repository';
import { NotificationService } from '../../../../core/services/notification.service';
import { ConfirmModalComponent } from '../../../../shared/components/confirm-modal/confirm-modal.component';
import { TableSkeletonComponent } from '../../../../shared/components/table-skeleton/table-skeleton.component';
import { ProductSearchBarComponent } from '../../components/product-search-bar/product-search-bar.component';
import { ProductTableComponent } from '../../components/product-table/product-table.component';

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [
    RouterLink,
    ProductSearchBarComponent,
    ProductTableComponent,
    TableSkeletonComponent,
    ConfirmModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list-page.component.html',
  styleUrl: './product-list-page.component.scss',
})
export class ProductListPageComponent implements OnInit {
  private readonly productRepository = inject(ProductRepository);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  readonly pageSizeOptions = [5, 10, 20] as const;

  readonly products = signal<FinancialProduct[]>([]);
  readonly isLoading = signal<boolean>(true);
  readonly hasError = signal<boolean>(false);
  readonly searchTerm = signal<string>('');
  readonly pageSize = signal<number>(5);

  readonly productToDelete = signal<FinancialProduct | null>(null);
  readonly isDeleting = signal<boolean>(false);

  readonly deleteModalMessage = computed(() => {
    const target = this.productToDelete();
    return target
      ? `¿Estás seguro de eliminar el producto ${target.name}?`
      : '';
  });

  readonly filteredProducts = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    if (!query) {
      return this.products();
    }

    return this.products().filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.id.toLowerCase().includes(query)
    );
  });

  readonly displayedProducts = computed(() =>
    this.filteredProducts().slice(0, this.pageSize())
  );

  readonly resultsLabel = computed(() => {
    const count = this.displayedProducts().length;
    return count === 1 ? '1 Resultado' : `${count} Resultados`;
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.productRepository.getAll().subscribe({
      next: (data) => {
        this.products.set(data);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        this.hasError.set(true);
        this.isLoading.set(false);
        if (!(error instanceof HttpErrorResponse)) {
          const message =
            error instanceof Error
              ? error.message
              : 'Ocurrió un error al cargar los productos financieros.';
          this.notificationService.showError(message);
        }
      },
    });
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
  }

  onPageSizeChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    if (this.pageSizeOptions.includes(value as 5 | 10 | 20)) {
      this.pageSize.set(value);
    }
  }

  onEditProduct(product: FinancialProduct): void {
    this.router.navigate(['/products/edit', product.id], {
      state: { product },
    });
  }

  onRequestDelete(product: FinancialProduct): void {
    this.productToDelete.set(product);
  }

  onCancelDelete(): void {
    if (!this.isDeleting()) {
      this.productToDelete.set(null);
    }
  }

  onConfirmDelete(): void {
    const target = this.productToDelete();
    if (!target || this.isDeleting()) {
      return;
    }

    this.isDeleting.set(true);
    this.notificationService.clear();

    this.productRepository.delete(target.id).subscribe({
      next: () => {
        this.products.update((list) => list.filter((item) => item.id !== target.id));
        this.isDeleting.set(false);
        this.productToDelete.set(null);
        this.notificationService.showSuccess(
          `El producto "${target.name}" fue eliminado correctamente.`
        );
      },
      error: (err: unknown) => {
        this.isDeleting.set(false);
        this.productToDelete.set(null);
        if (!(err instanceof HttpErrorResponse)) {
          const message =
            err instanceof Error
              ? err.message
              : 'Ocurrió un error al eliminar el producto financiero.';
          this.notificationService.showError(message);
        }
      },
    });
  }
}