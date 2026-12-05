import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  Renderer2,
  inject,
} from '@angular/core';
import type { AbstractControl } from '@angular/forms';
import { merge, Subscription } from 'rxjs';

let nextErrorId = 0;

@Directive({
  selector: '[appShowError]',
  standalone: true,
})
export class ShowErrorDirective implements OnDestroy {
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);
  private control?: AbstractControl;
  private subscription?: Subscription;
  private errorElement?: HTMLElement;
  private readonly errorId = `field-error-${++nextErrorId}`;

  @Input({ required: true })
  set appShowError(control: AbstractControl) {
    this.subscription?.unsubscribe();
    this.control = control;
    this.subscription = merge(control.valueChanges, control.statusChanges).subscribe(() => this.render());
    this.render();
  }

  @HostListener('blur')
  onBlur(): void {
    this.render();
  }

  @HostListener('input')
  onInput(): void {
    this.render();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.removeError();
  }

  private render(): void {
    const control = this.control;
    const visible = !!control?.invalid && (control.touched || control.dirty);
    const message = visible ? this.errorMessage(control) : '';

    if (!message) {
      this.removeError();
      this.renderer.removeAttribute(this.element.nativeElement, 'aria-invalid');
      return;
    }

    this.renderer.setAttribute(this.element.nativeElement, 'aria-invalid', 'true');
    this.renderer.setAttribute(this.element.nativeElement, 'aria-describedby', this.errorId);
    if (!this.errorElement) {
      this.errorElement = this.renderer.createElement('small');
      this.renderer.setAttribute(this.errorElement, 'id', this.errorId);
      this.renderer.setAttribute(this.errorElement, 'role', 'alert');
      this.renderer.addClass(this.errorElement, 'field-error');
      this.renderer.appendChild(this.element.nativeElement.parentElement, this.errorElement);
    }
    this.renderer.setProperty(this.errorElement, 'textContent', message);
  }

  private errorMessage(control: AbstractControl): string {
    const errors = control.errors;
    if (errors?.['required']) return 'Ce champ est obligatoire.';
    if (errors?.['email']) return 'Saisissez une adresse e-mail valide.';
    if (errors?.['emailExists']) return 'Cette adresse a déjà commenté ce projet.';
    if (errors?.['minlength']) return `Minimum ${errors['minlength'].requiredLength} caractères.`;
    return 'La valeur saisie est invalide.';
  }

  private removeError(): void {
    if (this.errorElement?.parentElement) {
      this.renderer.removeChild(this.errorElement.parentElement, this.errorElement);
    }
    this.errorElement = undefined;
    this.renderer.removeAttribute(this.element.nativeElement, 'aria-describedby');
  }
}
