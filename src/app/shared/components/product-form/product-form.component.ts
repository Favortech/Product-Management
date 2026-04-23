import { Component, effect, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product, ProductDto } from '../../../domain/entities/product.entity';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css',
})
export class ProductFormComponent {
  readonly product = input<Product | null>(null);
  readonly saving = input(false);
  readonly submitLabel = input('Save Product');
  readonly categories = input<string[]>([]);

  readonly save = output<ProductDto>();
  readonly cancel = output<void>();
  readonly previewImage = signal<string>('');
  readonly selectedImageFile = signal<File | null>(null);

  readonly form = new FormBuilder().nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(4)]],
    price: [0, [Validators.required, Validators.min(0)]],
    description: ['', [Validators.required, Validators.minLength(8)]],
    category: ['', Validators.required],
    image: [''],
  });

  constructor() {
    effect(() => {
      const current = this.product();
      const availableCategories = this.categories();
      const fallbackCategory = availableCategories[0] ?? '';

      if (current) {
        this.form.patchValue({
          title: current.title,
          price: current.price,
          description: current.description,
          category: current.category || fallbackCategory,
          image: current.image,
        });
        this.previewImage.set(current.image);
        this.selectedImageFile.set(null);
      } else {
        this.form.reset({
          title: '',
          price: 0,
          description: '',
          category: fallbackCategory,
          image: '',
        });
        this.previewImage.set('');
        this.selectedImageFile.set(null);
      }
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      // Resize to max 800px on the longest side before encoding
      const MAX = 800;
      let { width, height } = img;
      if (width > MAX || height > MAX) {
        if (width >= height) {
          height = Math.round((height * MAX) / width);
          width = MAX;
        } else {
          width = Math.round((width * MAX) / height);
          height = MAX;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
      this.form.patchValue({ image: dataUrl });
      this.selectedImageFile.set(file);
      this.previewImage.set(dataUrl);
      this.form.get('image')?.markAsDirty();
    };
    img.src = objectUrl;
  }

  removeImage(): void {
    this.form.patchValue({ image: '' });
    this.selectedImageFile.set(null);
    this.previewImage.set('');
    this.form.get('image')?.markAsTouched();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.form.getRawValue();
    this.save.emit({ ...payload, imageFile: this.selectedImageFile() });
  }
}
