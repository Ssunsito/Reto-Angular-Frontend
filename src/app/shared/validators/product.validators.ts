import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { catchError, map, of, switchMap, timer } from 'rxjs';
import { ProductRepository } from '../../core/repositories/product.repository';
import { addOneYear, getTodayLocalDateString } from '../utils/date.utils';

/**
 * Valida que el texto no consista únicamente en espacios en blanco.
 */
export function nonBlankValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value === 'string' && value.length > 0 && value.trim().length === 0) {
      return { required: true };
    }
    return null;
  };
}

/**
 * Valida que una fecha YYYY-MM-DD sea igual o mayor a la fecha local de hoy.
 */
export function minDateTodayValidator(
  getToday: () => string = getTodayLocalDateString
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value as string | null;
    if (!value) {
      return null;
    }

    const today = getToday();
    return value >= today ? null : { minDateToday: { minDate: today, actual: value } };
  };
}

/**
 * Valida que la fecha de revisión sea exactamente un año posterior a la fecha de liberación.
 */
export function exactOneYearAfterValidator(releaseControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const revisionValue = control.value as string | null;
    const releaseValue = control.parent?.get(releaseControlName)?.value as string | null;

    if (!revisionValue || !releaseValue) {
      return null;
    }

    const expectedRevision = addOneYear(releaseValue);
    return revisionValue === expectedRevision
      ? null
      : { exactOneYearAfter: { expected: expectedRevision, actual: revisionValue } };
  };
}

/**
 * Validador asíncrono que verifica contra ProductRepository si el ID ya existe.
 */
export function uniqueProductIdValidator(
  repository: ProductRepository,
  debounceMs = 300
): AsyncValidatorFn {
  return (control: AbstractControl) => {
    const rawValue = (control.value as string | null)?.trim() ?? '';

    if (!rawValue || rawValue.length < 3 || rawValue.length > 10) {
      return of(null);
    }

    return timer(debounceMs).pipe(
      switchMap(() => repository.verifyId(rawValue)),
      map((exists) => (exists ? { idExists: true } : null)),
      catchError(() => of({ idVerificationError: true }))
    );
  };
}