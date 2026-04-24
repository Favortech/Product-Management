import { Injectable, signal, computed } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Product, ProductDto } from '../domain/entities/product.entity';
import { ProductUseCases } from '../application/use-cases/product.use-cases';

@Injectable({ providedIn: 'root' })
export class ProductStore {
  private readonly _products = signal<Product[]>([]);
  private readonly _loading = signal(false);
  private readonly _saving = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly products = this._products.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly saving = this._saving.asReadonly();
  readonly error = this._error.asReadonly();

  readonly productCount = computed(() => this._products().length);
  readonly categories = computed(() => [
    ...new Set(this._products().map((p) => p.category)),
  ]);

  constructor(private readonly useCases: ProductUseCases) {}

  private resolveImageUrl(image: string | null | undefined): string {
    const raw = (image ?? '').trim();
    if (!raw) {
      return '';
    }

    if (/^(data:|blob:)/i.test(raw)) {
      return raw;
    }

    // Strip any absolute origin that shares the current hostname (handles dev proxy and production)
    const sameHostPattern = new RegExp(`^https?://${window.location.hostname}(?::\\d+)?`);
    if (sameHostPattern.test(raw)) {
      return raw.replace(sameHostPattern, '') || '/';
    }

    if (/^https?:/i.test(raw)) {
      // External URL — use as-is
      return raw;
    }

    let path = raw;
    if (!path.startsWith('/')) {
      if (path.startsWith('uploads/') || path.startsWith('api/')) {
        path = `/${path}`;
      } else {
        path = `/uploads/${path}`;
      }
    }

    return encodeURI(path);
  }

  private normalizeProduct(product: Product): Product {
    return {
      ...product,
      image: this.resolveImageUrl(product.image),
      rating: product.rating ?? { rate: 0, count: 0 },
    };
  }

  private normalizeProducts(payload: unknown): Product[] {
    if (Array.isArray(payload)) {
      return (payload as Product[]).map((product) => this.normalizeProduct(product));
    }

    if (payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)) {
      return (payload as { data: Product[] }).data.map((product) => this.normalizeProduct(product));
    }

    return [];
  }

  loadProducts(): void {
    this._loading.set(true);
    this._error.set(null);
    this.useCases.loadProducts().subscribe({
      next: (data) => {
        this._products.set(this.normalizeProducts(data));
        this._loading.set(false);
      },
      error: () => {
        this._error.set('Failed to load products. Please try again.');
        this._loading.set(false);
      },
    });
  }

  createProduct(dto: ProductDto): Promise<Product> {
    this._saving.set(true);
    this._error.set(null);
    return firstValueFrom(this.useCases.createProduct(dto))
      .then((created) => {
        const newProduct = this.normalizeProduct({
          id: created.id ?? Date.now(),
          title: created.title ?? dto.title,
          price: created.price ?? dto.price,
          description: created.description ?? dto.description,
          category: created.category ?? dto.category,
          image: created.image ?? dto.image ?? '',
          rating: created.rating ?? { rate: 0, count: 0 },
        });
        this._products.update((list) => [newProduct, ...list]);
        return newProduct;
      })
      .catch(() => {
        this._error.set('Failed to create product.');
        throw new Error('Failed to create product.');
      })
      .finally(() => {
        this._saving.set(false);
      });
  }

  updateProduct(id: number, dto: ProductDto): Promise<Product> {
    this._saving.set(true);
    this._error.set(null);
    return firstValueFrom(this.useCases.updateProduct(id, dto))
      .then((updated) => {
        this._products.update((list) =>
          list.map((p) =>
            p.id === id
              ? this.normalizeProduct({
                  ...p,
                  title: dto.title,
                  price: dto.price,
                  description: dto.description,
                  category: dto.category,
                  image: updated.image ?? dto.image ?? p.image,
                })
              : p
          )
        );
        return this.normalizeProduct({ ...updated, id });
      })
      .catch(() => {
        this._error.set('Failed to update product.');
        throw new Error('Failed to update product.');
      })
      .finally(() => {
        this._saving.set(false);
      });
  }

  deleteProduct(id: number): Promise<void> {
    this._saving.set(true);
    this._error.set(null);
    return firstValueFrom(this.useCases.deleteProduct(id))
      .then(() => {
        this._products.update((list) => list.filter((p) => p.id !== id));
      })
      .catch(() => {
        this._error.set('Failed to delete product.');
        throw new Error('Failed to delete product.');
      })
      .finally(() => {
        this._saving.set(false);
      });
  }

  renameCategory(oldName: string, newName: string): void {
    this._products.update((list) =>
      list.map((product) =>
        product.category === oldName ? { ...product, category: newName } : product
      )
    );
  }

  reassignCategory(fromCategory: string, toCategory: string): void {
    this._products.update((list) =>
      list.map((product) =>
        product.category === fromCategory ? { ...product, category: toCategory } : product
      )
    );
  }

  categoryUsageCount(category: string): number {
    const list = this._products();
    return Array.isArray(list) ? list.filter((product) => product.category === category).length : 0;
  }

  averagePriceByCategory(category: string): number {
    const list = this._products();
    const matches = Array.isArray(list) ? list.filter((product) => product.category === category) : [];
    if (matches.length === 0) {
      return 0;
    }

    const total = matches.reduce((sum, product) => sum + product.price, 0);
    return total / matches.length;
  }
}
