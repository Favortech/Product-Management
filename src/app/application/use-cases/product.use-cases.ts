import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product, ProductDto } from '../../domain/entities/product.entity';
import { PRODUCT_REPOSITORY, ProductRepository } from '../../domain/repositories/product.repository';

@Injectable({ providedIn: 'root' })
export class ProductUseCases {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repository: ProductRepository
  ) {}

  loadProducts(): Observable<Product[]> {
    return this.repository.getProducts();
  }

  createProduct(dto: ProductDto): Observable<Product> {
    return this.repository.createProduct(dto);
  }

  updateProduct(id: number, dto: ProductDto): Observable<Product> {
    return this.repository.updateProduct(id, dto);
  }

  deleteProduct(id: number): Observable<void> {
    return this.repository.deleteProduct(id);
  }
}
