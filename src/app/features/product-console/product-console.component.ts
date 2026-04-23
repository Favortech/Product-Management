import { Component, computed, inject, signal } from '@angular/core';
import { Product, ProductDto } from '../../domain/entities/product.entity';
import { ProductStore } from '../../store/product.store';
import { CategoryStore } from '../../store/category.store';
import { ToastService } from '../../shared/toast.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductFormComponent } from '../../shared/components/product-form/product-form.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-product-console',
  standalone: true,
  imports: [
    LoadingSpinnerComponent,
    ProductCardComponent,
    ProductFormComponent,
    ModalComponent,
    ConfirmModalComponent,
  ],
  templateUrl: './product-console.component.html',
  styleUrl: './product-console.component.css',
})
export class ProductConsoleComponent {
  readonly store = inject(ProductStore);
  readonly categoryStore = inject(CategoryStore);
  private readonly toast = inject(ToastService);

  readonly query = signal('');
  readonly editorOpen = signal(false);
  readonly selectedProduct = signal<Product | null>(null);
  readonly deleteCandidate = signal<Product | null>(null);

  readonly filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    const products = this.store.products();
    if (!q) {
      return products;
    }

    return products.filter(
      (product) =>
        product.title.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
    );
  });

  constructor() {
    this.store.loadProducts();
    this.categoryStore.loadCategories();
  }

  startCreate(): void {
    this.selectedProduct.set(null);
    this.editorOpen.set(true);
  }

  startEdit(product: Product): void {
    this.selectedProduct.set(product);
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.selectedProduct.set(null);
  }

  requestDelete(id: number): void {
    const product = this.store.products().find((entry) => entry.id === id) ?? null;
    this.deleteCandidate.set(product);
  }

  cancelDelete(): void {
    this.deleteCandidate.set(null);
  }

  async confirmDelete(): Promise<void> {
    const candidate = this.deleteCandidate();
    if (!candidate) {
      return;
    }

    try {
      await this.store.deleteProduct(candidate.id);
      this.toast.success('Product deleted.');
    } catch {
      this.toast.error('Unable to delete product. Please retry.');
    } finally {
      this.deleteCandidate.set(null);
    }
  }

  async saveProduct(dto: ProductDto): Promise<void> {
    try {
      const selected = this.selectedProduct();
      if (selected) {
        await this.store.updateProduct(selected.id, dto);
        this.toast.success('Product updated successfully.');
      } else {
        await this.store.createProduct(dto);
        this.toast.success('Product created successfully.');
      }
      this.closeEditor();
    } catch {
      this.toast.error('Unable to save product. Please retry.');
    }
  }

}
