import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { Project } from '../../models/project.model';
import type { Task } from '../../models/task.model';
import { TaskService } from '../../../../core/services/task.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { TaskForm } from '../../../tasks/components/task-form/task-form';

@Component({
  selector: 'app-task-edit',
  standalone: true,
  imports: [TaskForm],
  template: `
    @if (task(); as currentTask) {
      <section class="route-form">
        <app-task-form
          [task]="currentTask"
          [saving]="saving()"
          (saved)="onSave($event)"
          (cancelled)="onCancel()"
        />
        @if (error()) { <p role="alert">{{ error() }}</p> }
      </section>
    } @else {
      <p role="alert">Cette tâche est introuvable.</p>
    }
  `,
})
export class TaskEdit {
  private readonly taskService = inject(TaskService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  project = input.required<Project>();
  taskId = input.required<string>();
  saving = signal(false);
  error = signal<string | null>(null);
  task = computed(() => this.project().tasks.find((item) => item.id === Number(this.taskId())) ?? null);

  onSave(task: Task): void {
    this.saving.set(true);
    this.error.set(null);
    this.taskService.updateTask(task.id, task).subscribe({
      next: () => {
        this.saving.set(false);
        this.notificationService.show('Tâche modifiée');
        void this.router.navigate(['/projects', this.project().id]);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Impossible de modifier la tâche.');
      },
    });
  }

  onCancel(): void {
    void this.router.navigate(['/projects', this.project().id]);
  }
}
