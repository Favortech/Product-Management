import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, CategoryDto } from '../../domain/entities/category.entity';
import { CategoryRepository } from '../../domain/repositories/category.repository';

const API = 'https://product-management-backend-1-nk7t.onrender.com';

@Injectable()
export class HttpCategoryRepository implements CategoryRepository {
  constructor(private readonly http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(API);
  }

  createCategory(dto: CategoryDto): Observable<Category> {
    return this.http.post<Category>(API, dto);
  }

  updateCategory(id: number, dto: CategoryDto): Observable<Category> {
    return this.http.put<Category>(`${API}/${id}`, dto);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${API}/${id}`);
  }
}
