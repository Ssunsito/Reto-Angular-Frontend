import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, mergeMap, of, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    mergeMap((event) => {
      if (event instanceof HttpResponse && event.status === 206) {
        const details = formatPartialContentBody(event.body);
        const message = `Datos incompletos o inválidos: ${details}`;
        notificationService.showError(message);
        return throwError(() => new Error(message));
      }
      return of(event);
    }),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const message = resolveHttpErrorMessage(error);
        notificationService.showError(message);
      }
      return throwError(() => error);
    })
  );
};

function formatPartialContentBody(body: unknown): string {
  if (body && typeof body === 'object') {
    return Object.entries(body as Record<string, string>)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(' | ');
  }
  return 'Verifique los campos obligatorios.';
}

function resolveHttpErrorMessage(error: HttpErrorResponse): string {
  switch (error.status) {
    case 0:
      return 'No se pudo conectar con el servidor. Verifica tu conexión o intenta más tarde.';
    case 400:
      return 'Solicitud inválida: falta la cabecera de autorización (authorId) o datos requeridos.';
    case 401:
      return 'No tienes permisos para modificar este producto (debes ser el propietario).';
    case 404:
      return 'El recurso solicitado no fue encontrado.';
    case 503:
      return 'El servicio remoto no está disponible temporalmente (503). Intenta más tarde.';
    default:
      return 'Ocurrió un error inesperado al procesar la solicitud.';
  }
}