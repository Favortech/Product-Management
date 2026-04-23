import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-category-manager',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './category-manager.component.html',
  styleUrl: './category-manager.component.css',
})
export class CategoryManagerComponent {
  readonly categories = input<string[]>([]);
  readonly usageMap = input<Record<string, number>>({});

  readonly createCategory = output<string>();
  readonly renameCategory = output<{ oldName: string; newName: string }>();
  readonly deleteCategory = output<string>();

  readonly draftCategory = signal('');
  readonly editingCategory = signal<string | null>(null);
  readonly renameDraft = signal('');

  submitCreate(): void {
    const value = this.draftCategory().trim();
    if (!value) {
      return;
    }
    this.createCategory.emit(value);
    this.draftCategory.set('');
  }

  startRename(category: string): void {
    this.editingCategory.set(category);
    this.renameDraft.set(category);
  }

  submitRename(oldName: string): void {
    const newName = this.renameDraft().trim();
    if (!newName) {
      return;
    }
    this.renameCategory.emit({ oldName, newName });
    this.editingCategory.set(null);
  }

  cancelRename(): void {
    this.editingCategory.set(null);
    this.renameDraft.set('');
  }

  usageCount(category: string): number {
    return this.usageMap()[category] ?? 0;
  }
}
