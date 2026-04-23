import { Injectable, computed, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Category } from '../domain/entities/category.entity';
import { CategoryUseCases } from '../application/use-cases/category.use-cases';

@Injectable({ providedIn: 'root' })
export class CategoryStore {
  private readonly _categories = signal<Category[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  constructor(private readonly useCases: CategoryUseCases) {}

  readonly categoryModels = this._categories.asReadonly();
  readonly categories = computed(() => this._categories().map((entry) => entry.name));
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  loadCategories(): void {
    this._loading.set(true);
    this._error.set(null);
    this.useCases.loadCategories().subscribe({
      next: (categories) => {
        this._categories.set([...categories].sort((a, b) => a.name.localeCompare(b.name)));
        this._loading.set(false);
      },
      error: () => {
        this._error.set('Failed to load categories.');
        this._loading.set(false);
      },
    });
  }

  seedFromProducts(productCategories: string[]): void {
    const normalized = productCategories.map((c) => c.trim()).filter((c) => !!c);
    if (normalized.length === 0) {
      return;
    }

    this._categories.update((existing) => {
      const existingByKey = new Map(existing.map((entry) => [entry.name.toLowerCase(), entry]));

      for (const name of normalized) {
        const key = name.toLowerCase();
        if (!existingByKey.has(key)) {
          existingByKey.set(key, { id: Date.now() + Math.floor(Math.random() * 1000), name });
        }
      }

      return [...existingByKey.values()].sort((a, b) => a.name.localeCompare(b.name));
    });
  }

  createCategory(name: string): Promise<{ ok: boolean; message: string }> {
    const value = name.trim();
    if (!value) {
      return Promise.resolve({ ok: false, message: 'Category name is required.' });
    }

    const exists = this._categories().some((c) => c.name.toLowerCase() === value.toLowerCase());
    if (exists) {
      return Promise.resolve({ ok: false, message: 'Category already exists.' });
    }

    this._error.set(null);
    return firstValueFrom(this.useCases.createCategory({ name: value }))
      .then((created) => {
        this._categories.update((list) => [...list, created].sort((a, b) => a.name.localeCompare(b.name)));
        return { ok: true, message: 'Category created.' };
      })
      .catch(() => {
        this._error.set('Failed to create category.');
        return { ok: false, message: 'Failed to create category.' };
      });
  }

  renameCategory(oldName: string, newName: string): Promise<{ ok: boolean; message: string }> {
    const next = newName.trim();
    if (!next) {
      return Promise.resolve({ ok: false, message: 'New category name is required.' });
    }

    if (oldName.toLowerCase() === next.toLowerCase()) {
      return Promise.resolve({ ok: false, message: 'Category name did not change.' });
    }

    const exists = this._categories().some((c) => c.name.toLowerCase() === next.toLowerCase());
    if (exists) {
      return Promise.resolve({ ok: false, message: 'Category already exists.' });
    }

    const target = this._categories().find((category) => category.name === oldName);
    if (!target) {
      return Promise.resolve({ ok: false, message: 'Category not found.' });
    }

    this._error.set(null);
    return firstValueFrom(this.useCases.updateCategory(target.id, { name: next }))
      .then((updated) => {
        this._categories.update((list) =>
          list
            .map((category) => (category.id === target.id ? updated : category))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        return { ok: true, message: 'Category renamed.' };
      })
      .catch(() => {
        this._error.set('Failed to rename category.');
        return { ok: false, message: 'Failed to rename category.' };
      });
  }

  deleteCategory(name: string): Promise<{ ok: boolean; message: string }> {
    if (this._categories().length <= 1) {
      return Promise.resolve({ ok: false, message: 'At least one category must remain.' });
    }

    const target = this._categories().find((category) => category.name === name);
    if (!target) {
      return Promise.resolve({ ok: false, message: 'Category not found.' });
    }

    this._error.set(null);
    return firstValueFrom(this.useCases.deleteCategory(target.id))
      .then(() => {
        this._categories.update((list) => list.filter((c) => c.id !== target.id));
        return { ok: true, message: 'Category deleted.' };
      })
      .catch(() => {
        this._error.set('Failed to delete category.');
        return { ok: false, message: 'Failed to delete category.' };
      });
  }

  fallbackCategory(excluding: string): string | null {
    const categories = this._categories().map((entry) => entry.name).filter((c) => c !== excluding);
    return categories.length > 0 ? categories[0] : null;
  }
}
