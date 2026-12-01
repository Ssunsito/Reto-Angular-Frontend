import { inject, Injectable, InjectionToken } from '@angular/core';
import { delay, Observable, of, throwError } from 'rxjs';
import { PRODUCTS_SEED } from '../mocks/products.seed';
import { FinancialProduct } from '../models/product.model';
import { ProductRepository } from '../repositories/product.repository';

export const MOCK_API_DELAY = new InjectionToken<number>('MOCK_API_DELAY', {
  providedIn: 'root',
  factory: () => 500,
});

const STORAGE_KEY = 'bp_mock_products';

@Injectable({ providedIn: 'root' })
export class ProductMockService extends ProductRepository {
  private readonly latencyMs = inject(MOCK_API_DELAY);

  override getAll(): Observable<FinancialProduct[]> {
    return of(this.readStorage()).pipe(delay(this.latencyMs));
  }

  override create(product: FinancialProduct): Observable<FinancialProduct> {
    const products = this.readStorage();
    const exists = products.some((p) => p.id === product.id);

    if (exists) {
      return throwError(() => new Error(`El producto con ID "${product.id}" ya existe.`));
    }

    const normalized: FinancialProduct = {
      ...product,
      date_release: this.toIsoTimestamp(product.date_release),
      date_revision: this.toIsoTimestamp(product.date_revision),
    };

    this.writeStorage([normalized, ...products]);
    return of(normalized).pipe(delay(this.latencyMs));
  }

  override update(product: FinancialProduct): Observable<FinancialProduct> {
    const products = this.readStorage();
    const index = products.findIndex((p) => p.id === product.id);

    if (index === -1) {
      return throwError(() => new Error(`No se encontró el producto con ID "${product.id}".`));
    }

    const normalized: FinancialProduct = {
      ...product,
      date_release: this.toIsoTimestamp(product.date_release),
      date_revision: this.toIsoTimestamp(product.date_revision),
    };

    const updated = [...products];
    updated[index] = normalized;
    this.writeStorage(updated);

    return of(normalized).pipe(delay(this.latencyMs));
  }

  override verifyId(id: string): Observable<boolean> {
    const normalizedId = id.trim().toLowerCase();
    const exists = this.readStorage().some(
      (p) => p.id.toLowerCase() === normalizedId
    );
    return of(exists).pipe(delay(Math.min(this.latencyMs, 250)));
  }

  override delete(id: string): Observable<string> {
    const products = this.readStorage();
    const exists = products.some((p) => p.id === id);

    if (!exists) {
      return throwError(() => new Error(`No se encontró el producto con ID "${id}".`));
    }

    const remaining = products.filter((p) => p.id !== id);
    this.writeStorage(remaining);

    return of('Product successfully removed').pipe(delay(this.latencyMs));
  }
  
  private readStorage(): FinancialProduct[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as FinancialProduct[];
      }
    } catch {
      // Fallback en memoria si localStorage no está disponible
    }

    const initial = PRODUCTS_SEED.map((item) => ({ ...item }));
    this.writeStorage(initial);
    return initial;
  }

  private writeStorage(products: FinancialProduct[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignorar fallo de cuota o almacenamiento privado
    }
  }

  private toIsoTimestamp(date: string): string {
    return date.includes('T') ? date : `${date}T00:00:00.000+00:00`;
  }
}