import { TestBed } from '@angular/core/testing';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ProductTableComponent } from './product-table.component';

describe('ProductTableComponent', () => {
  const mockProducts: FinancialProduct[] = [
    {
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo modalidad de crédito',
      logo: 'https://example.com/logo.png',
      date_release: '2023-02-01T00:00:00.000+00:00',
      date_revision: '2024-02-01T00:00:00.000+00:00',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductTableComponent],
    }).compileComponents();
  });

  it('should render product rows with formatted dates', () => {
    const fixture = TestBed.createComponent(ProductTableComponent);
    fixture.componentRef.setInput('products', mockProducts);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('tbody tr').length).toBe(1);
    expect(compiled.textContent).toContain('Tarjetas de Crédito');
    expect(compiled.textContent).toContain('01/02/2023');
    expect(compiled.textContent).toContain('01/02/2024');
  });

  it('should fallback to product initials avatar when logo fails to load', () => {
    const fixture = TestBed.createComponent(ProductTableComponent);
    fixture.componentRef.setInput('products', mockProducts);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img).toBeTruthy();

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    const avatar = fixture.nativeElement.querySelector('.product-avatar') as HTMLElement;
    expect(avatar).toBeTruthy();
    expect(avatar.textContent?.trim()).toBe('TD');
  });
});