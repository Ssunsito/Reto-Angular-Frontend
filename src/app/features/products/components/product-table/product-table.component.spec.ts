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

  it('should open contextual dropdown and emit editProduct when clicking "Editar" (F5)', () => {
    const fixture = TestBed.createComponent(ProductTableComponent);
    fixture.componentRef.setInput('products', mockProducts);
    fixture.detectChanges();

    const editSpy = jest.fn();
    fixture.componentInstance.editProduct.subscribe(editSpy);

    const trigger = fixture.nativeElement.querySelector('.dropdown__trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const editBtn = fixture.nativeElement.querySelector('.dropdown__item') as HTMLButtonElement;
    expect(editBtn).toBeTruthy();
    expect(editBtn.textContent?.trim()).toBe('Editar');

    editBtn.click();
    fixture.detectChanges();

    expect(editSpy).toHaveBeenCalledWith(mockProducts[0]);
    expect(fixture.nativeElement.querySelector('.dropdown__menu')).toBeNull();
  });

  it('should close dropdown menu when clicking outside', () => {
    const fixture = TestBed.createComponent(ProductTableComponent);
    fixture.componentRef.setInput('products', mockProducts);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('.dropdown__trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dropdown__menu')).toBeTruthy();

    document.body.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dropdown__menu')).toBeNull();
  });

  it('should emit deleteProduct when clicking "Eliminar" in dropdown (F6)', () => {
    const fixture = TestBed.createComponent(ProductTableComponent);
    fixture.componentRef.setInput('products', mockProducts);
    fixture.detectChanges();

    const deleteSpy = jest.fn();
    fixture.componentInstance.deleteProduct.subscribe(deleteSpy);

    (fixture.nativeElement.querySelector('.dropdown__trigger') as HTMLButtonElement).click();
    fixture.detectChanges();

    const deleteBtn = fixture.nativeElement.querySelector(
      '.dropdown__item--danger'
    ) as HTMLButtonElement;
    expect(deleteBtn.textContent?.trim()).toBe('Eliminar');

    deleteBtn.click();
    fixture.detectChanges();

    expect(deleteSpy).toHaveBeenCalledWith(mockProducts[0]);
    expect(fixture.nativeElement.querySelector('.dropdown__menu')).toBeNull();
  });
});