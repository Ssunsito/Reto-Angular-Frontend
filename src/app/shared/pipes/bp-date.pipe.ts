import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'bpDate',
  standalone: true,
})
export class BpDatePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '-';
    }

    const datePart = value.split('T')[0];
    const parts = datePart.split('-');

    if (parts.length !== 3) {
      return value;
    }

    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
}