import { Component, effect, inject, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { UsersService } from '../../../../core/services/users.service';
import type { User } from '../../../users/models/user.model';
import type { Task, TaskPriority, TaskStatus } from '../../../projects/models/task.model';

export const notOnlySpaces: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && control.value.trim().length === 0
    ? { onlySpaces: true }
    : null;

export const futureOrTodayDate: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const due = new Date(`${control.value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today ? { pastDate: true } : null;
};

export const completedTaskDueDate: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const status = control.get('status')?.value;
  const dueDate = control.get('dueDate')?.value;
  return status === 'Terminé' && !dueDate ? { completedTaskWithoutDueDate: true } : null;
};

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskForm {
  private readonly fb = inject(FormBuilder);
  private readonly usersService = inject(UsersService);

  task = input<Task | null>(null);
  saving = input<boolean>(false);
  saved = output<Task>();
  cancelled = output<void>();
  users = signal<User[]>([]);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), notOnlySpaces]],
    description: ['', [Validators.maxLength(200)]],
    priority: ['', Validators.required],
    status: ['', Validators.required],
    dueDate: ['', [Validators.required, futureOrTodayDate]],
    assigneeId: null as number | null,
  }, { validators: completedTaskDueDate });

  constructor() {
    this.usersService.getUsers().subscribe((users) => this.users.set(users));
    effect(() => {
      const task = this.task();
      if (task) {
        this.form.patchValue({
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate ?? '',
          assigneeId: task.assigneeId ?? null,
        });
      } else {
        this.form.reset({
          title: '', description: '', priority: '' as TaskPriority | '',
          status: '' as TaskStatus | '', dueDate: '', assigneeId: null,
        });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const current = this.task();
    this.saved.emit({
      id: current?.id ?? 0,
      title: value.title,
      description: value.description,
      priority: value.priority as TaskPriority,
      status: value.status as TaskStatus,
      dueDate: value.dueDate,
      assigneeId: value.assigneeId ?? undefined,
    });
    this.reset();
  }

  onCancel(): void {
    this.form.reset();
    this.cancelled.emit();
  }

  reset(): void {
    this.form.reset({
      title: '', description: '', priority: '' as TaskPriority | '',
      status: '' as TaskStatus | '', dueDate: '', assigneeId: null,
    });
  }

  controlInvalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }
}
