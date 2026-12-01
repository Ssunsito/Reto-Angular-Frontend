import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ProductRepository } from '../../../../core/repositories/product.repository';
import { NotificationService } from '../../../../core/services/notification.service';
import { addOneYear, getTodayLocalDateString } from '../../../../shared/utils/date.utils';
import { ProductFormPageComponent } from './product-form-page.component';

describe('ProductFormPageComponent', () => {
  let mockRepo: jest.Mocked<ProductRepository>;
  let router: Router;
  let notificationService: NotificationService;

  beforeEach(async () => {
    jest.useFakeTimers();

    mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      verifyId: jest.fn().mockReturnValue(of(false)),
    };

    await TestBed.configureTestingModule({
      imports: [ProductFormPageComponent],
      providers: [
        provideRouter([]),
        { provide: ProductRepository, useValue: mockRepo },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    notificationService = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should auto-calculate date_revision (+1 year) when date_release changes', () => {
    const fixture = TestBed.createComponent(ProductFormPageComponent);
    fixture.detectChanges();

    const today = getTodayLocalDateString();
    fixture.componentInstance.form.controls.date_release.setValue(today);
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls.date_revision.value).toBe(addOneYear(today));
  });

  it('should display visual error when ID already exists in repository', () => {
    mockRepo.verifyId.mockReturnValue(of(true));

    const fixture = TestBed.createComponent(ProductFormPageComponent);
    fixture.detectChanges();

    const idControl = fixture.componentInstance.form.controls.id;
    idControl.setValue('trj-crd');
    idControl.markAsTouched();
    jest.advanceTimersByTime(350);
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector('.form-field__error') as HTMLElement;
    expect(idControl.errors).toEqual({ idExists: true });
    expect(errorEl?.textContent).toContain('ID no válido!');
  });

  it('should clear all fields when clicking "Reiniciar"', () => {
    const fixture = TestBed.createComponent(ProductFormPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.form.patchValue({
      id: 'prd-100',
      name: 'Cuenta Premium',
      description: 'Cuenta de prueba para validar reinicio',
      logo: 'https://example.com/logo.png',
    });

    const resetBtn = fixture.nativeElement.querySelector('button.btn--secondary') as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    expect(component.form.controls.id.value).toBe('');
    expect(component.form.controls.name.value).toBe('');
    expect(component.form.pristine).toBe(true);
  });

  it('should submit a valid product, show success notification and navigate to /products', () => {
    const today = getTodayLocalDateString();
    const nextYear = addOneYear(today);
    const createdProduct: FinancialProduct = {
      id: 'prd-999',
      name: 'Tarjeta Black',
      description: 'Tarjeta de crédito preferencial para clientes',
      logo: 'https://example.com/black.png',
      date_release: today,
      date_revision: nextYear,
    };

    mockRepo.create.mockReturnValue(of(createdProduct));
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(ProductFormPageComponent);
    fixture.detectChanges();

    const { form } = fixture.componentInstance;
    form.patchValue({
      id: createdProduct.id,
      name: createdProduct.name,
      description: createdProduct.description,
      logo: createdProduct.logo,
      date_release: today,
    });
    jest.advanceTimersByTime(350);
    fixture.detectChanges();

    const submitBtn = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(false);

    submitBtn.click();
    fixture.detectChanges();

    expect(mockRepo.create).toHaveBeenCalledWith(createdProduct);
    expect(notificationService.notification()?.type).toBe('success');
    expect(navigateSpy).toHaveBeenCalledWith(['/products']);
  });

  it('should show visual error banner when mock repository throws an error on create', () => {
    const today = getTodayLocalDateString();
    mockRepo.create.mockReturnValue(throwError(() => new Error('Error simulado al guardar')));

    const fixture = TestBed.createComponent(ProductFormPageComponent);
    fixture.detectChanges();

    fixture.componentInstance.form.patchValue({
      id: 'prd-err',
      name: 'Producto Prueba',
      description: 'Descripción suficientemente larga para ser válida',
      logo: 'https://example.com/logo.png',
      date_release: today,
    });
    jest.advanceTimersByTime(350);
    fixture.detectChanges();

    const submitBtn = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    submitBtn.click();
    fixture.detectChanges();

    expect(notificationService.notification()?.type).toBe('error');
    expect(notificationService.notification()?.message).toContain('Error simulado al guardar');
  });
});