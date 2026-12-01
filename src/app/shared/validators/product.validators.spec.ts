import { FormControl, FormGroup } from '@angular/forms';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { ProductRepository } from '../../core/repositories/product.repository';
import {
  exactOneYearAfterValidator,
  minDateTodayValidator,
  nonBlankValidator,
  uniqueProductIdValidator,
} from './product.validators';

describe('product.validators', () => {
  it('should reject whitespace-only strings with nonBlankValidator', () => {
    const validator = nonBlankValidator();
    expect(validator(new FormControl('   '))).toEqual({ required: true });
    expect(validator(new FormControl('Tarjeta'))).toBeNull();
  });

  it('should validate date >= today using minDateTodayValidator', () => {
    const validator = minDateTodayValidator(() => '2026-12-01');
    expect(validator(new FormControl('2026-11-30'))).toEqual({
      minDateToday: { minDate: '2026-12-01', actual: '2026-11-30' },
    });
    expect(validator(new FormControl('2026-12-01'))).toBeNull();
    expect(validator(new FormControl('2027-01-15'))).toBeNull();
  });

  it('should validate revision date is exactly one year after release date', () => {
    const group = new FormGroup({
      date_release: new FormControl('2026-12-01'),
      date_revision: new FormControl('2027-12-01', [exactOneYearAfterValidator('date_release')]),
    });

    expect(group.controls.date_revision.errors).toBeNull();

    group.controls.date_revision.setValue('2027-12-02');
    expect(group.controls.date_revision.errors).toEqual({
      exactOneYearAfter: { expected: '2027-12-01', actual: '2027-12-02' },
    });
  });

  it('should return idExists error when repository reports duplicate ID', async () => {
    const mockRepo = {
      verifyId: jest.fn().mockReturnValue(of(true)),
    } as unknown as ProductRepository;

    const validator = uniqueProductIdValidator(mockRepo, 0);
    const result = await firstValueFrom(validator(new FormControl('trj-crd')) as Observable<unknown>);

    expect(mockRepo.verifyId).toHaveBeenCalledWith('trj-crd');
    expect(result).toEqual({ idExists: true });
  });

  it('should return null when repository reports ID is available', async () => {
    const mockRepo = {
      verifyId: jest.fn().mockReturnValue(of(false)),
    } as unknown as ProductRepository;

    const validator = uniqueProductIdValidator(mockRepo, 0);
    const result = await firstValueFrom(validator(new FormControl('nuevo-1')) as Observable<unknown>);

    expect(result).toBeNull();
  });

  it('should return idVerificationError when verifyId fails', async () => {
    const mockRepo = {
      verifyId: jest.fn().mockReturnValue(throwError(() => new Error('Network fail'))),
    } as unknown as ProductRepository;

    const validator = uniqueProductIdValidator(mockRepo, 0);
    const result = await firstValueFrom(validator(new FormControl('trj-99')) as Observable<unknown>);

    expect(result).toEqual({ idVerificationError: true });
  });
});