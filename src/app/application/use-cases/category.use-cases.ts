import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, CategoryDto } from '../../domain/entities/category.entity';
import { CATEGORY_REPOSITORY, CategoryRepository } from '../../domain/repositories/category.repository';

@Injectable({ providedIn: 'root' })
export class CategoryUseCases {
  constructor(
    @Inject(CATEGORY_REPOSITORY) private readonly repository: CategoryRepository
  ) {}

  loadCategories(): Observable<Category[]> {
    return this.repository.getCategories();
  }

  createCategory(dto: CategoryDto): Observable<Category> {
    return this.repository.createCategory(dto);
  }

  updateCategory(id: number, dto: CategoryDto): Observable<Category> {
    return this.repository.updateCategory(id, dto);
  }

  deleteCategory(id: number): Observable<void> {
    return this.repository.deleteCategory(id);
  }
}
