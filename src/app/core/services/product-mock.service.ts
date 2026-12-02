import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, InjectionToken, PLATFORM_ID } from '@angular/core';
import { delay, defer, Observable, of, throwError } from 'rxjs';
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
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private memoryProducts: FinancialProduct[] | null = null;

  override getAll(): Observable<FinancialProduct[]> {
    return defer(() => of(this.readStorage())).pipe(delay(this.latencyMs));
  }

  override create(product: FinancialProduct): Observable<FinancialProduct> {
    return defer(() => {
      const products = this.readStorage();
      const normalizedId = this.normalizeId(product.id);
      const exists = products.some((item) => this.normalizeId(item.id) === normalizedId);

      if (exists) {
        return throwError(
          () => new Error(`El producto con ID "${product.id}" ya existe.`)
        );
      }

      const normalized: FinancialProduct = {
        ...product,
        date_release: this.toIsoTimestamp(product.date_release),
        date_revision: this.toIsoTimestamp(product.date_revision),
      };

      this.writeStorage([normalized, ...products]);
      return of(normalized);
    }).pipe(delay(this.latencyMs));
  }

  override update(product: FinancialProduct): Observable<FinancialProduct> {
    return defer(() => {
      const products = this.readStorage();
      const index = products.findIndex((item) => item.id === product.id);

      if (index === -1) {
        return throwError(
          () => new Error(`No se encontró el producto con ID "${product.id}".`)
        );
      }

      const normalized: FinancialProduct = {
        ...product,
        date_release: this.toIsoTimestamp(product.date_release),
        date_revision: this.toIsoTimestamp(product.date_revision),
      };

      const updated = [...products];
      updated[index] = normalized;
      this.writeStorage(updated);

      return of(normalized);
    }).pipe(delay(this.latencyMs));
  }

  override verifyId(id: string): Observable<boolean> {
    return defer(() => {
      const normalizedId = this.normalizeId(id);
      const exists = this.readStorage().some(
        (product) => this.normalizeId(product.id) === normalizedId
      );
      return of(exists);
    }).pipe(delay(Math.min(this.latencyMs, 250)));
  }

  override delete(id: string): Observable<string> {
    return defer(() => {
      const products = this.readStorage();
      const exists = products.some((product) => product.id === id);

      if (!exists) {
        return throwError(
          () => new Error(`No se encontró el producto con ID "${id}".`)
        );
      }

      const remaining = products.filter((product) => product.id !== id);
      this.writeStorage(remaining);

      return of('Product successfully removed');
    }).pipe(delay(this.latencyMs));
  }

  private readStorage(): FinancialProduct[] {
    if (!this.isBrowser) {
      this.memoryProducts ??= PRODUCTS_SEED.map((item) => ({ ...item }));
      return this.memoryProducts.map((item) => ({ ...item }));
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = PRODUCTS_SEED.map((item) => ({ ...item }));
      this.writeStorage(initial);
      return initial;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      throw new Error(
        'Los productos guardados están dañados. Limpia el almacenamiento local para restaurar los datos iniciales.',
        { cause: error }
      );
    }

    if (!this.isFinancialProductList(parsed)) {
      throw new Error(
        'Los productos guardados tienen un formato inválido. Limpia el almacenamiento local para restaurar los datos iniciales.'
      );
    }

    return parsed.map((item) => ({ ...item }));
  }

  private writeStorage(products: FinancialProduct[]): void {
    if (!this.isBrowser) {
      this.memoryProducts = products.map((item) => ({ ...item }));
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (error) {
      throw new Error('No fue posible guardar los productos en el almacenamiento local.', {
        cause: error,
      });
    }
  }

  private isFinancialProductList(value: unknown): value is FinancialProduct[] {
    return (
      Array.isArray(value) &&
      value.every(
        (item) =>
          item !== null &&
          typeof item === 'object' &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.description === 'string' &&
          typeof item.logo === 'string' &&
          typeof item.date_release === 'string' &&
          typeof item.date_revision === 'string'
      )
    );
  }

  private normalizeId(id: string): string {
    return id.trim().toLowerCase();
  }

  private toIsoTimestamp(date: string): string {
    return date.includes('T') ? date : `${date}T00:00:00.000+00:00`;
  }
}