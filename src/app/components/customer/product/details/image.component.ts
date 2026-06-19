import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-image',
  standalone: true,
  imports: [CommonModule],
  template: `<img
    class="w-full h-full rounded-md object-contain sm:object-cover transition-opacity duration-[var(--delay)]"
    [src]="_src()"
    alt=""
    [ngClass]="isImageFading() ? 'opacity-0' : 'opacity-100'"
    [ngStyle]="{ '--delay': delay + 'ms' }"
  />`,
})
export class ImageComponent {
  _src = signal('');
  @Input() delay: number = 200;
  @Input() set src(value: string) {
    this.isImageFading.set(true);
    setTimeout(() => {
      this._src.set(value);
      this.isImageFading.set(false);
    }, this.delay);
  }

  isImageFading = signal(false);
}
