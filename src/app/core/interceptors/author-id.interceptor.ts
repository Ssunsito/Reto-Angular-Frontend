import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const authorIdInterceptor: HttpInterceptorFn = (req, next) => {
  const requiresAuthorId =
    req.url.includes('/bp/products') && !req.url.includes('/verification');

  if (!requiresAuthorId) {
    return next(req);
  }

  const clonedReq = req.clone({
    setHeaders: {
      authorId: environment.authorId,
    },
  });

  return next(clonedReq);
};