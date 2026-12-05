import { Component, effect, input, output, inject, signal } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { map, timer } from 'rxjs';
import { ShowErrorDirective } from '../../../../shared/directives/show-error.directive';

export interface NewComment {
  author: string;
  email: string;
  content: string;
}

export const emailExistsValidator = (existingEmails: () => string[]): AsyncValidatorFn =>
  (control: AbstractControl) => timer(250).pipe(
    map(() => {
      const email = String(control.value ?? '').trim().toLowerCase();
      return email && existingEmails().some((existing) => existing.toLowerCase() === email)
        ? { emailExists: true }
        : null;
    })
  );

@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [ReactiveFormsModule, ShowErrorDirective],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="comment-form">
      <h3>Ajouter un commentaire</h3>
      <label for="comment-author">Nom</label>
      <input id="comment-author" formControlName="author" [appShowError]="form.controls.author" />

      <label for="comment-email">Email</label>
      <input id="comment-email" type="email" formControlName="email" [appShowError]="form.controls.email" />
      @if (form.controls.email.pending) { <small>Vérification de l’adresse…</small> }

      <label for="comment-content">Commentaire</label>
      <textarea id="comment-content" formControlName="content" [appShowError]="form.controls.content"></textarea>

      <button type="submit" [disabled]="form.invalid || form.pending || saving()">
        {{ saving() ? 'Enregistrement…' : 'Ajouter commentaire' }}
      </button>
    </form>
  `,
  styles: [`
    .comment-form { display: grid; gap: .5rem; }
    input, textarea { padding: .6rem; border: 1px solid #cbd5e1; border-radius: .4rem; font: inherit; }
    textarea { min-height: 5rem; resize: vertical; }
    button { justify-self: start; margin-top: .5rem; padding: .6rem 1rem; border: 0; border-radius: .4rem; background: #1d4ed8; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
    button:disabled { opacity: .55; cursor: not-allowed; }
  `],
})
export class CommentForm {
  private readonly fb = inject(FormBuilder);
  existingEmails = input<string[]>([]);
  saving = input(false);
  commentAdded = output<NewComment>();

  readonly form = this.fb.nonNullable.group({
    author: ['', Validators.required],
    email: ['', [Validators.required, Validators.email], [emailExistsValidator(() => this.existingEmails())]],
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    effect(() => {
      this.existingEmails();
      this.form.controls.email.updateValueAndValidity({ emitEvent: false });
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.form.pending || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    this.commentAdded.emit(this.form.getRawValue());
  }

  reset(): void {
    this.form.reset({ author: '', email: '', content: '' });
  }
}
