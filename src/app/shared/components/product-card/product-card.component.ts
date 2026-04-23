import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../../domain/entities/product.entity';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
  readonly saving = input(false);

  readonly edit = output<Product>();
  readonly remove = output<number>();

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (!img) {
      return;
    }

    img.onerror = null;
    img.src = 'https://placehold.co/600x400/e9eef5/364153?text=No+Image';
  }
}
