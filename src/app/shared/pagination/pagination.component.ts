import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

export interface PageChange {
  page: number;
  pageSize: number;
}

@Component({
  selector: 'app-pagination',
  imports: [MatFormFieldModule, MatSelectModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  @Input({ required: true }) page!: number;
  @Input({ required: true }) pageSize!: number;
  @Input({ required: true }) total!: number;
  @Input() pageSizeOptions: number[] = [10, 25, 50, 100];
  @Input() itemsLabel = 'procesów';

  @Output() readonly pageChange = new EventEmitter<PageChange>();

  protected get pageCount(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }

  protected get currentPage(): number {
    return this.clamp(this.page, 0, this.pageCount - 1);
  }

  protected get shownCount(): number {
    const offset = this.currentPage * this.pageSize;
    return Math.max(0, Math.min(this.pageSize, this.total - offset));
  }

  protected get hasPrevious(): boolean {
    return this.currentPage > 0;
  }

  protected get hasNext(): boolean {
    return this.currentPage < this.pageCount - 1;
  }

  protected get items(): (number | null)[] {
    const last = this.pageCount - 1;
    const current = this.currentPage;
    const visible = new Set(
      [0, 1, current - 1, current, current + 1, last - 1, last].filter(
        (p) => p >= 0 && p <= last,
      ),
    );
    const sorted = [...visible].sort((a, b) => a - b);
    const result: (number | null)[] = [];

    sorted.forEach((value, index) => {
      const previous = sorted[index - 1];
      if (previous != null && value - previous === 2) {
        result.push(previous + 1);
      } else if (previous != null && value - previous > 2) {
        result.push(null);
      }
      result.push(value);
    });

    return result;
  }

  protected goTo(page: number): void {
    const target = this.clamp(page, 0, this.pageCount - 1);
    if (target !== this.currentPage) {
      this.pageChange.emit({ page: target, pageSize: this.pageSize });
    }
  }

  protected changePageSize(pageSize: number): void {
    if (pageSize !== this.pageSize) {
      this.pageChange.emit({ page: 0, pageSize });
    }
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }
}
