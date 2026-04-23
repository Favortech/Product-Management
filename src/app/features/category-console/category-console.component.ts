import { Component, computed, inject } from '@angular/core';
import { ProductStore } from '../../store/product.store';
import { CategoryStore } from '../../store/category.store';
import { ToastService } from '../../shared/toast.service';
import { CategoryManagerComponent } from '../../shared/components/category-manager/category-manager.component';

@Component({
  selector: 'app-category-console',
  standalone: true,
  imports: [CategoryManagerComponent],
  templateUrl: './category-console.component.html',
  styleUrl: './category-console.component.css',
})
export class CategoryConsoleComponent {
  readonly store = inject(ProductStore);
  readonly categoryStore = inject(CategoryStore);
  private readonly toast = inject(ToastService);

  readonly categoryUsageMap = computed(() => {
    const usage: Record<string, number> = {};
    for (const category of this.categoryStore.categories()) {
      usage[category] = this.store.categoryUsageCount(category);
    }
    return usage;
  });

  readonly categoryStats = computed(() =>
    this.categoryStore.categories().map((category) => ({
      name: category,
      totalProducts: this.store.categoryUsageCount(category),
      avgPrice: this.store.averagePriceByCategory(category),
    }))
  );

  constructor() {
    this.store.loadProducts();
    this.categoryStore.loadCategories();
  }

  async createCategory(name: string): Promise<void> {
    const result = await this.categoryStore.createCategory(name);
    if (!result.ok) {
      this.toast.error(result.message);
      return;
    }
    this.toast.success(result.message);
  }

  async renameCategory(payload: { oldName: string; newName: string }): Promise<void> {
    const result = await this.categoryStore.renameCategory(payload.oldName, payload.newName);
    if (!result.ok) {
      this.toast.error(result.message);
      return;
    }

    this.store.renameCategory(payload.oldName, payload.newName);
    this.toast.success(result.message);
  }

  async deleteCategory(name: string): Promise<void> {
    const fallback = this.categoryStore.fallbackCategory(name);
    if (!fallback) {
      this.toast.error('At least one category must remain.');
      return;
    }

    const result = await this.categoryStore.deleteCategory(name);
    if (!result.ok) {
      this.toast.error(result.message);
      return;
    }

    this.store.reassignCategory(name, fallback);
    this.toast.success(`${result.message} Products mapped to ${fallback}.`);
  }
}
