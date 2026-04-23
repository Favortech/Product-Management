import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { routes } from './app.routes';
import { ApiPrefixInterceptor } from './http-interceptor';
import { PRODUCT_REPOSITORY } from './domain/repositories/product.repository';
import { HttpProductRepository } from './infrastructure/repositories/http-product.repository';
import { CATEGORY_REPOSITORY } from './domain/repositories/category.repository';
import { HttpCategoryRepository } from './infrastructure/repositories/http-category.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    importProvidersFrom(HttpClientModule),
    { provide: PRODUCT_REPOSITORY, useClass: HttpProductRepository },
    { provide: CATEGORY_REPOSITORY, useClass: HttpCategoryRepository },
    { provide: HTTP_INTERCEPTORS, useClass: ApiPrefixInterceptor, multi: true }
  ]
};
