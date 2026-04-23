import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent {
  readonly open = input(false);
  readonly title = input('');

  readonly close = output<void>();

  onBackdropClick(): void {
    this.close.emit();
  }
}
