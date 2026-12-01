import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { FinancialProduct } from '../models/product.model';
import { ProductApiService } from './product-api.service';

describe('ProductApiService', () => {
  let service: ProductApiService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiBaseUrl}/bp/products`;

  const mockProduct: FinancialProduct = {
    id: 'trj-crd',
    name: 'Tarjetas de Crédito',
    description: 'Tarjeta de consumo bajo la modalidad de crédito',
    logo: 'https://example.com/logo.png',
    date_release: '2026-12-01',
    date_revision: '2027-12-01',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch all products via GET', () => {
    service.getAll().subscribe((products) => {
      expect(products).toEqual([mockProduct]);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush([mockProduct]);
  });

  it('should create a product via POST', () => {
    service.create(mockProduct).subscribe((res) => {
      expect(res).toEqual(mockProduct);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockProduct);
    req.flush(mockProduct);
  });

  it('should update a product via PUT', () => {
    service.update(mockProduct).subscribe((res) => {
      expect(res).toEqual(mockProduct);
    });

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('PUT');
    req.flush(mockProduct);
  });

  it('should verify product id existence via GET with query param', () => {
    service.verifyId('trj-crd').subscribe((exists) => {
      expect(exists).toBe(true);
    });

    const req = httpMock.expectOne(`${baseUrl}/verification?id=trj-crd`);
    expect(req.request.method).toBe('GET');
    req.flush(true);
  });

  it('should delete a product via DELETE with query param and text response', () => {
    service.delete('trj-crd').subscribe((res) => {
      expect(res).toBe('Product successfully removed');
    });

    const req = httpMock.expectOne(`${baseUrl}?id=trj-crd`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.responseType).toBe('text');
    req.flush('Product successfully removed');
  });
});