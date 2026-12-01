import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { authorIdInterceptor } from './core/interceptors/author-id.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { ProductRepository } from './core/repositories/product.repository';
import { ProductApiService } from './core/services/product-api.service';
import { ProductMockService } from './core/services/product-mock.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authorIdInterceptor, errorInterceptor])
    ),
    {
      provide: ProductRepository,
      useClass: environment.useMockApi ? ProductMockService : ProductApiService,
    },
  ],
};
