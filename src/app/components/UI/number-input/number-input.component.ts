import { Component, Input, signal } from '@angular/core';

import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { InputDirective } from '../../../directives/UI/input.directive';
import { LabelDirective } from '../../../directives/UI/label.directive';

@Component({
  selector: 'ui-number-input',
  standalone: true,
  imports: [InputDirective, LabelDirective],
  templateUrl: './number-input.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: NumberInputComponent,
      multi: true,
    },
  ],
})
export class NumberInputComponent implements ControlValueAccessor {
  @Input() title: string = '';
  @Input('name') _name: string = '';
  @Input() maxValue: bigint | number = 2000000000n;
  @Input() labelHidden: boolean = false;
  @Input() suffix: string = 'Ft';

  get name() {
    return this._name || this.title;
  }

  numericValue: bigint = 1n;
  maskedValue = signal('1');

  caretData = {
    caretOffset: null as number | null,
    fromPosition: 'end' as 'start' | 'end',
    isTextSelected: false,
  };
  lastInput: string | null = null;

  onInputChanged: Function | null = null;

  formatToCurrency(numberText: string) {
    try {
      this.numericValue = BigInt(numberText);
      if (this.numericValue > this.maxValue)
        this.numericValue = BigInt(this.maxValue);
      this.maskedValue.set(
        this.numericValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '),
      );
    } catch (_) {
      // the user typed in something non-numeric, just ignore it and don't set
    }
  }

  onInput(e: InputEvent) {
    const input = e.target as HTMLInputElement;
    let value = input.value.replace(/\D*/g, '');
    const inputUnchanged = value === this.numericValue.toString();

    if (inputUnchanged && ['Delete', 'Backspace'].includes(this.lastInput!)) {
      value = this.repeatDelete(input.value, input.selectionStart!);
    }
    this.formatToCurrency(value);
    // this will jump the caret to the end of text as a side effect and will need to be repositioned on keyUp
    input.value = this.maskedValue();
  }

  onKeyUp(e: KeyboardEvent) {
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      return;
    }

    // place the caret back where it's expected to be - which depends on the keys pressed...
    this.setInputCaret(e.target as HTMLInputElement);

    //callback for reactive forms
    this.onInputChanged?.(this.numericValue);
  }

  onKeyDown(e: KeyboardEvent) {
    if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      return;
    }

    this.lastInput = e.key;

    // save caret position on keyDown, but not if key is repeatedly held down
    if (!e.repeat) {
      const input = e.target as HTMLInputElement;
      if (input.selectionStart !== input.selectionEnd) {
        // the user selected a substring to overwrite, caret should go to the beginning
        this.caretData = {
          caretOffset: Math.min(input.selectionStart!, input.selectionEnd!),
          fromPosition: 'start',
          isTextSelected: true,
        };
      } else {
        this.caretData =
          e.key === 'Delete'
            ? {
                caretOffset: input.selectionStart!,
                fromPosition: 'start',
                isTextSelected: false,
              }
            : {
                caretOffset: this.maskedValue().length - input.selectionStart!,
                fromPosition: 'end',
                isTextSelected: false,
              };
      }
    }
  }

  // When deleting with the Delete key the caret position will be calculated from the start, otherwise from the end of the string.
  // This is because when deleting with the Backspace key the user expects the trailing characters after the caret to stay and the caret itself stays fixed relative to the end,
  // but when using the Delete key this order is flipped and the caret should stay put relative to the start.
  // Overwriting selections of text also have similar expectations as using the Delete key.
  setInputCaret(input: HTMLInputElement) {
    let newPos = 0;
    if (this.caretData.fromPosition === 'end') {
      newPos = this.maskedValue().length - this.caretData.caretOffset!;
    } else {
      newPos = this.caretData.caretOffset!;
    }
    if (this.caretData.isTextSelected) newPos += 1;
    input.setSelectionRange(newPos, newPos);
    this.caretData.isTextSelected = false;
  }

  // if the user 'deletes' a space separator then repeat the action to delete the number before/after it.
  // acts differently when using Delete key vs Backspace
  repeatDelete(value: string, caretPos: number): string {
    if (this.caretData.fromPosition === 'end') {
      value = value.slice(0, caretPos - 1) + value.slice(caretPos);
    } else {
      value = value.slice(0, caretPos) + value.slice(caretPos + 1);
    }

    return value.replace(' ', '');
  }

  // functions for bridging component with reactive forms
  writeValue(value: number): void {
    this.numericValue = BigInt(value);
    this.formatToCurrency(this.numericValue.toString());
  }
  registerOnChange(fn: Function): void {
    this.onInputChanged = fn;
  }
  registerOnTouched(fn: Function): void {}
}
