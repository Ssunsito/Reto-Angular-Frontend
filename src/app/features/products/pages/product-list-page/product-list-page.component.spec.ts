import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ProductRepository } from '../../../../core/repositories/product.repository';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProductListPageComponent } from './product-list-page.component';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';

function buildMockProducts(count: number): FinancialProduct[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `prd-${i + 1}`,
    name: i === 0 ? 'Tarjeta Visa Signature' : `Producto Financiero ${i + 1}`,
    description: `Descripción detallada del producto ${i + 1}`,
    logo: 'https://example.com/logo.png',
    date_release: '2023-02-01T00:00:00.000+00:00',
    date_revision: '2024-02-01T00:00:00.000+00:00',
  }));
}

describe('ProductListPageComponent', () => {
  let mockRepo: jest.Mocked<ProductRepository>;
  it('should render the "Agregar" link pointing to /products/new (F4)', () => {
      mockRepo.getAll.mockReturnValue(of(buildMockProducts(2)));

      const fixture = TestBed.createComponent(ProductListPageComponent);
      fixture.detectChanges();

      const addLink = fixture.nativeElement.querySelector('a.btn-add') as HTMLAnchorElement;
      expect(addLink).toBeTruthy();
      expect(addLink.textContent?.trim()).toBe('Agregar');
      expect(addLink.getAttribute('href')).toBe('/products/new');
    });

  beforeEach(async () => {
    mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      verifyId: jest.fn(),
      delete: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductListPageComponent],
      providers: [
        provideRouter([]),
        { provide: ProductRepository, useValue: mockRepo },
      ],
    }).compileComponents();
  });

  it('should display skeleton while loading and render first 5 products by default (F1 & F3)', () => {
    const response$ = new Subject<FinancialProduct[]>();
    mockRepo.getAll.mockReturnValue(response$.asObservable());

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-table-skeleton')).toBeTruthy();

    response$.next(buildMockProducts(12));
    response$.complete();
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    const countText = fixture.nativeElement.querySelector('[data-testid="results-count"]').textContent;

    expect(rows.length).toBe(5);
    expect(countText.trim()).toBe('5 Resultados');
  });

  it('should filter products in real time by search term (F2)', () => {
    mockRepo.getAll.mockReturnValue(of(buildMockProducts(8)));

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'visa';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    const countText = fixture.nativeElement.querySelector('[data-testid="results-count"]').textContent;

    expect(rows.length).toBe(1);
    expect(countText.trim()).toBe('1 Resultado');
  });

  it('should update displayed rows when changing page size selector to 10 or 20 (F3)', () => {
    mockRepo.getAll.mockReturnValue(of(buildMockProducts(15)));

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    const select = fixture.nativeElement.querySelector('select') as HTMLSelectElement;
    select.value = '10';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(10);
    expect(
      fixture.nativeElement.querySelector('[data-testid="results-count"]').textContent.trim()
    ).toBe('10 Resultados');
  });

  it('should show error state and allow retrying on API failure', () => {
    mockRepo.getAll.mockReturnValueOnce(throwError(() => new Error('Network error')));

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    const notificationService = TestBed.inject(NotificationService);
    const retryBtn = fixture.nativeElement.querySelector('.btn-retry') as HTMLButtonElement;
    expect(retryBtn).toBeTruthy();
    expect(notificationService.notification()?.message).toBe('Network error');

    mockRepo.getAll.mockReturnValueOnce(of(buildMockProducts(3)));
    retryBtn.click();
    fixture.detectChanges();

    expect(mockRepo.getAll).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(3);
  });

  it('should navigate to /products/edit/:id with product state when editProduct is triggered (F5)', () => {
    const products = buildMockProducts(2);
    mockRepo.getAll.mockReturnValue(of(products));

    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.onEditProduct(products[0]);

    expect(navigateSpy).toHaveBeenCalledWith(['/products/edit', products[0].id], {
      state: { product: products[0] },
    });
  });

  it('should open confirmation modal and hide it when clicking Cancelar (F6)', () => {
    const products = buildMockProducts(2);
    mockRepo.getAll.mockReturnValue(of(products));

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.onRequestDelete(products[0]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-confirm-modal')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain(products[0].name);

    const cancelBtn = fixture.nativeElement.querySelector('.modal-btn--secondary') as HTMLButtonElement;
    cancelBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-confirm-modal')).toBeNull();
    expect(mockRepo.delete).not.toHaveBeenCalled();
  });

  it('should delete product on modal confirm and remove it from the list (F6)', () => {
    const products = buildMockProducts(2);
    mockRepo.getAll.mockReturnValue(of(products));
    mockRepo.delete.mockReturnValue(of('Product successfully removed'));

    const fixture = TestBed.createComponent(ProductListPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.onRequestDelete(products[0]);
    fixture.detectChanges();

    const confirmBtn = fixture.nativeElement.querySelector('.modal-btn--primary') as HTMLButtonElement;
    confirmBtn.click();
    fixture.detectChanges();

    expect(mockRepo.delete).toHaveBeenCalledWith(products[0].id);
    expect(fixture.nativeElement.querySelector('app-confirm-modal')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
  });
});