import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ProductRepository } from '../../../../core/repositories/product.repository';
import { TableSkeletonComponent } from '../../../../shared/components/table-skeleton/table-skeleton.component';
import { ProductSearchBarComponent } from '../../components/product-search-bar/product-search-bar.component';
import { ProductTableComponent } from '../../components/product-table/product-table.component';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-list-page',
  standalone: true,
  imports: [RouterLink, ProductSearchBarComponent, ProductTableComponent, TableSkeletonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list-page.component.html',
  styleUrl: './product-list-page.component.scss',
})
export class ProductListPageComponent implements OnInit {
  private readonly productRepository = inject(ProductRepository);
  private readonly router = inject(Router);

  readonly pageSizeOptions = [5, 10, 20] as const;

  readonly products = signal<FinancialProduct[]>([]);
  readonly isLoading = signal<boolean>(true);
  readonly hasError = signal<boolean>(false);
  readonly searchTerm = signal<string>('');
  readonly pageSize = signal<number>(5);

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
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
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
}