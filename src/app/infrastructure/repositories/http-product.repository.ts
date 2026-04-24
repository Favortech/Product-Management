import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductDto } from '../../domain/entities/product.entity';
import { ProductRepository } from '../../domain/repositories/product.repository';

const API = 'https://product-management-backend-1-nk7t.onrender.com';

@Injectable()
export class HttpProductRepository implements ProductRepository {
  constructor(private readonly http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(API);
  }

  createProduct(dto: ProductDto): Observable<Product> {
    return this.http.post<Product>(API, {
      title: dto.title,
      price: dto.price,
      description: dto.description,
      category: dto.category,
      image: dto.image ?? '',
    });
  }

  updateProduct(id: number, dto: ProductDto): Observable<Product> {
    return this.http.put<Product>(`${API}/${id}`, {
      title: dto.title,
      price: dto.price,
      description: dto.description,
      category: dto.category,
      image: dto.image ?? '',
    });
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }
}
