const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Devuelve la fecha actual del equipo en formato YYYY-MM-DD (hora local, sin desfase UTC).
 */
export function getTodayLocalDateString(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Normaliza una fecha ISO con o sin timestamp a formato YYYY-MM-DD para inputs type="date".
 */
export function toDateInputValue(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const datePart = value.split('T')[0];
  return ISO_DATE_PATTERN.test(datePart) ? datePart : '';
}

/**
 * Calcula exactamente un año calendario posterior a una fecha YYYY-MM-DD.
 * Maneja años bisiestos (29/02 -> 28/02 del año siguiente).
 */
export function addOneYear(dateStr: string): string {
  if (!ISO_DATE_PATTERN.test(dateStr)) {
    return '';
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const nextYear = year + 1;
  const candidate = new Date(nextYear, month - 1, day);

  // Si el día se desbordó (ej. 29 de febrero en año no bisiesto), ajustar al último día de febrero
  if (candidate.getMonth() !== month - 1) {
    return `${nextYear}-02-28`;
  }

  return `${nextYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}