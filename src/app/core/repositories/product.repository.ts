import { Observable } from 'rxjs';
import { FinancialProduct } from '../models/product.model';

export abstract class ProductRepository {
  abstract getAll(): Observable<FinancialProduct[]>;
  abstract create(product: FinancialProduct): Observable<FinancialProduct>;
  abstract update(product: FinancialProduct): Observable<FinancialProduct>;
  abstract delete(id: string): Observable<string>;
  abstract verifyId(id: string): Observable<boolean>;
}