import { Routes } from '@angular/router';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/product-list-page/product-list-page.component').then(
        (m) => m.ProductListPageComponent
      ),
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/product-form-page/product-form-page.component').then(
        (m) => m.ProductFormPageComponent
      ),
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./pages/product-form-page/product-form-page.component').then(
        (m) => m.ProductFormPageComponent
      ),
  },
];