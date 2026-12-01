import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FinancialProduct } from '../../../../core/models/product.model';
import { ProductRepository } from '../../../../core/repositories/product.repository';
import { NotificationService } from '../../../../core/services/notification.service';
import {
  addOneYear,
  getTodayLocalDateString,
  toDateInputValue,
} from '../../../../shared/utils/date.utils';
import {
  exactOneYearAfterValidator,
  minDateTodayValidator,
  nonBlankValidator,
  uniqueProductIdValidator,
} from '../../../../shared/validators/product.validators';

@Component({
  selector: 'app-product-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-form-page.component.html',
  styleUrl: './product-form-page.component.scss',
})
export class ProductFormPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productRepository = inject(ProductRepository);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly todayDate = getTodayLocalDateString();
  readonly isSubmitting = signal(false);
  readonly isEditMode = signal(false);
  readonly isLoadingProduct = signal(false);

  readonly pageTitle = computed(() =>
    this.isEditMode() ? 'Formulario de Edición' : 'Formulario de Registro'
  );

  readonly form = this.fb.nonNullable.group({
    id: [
      '',
      [
        Validators.required,
        nonBlankValidator(),
        Validators.minLength(3),
        Validators.maxLength(10),
      ],
      [uniqueProductIdValidator(this.productRepository)],
    ],
    name: [
      '',
      [
        Validators.required,
        nonBlankValidator(),
        Validators.minLength(5),
        Validators.maxLength(100),
      ],
    ],
    description: [
      '',
      [
        Validators.required,
        nonBlankValidator(),
        Validators.minLength(10),
        Validators.maxLength(200),
      ],
    ],
    logo: ['', [Validators.required, nonBlankValidator()]],
    date_release: ['', [Validators.required, minDateTodayValidator()]],
    date_revision: ['', [Validators.required, exactOneYearAfterValidator('date_release')]],
  });

  ngOnInit(): void {
    this.setupDateRevisionSync();
    this.setupZonelessStatusSync();
    this.initializeMode();
  }

  protected hasError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected getErrorMessage(controlName: keyof typeof this.form.controls): string {
    const control: AbstractControl = this.form.controls[controlName];
    if (!control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return 'Este campo es requerido!';
    }

    if (controlName === 'id') {
      if (control.errors['idExists']) {
        return 'ID no válido! Ya existe un producto con este identificador.';
      }
      if (control.errors['idVerificationError']) {
        return 'No se pudo verificar la disponibilidad del ID. Intenta nuevamente.';
      }
      if (control.errors['minlength'] || control.errors['maxlength']) {
        return 'ID no válido! Debe tener entre 3 y 10 caracteres.';
      }
    }

    if (control.errors['minlength']) {
      const min = control.errors['minlength'].requiredLength;
      return `Debe tener al menos ${min} caracteres.`;
    }

    if (control.errors['maxlength']) {
      const max = control.errors['maxlength'].requiredLength;
      return `Debe tener máximo ${max} caracteres.`;
    }

    if (control.errors['minDateToday']) {
      return 'La fecha debe ser igual o mayor a la fecha actual.';
    }

    if (control.errors['exactOneYearAfter']) {
      return 'La fecha debe ser exactamente un año posterior a la fecha de liberación.';
    }

    return 'Campo no válido!';
  }

  protected onReset(): void {
    if (this.isEditMode()) {
      const currentId = this.form.controls.id.value;
      this.form.reset({
        id: currentId,
        name: '',
        description: '',
        logo: '',
        date_release: '',
        date_revision: '',
      });
      this.form.controls.id.disable({ emitEvent: false });
    } else {
      this.form.reset({
        id: '',
        name: '',
        description: '',
        logo: '',
        date_release: '',
        date_revision: '',
      });
    }
    this.notificationService.clear();
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.form.pending || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.notificationService.clear();

    const raw = this.form.getRawValue();
    const payload: FinancialProduct = {
      id: raw.id.trim(),
      name: raw.name.trim(),
      description: raw.description.trim(),
      logo: raw.logo.trim(),
      date_release: raw.date_release,
      date_revision: raw.date_revision,
    };

    const request$ = this.isEditMode()
      ? this.productRepository.update(payload)
      : this.productRepository.create(payload);

    const successMessage = this.isEditMode()
      ? 'Producto financiero actualizado correctamente.'
      : 'Producto financiero creado correctamente.';

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.notificationService.showSuccess(successMessage);
        this.router.navigate(['/products']);
      },
      error: (err: unknown) => {
        this.isSubmitting.set(false);
        if (!(err instanceof HttpErrorResponse)) {
          const message =
            err instanceof Error
              ? err.message
              : 'Ocurrió un error al guardar el producto financiero.';
          this.notificationService.showError(message);
        }
      },
    });
  }

  private initializeMode(): void {
    const productId = this.route.snapshot.paramMap.get('id');
    if (!productId) {
      return;
    }

    this.isEditMode.set(true);
    this.form.controls.id.clearAsyncValidators();
    this.form.controls.id.disable({ emitEvent: false });

    const stateProduct = history.state?.['product'] as FinancialProduct | undefined;
    if (stateProduct && stateProduct.id === productId) {
      this.populateFormForEdit(stateProduct);
      return;
    }

    this.loadProductById(productId);
  }

  private loadProductById(productId: string): void {
    this.isLoadingProduct.set(true);

    this.productRepository.getAll().subscribe({
      next: (products) => {
        this.isLoadingProduct.set(false);
        const found = products.find((item) => item.id === productId);

        if (!found) {
          this.notificationService.showError(
            `No se encontró el producto financiero con ID "${productId}".`
          );
          this.router.navigate(['/products']);
          return;
        }

        this.populateFormForEdit(found);
      },
      error: () => {
        this.isLoadingProduct.set(false);
        this.router.navigate(['/products']);
      },
    });
  }

  private populateFormForEdit(product: FinancialProduct): void {
    this.form.patchValue(
      {
        id: product.id,
        name: product.name,
        description: product.description,
        logo: product.logo,
        date_release: toDateInputValue(product.date_release),
        date_revision: toDateInputValue(product.date_revision),
      },
      { emitEvent: false }
    );

    this.form.controls.id.disable({ emitEvent: false });
    this.form.updateValueAndValidity({ emitEvent: false });

    // Si el registro histórico tiene una fecha anterior a hoy, marcar los controles inválidos para dar feedback inmediato
    if (this.form.invalid) {
      Object.values(this.form.controls).forEach((control) => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
    }

    this.cdr.markForCheck();
  }

  private setupDateRevisionSync(): void {
    this.form.controls.date_release.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((releaseDate) => {
        const revisionDate = releaseDate ? addOneYear(releaseDate) : '';
        this.form.controls.date_revision.setValue(revisionDate, { emitEvent: false });
        this.form.controls.date_revision.updateValueAndValidity({ emitEvent: false });
      });
  }

  private setupZonelessStatusSync(): void {
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }
}