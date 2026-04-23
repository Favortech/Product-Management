import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, CategoryDto } from '../entities/category.entity';

export interface CategoryRepository {
  getCategories(): Observable<Category[]>;
  createCategory(dto: CategoryDto): Observable<Category>;
  updateCategory(id: number, dto: CategoryDto): Observable<Category>;
  deleteCategory(id: number): Observable<void>;
}

export const CATEGORY_REPOSITORY = new InjectionToken<CategoryRepository>('CATEGORY_REPOSITORY');
