import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductDto } from '../entities/product.entity';

export interface ProductRepository {
  getProducts(): Observable<Product[]>;
  createProduct(dto: ProductDto): Observable<Product>;
  updateProduct(id: number, dto: ProductDto): Observable<Product>;
  deleteProduct(id: number): Observable<void>;
}

export const PRODUCT_REPOSITORY = new InjectionToken<ProductRepository>('PRODUCT_REPOSITORY');
