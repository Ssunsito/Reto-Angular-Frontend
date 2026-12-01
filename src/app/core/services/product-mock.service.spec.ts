import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { FinancialProduct } from '../models/product.model';
import { MOCK_API_DELAY, ProductMockService } from './product-mock.service';

describe('ProductMockService', () => {
  let service: ProductMockService;

  const newProduct: FinancialProduct = {
    id: 'prd-new',
    name: 'Fondo de Inversión',
    description: 'Fondo administrado de renta fija para perfiles conservadores',
    logo: 'https://example.com/fondo.png',
    date_release: '2026-12-10',
    date_revision: '2027-12-10',
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [{ provide: MOCK_API_DELAY, useValue: 0 }],
    });
    service = TestBed.inject(ProductMockService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should return initial seeded products on getAll()', async () => {
    const products = await firstValueFrom(service.getAll());
    expect(products.length).toBeGreaterThanOrEqual(10);
    expect(products.some((p) => p.id === 'trj-crd')).toBe(true);
  });

  it('should verify existing and non-existing product ids', async () => {
    expect(await firstValueFrom(service.verifyId('trj-crd'))).toBe(true);
    expect(await firstValueFrom(service.verifyId('id-libre'))).toBe(false);
  });

  it('should create a new product and persist it in storage', async () => {
    const created = await firstValueFrom(service.create(newProduct));
    expect(created.id).toBe('prd-new');
    expect(created.date_release).toBe('2026-12-10T00:00:00.000+00:00');

    const products = await firstValueFrom(service.getAll());
    expect(products[0].id).toBe('prd-new');
  });

  it('should fail when creating a product with a duplicate id', async () => {
    await expect(
      firstValueFrom(service.create({ ...newProduct, id: 'trj-crd' }))
    ).rejects.toThrow('ya existe');
  });

  it('should update an existing product', async () => {
    const updated = await firstValueFrom(
      service.update({ ...newProduct, id: 'trj-crd', name: 'Tarjeta Actualizada' })
    );
    expect(updated.name).toBe('Tarjeta Actualizada');

    const products = await firstValueFrom(service.getAll());
    expect(products.find((p) => p.id === 'trj-crd')?.name).toBe('Tarjeta Actualizada');
  });

  it('should fail when updating a non-existing product', async () => {
    await expect(
      firstValueFrom(service.update({ ...newProduct, id: 'no-existe' }))
    ).rejects.toThrow('No se encontró');
  });

  it('should delete an existing product and persist removal in storage', async () => {
    const res = await firstValueFrom(service.delete('trj-crd'));
    expect(res).toBe('Product successfully removed');

    const products = await firstValueFrom(service.getAll());
    expect(products.some((p) => p.id === 'trj-crd')).toBe(false);
  });

  it('should fail when deleting a non-existing product', async () => {
    await expect(firstValueFrom(service.delete('id-inexistente'))).rejects.toThrow(
      'No se encontró'
    );
  });
});