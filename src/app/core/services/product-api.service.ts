import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FinancialProduct } from '../models/product.model';
import { ProductRepository } from '../repositories/product.repository';

@Injectable({ providedIn: 'root' })
export class ProductApiService extends ProductRepository {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiBaseUrl}/bp/products`;

  override getAll(): Observable<FinancialProduct[]> {
    return this.http.get<FinancialProduct[]>(this.endpoint);
  }

  override create(product: FinancialProduct): Observable<FinancialProduct> {
    return this.http.post<FinancialProduct>(this.endpoint, product);
  }

  override update(product: FinancialProduct): Observable<FinancialProduct> {
    return this.http.put<FinancialProduct>(this.endpoint, product);
  }

  override verifyId(id: string): Observable<boolean> {
    const params = new HttpParams().set('id', id);
    return this.http.get<boolean>(`${this.endpoint}/verification`, { params });
  }

  override delete(id: string): Observable<string> {
    const params = new HttpParams().set('id', id);
    return this.http.delete(this.endpoint, {
      params,
      responseType: 'text',
    });
  }
}