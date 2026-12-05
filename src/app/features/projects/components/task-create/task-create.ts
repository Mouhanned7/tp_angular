import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { Project } from '../../models/project.model';
import type { Task } from '../../models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { TaskForm } from '../../../tasks/components/task-form/task-form';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [TaskForm],
  template: `
    <section class="route-form">
      <app-task-form [saving]="saving()" (saved)="onSave($event)" (cancelled)="onCancel()" />
      @if (error()) { <p role="alert">{{ error() }}</p> }
    </section>
  `,
})
export class TaskCreate {
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  project = input.required<Project>();
  saving = signal(false);
  error = signal<string | null>(null);

  onSave(task: Task): void {
    this.saving.set(true);
    this.error.set(null);
    this.taskService.addTask(this.project().id, task).subscribe({
      next: () => {
        this.saving.set(false);
        this.notificationService.show('Tâche ajoutée');
        void this.router.navigate(['/projects', this.project().id]);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Impossible d’ajouter la tâche.');
      },
    });
  }

  onCancel(): void {
    void this.router.navigate(['/projects', this.project().id]);
  }
}
