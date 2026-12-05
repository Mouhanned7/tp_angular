import { Component, computed, inject, input, output, signal } from '@angular/core';
import type { TaskStatus } from '../../models/task.model';
import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  NgStyle,
  PercentPipe,
} from '@angular/common';
import type { Project } from '../../models/project.model';
import { TaskList } from '../task-list/task-list';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';
import {
  StatBadgeGroup,
  StatBadgeItem,
} from '../../../../shared/components/stat-badge-group/stat-badge-group';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { TaskForm } from '../../../tasks/components/task-form/task-form';
import { TaskService } from '../../../../core/services/task.service';
import type { Task } from '../../models/task.model';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [
    TaskList,
    DatePipe,
    CurrencyPipe,
    PercentPipe,
    DecimalPipe,
    NgStyle,
    HighlightDirective,
    StatBadgeGroup,
    TaskForm,
  ],
  templateUrl: './project-card.html',
  styleUrl: './project-card.css',
})
export class ProjectCard {
  readonly favoritesService = inject(FavoritesService);
  private readonly notificationService = inject(NotificationService);
  private readonly taskService = inject(TaskService);
  project = input.required<Project>();
  showTaskForm = signal(false);
  selectedTask = signal<Task | null>(null);
  taskSaving = signal(false);

  onToggleFavorite(): void {
    const p = this.project();
    this.favoritesService.toggle(p.id);
    this.notificationService.show(
      this.favoritesService.isFavorite(p.id)
        ? `« ${p.name} » ajouté aux favoris`
        : `« ${p.name} » retiré des favoris`
    );
  }

  projectSelected = output<Project>();

  taskStatusChange = output<{ projectId: number; taskId: number; newStatus: TaskStatus }>();
  taskDelete = output<{ projectId: number; taskId: number }>();
  projectEdit = output<Project>();
  taskSaved = output<{ projectId: number; task: Task }>();

  selectProject(): void {
    this.projectSelected.emit(this.project());
  }

  onTaskStatusChange(event: { taskId: number; newStatus: TaskStatus }): void {
    this.taskStatusChange.emit({
      projectId: this.project().id,
      taskId: event.taskId,
      newStatus: event.newStatus,
    });
  }

  onTaskDelete(event: { taskId: number }): void {
    this.taskDelete.emit({
      projectId: this.project().id,
      taskId: event.taskId,
    });
  }

  openTaskCreate(): void {
    this.selectedTask.set(null);
    this.showTaskForm.set(true);
  }

  openTaskEdit(task: Task): void {
    this.selectedTask.set({ ...task });
    this.showTaskForm.set(true);
  }

  openProjectEdit(): void {
    this.projectEdit.emit({ ...this.project(), tasks: [...this.project().tasks] });
  }

  onTaskSaved(task: Task): void {
    this.taskSaving.set(true);
    const operation = task.id
      ? this.taskService.updateTask(task.id, task)
      : this.taskService.addTask(this.project().id, { ...task, id: 0 });
    operation.subscribe({
      next: (saved) => {
        this.taskSaved.emit({ projectId: this.project().id, task: saved });
        this.notificationService.show(task.id ? 'Tâche modifiée' : 'Tâche ajoutée');
        this.showTaskForm.set(false);
        this.selectedTask.set(null);
        this.taskSaving.set(false);
      },
      error: () => this.taskSaving.set(false),
    });
  }

  // Calcul réactif du nombre de tâches terminées
  completedTasksCount = computed(() => {
    return this.project().tasks.filter(t => t.status === 'Terminé').length;
  });

  // Calcul réactif du taux d'avancement
  completionRate = computed(() => {
    const total = this.project().tasks.length;
    return total > 0 ? this.completedTasksCount() / total : 0;
  });

  get averageCostPerTask(): number {
    const tasks = this.project().tasks;
    if (!tasks || tasks.length === 0) {
      return 0;
    }
    return this.project().budget / tasks.length;
  }

  get tasksByPriority(): Record<string, number> {
    const counts: Record<string, number> = {
      Basse: 0,
      Haute: 0,
      Moyenne: 0,
    };
    for (const task of this.project().tasks) {
      if (counts[task.priority] !== undefined) {
        counts[task.priority]++;
      } else {
        counts[task.priority] = 1;
      }
    }
    return counts;
  }

  priorityBadges = computed<StatBadgeItem[]>(() => {
    const counts = this.tasksByPriority;
    return [
      { label: 'Basse', count: counts['Basse'] ?? 0, color: 'blue' },
      { label: 'Haute', count: counts['Haute'] ?? 0, color: 'red' },
      { label: 'Moyenne', count: counts['Moyenne'] ?? 0, color: 'amber' },
    ];
  });

  get barColor(): string {
    const rate = this.completionRate();
    if (rate < 0.34) {
      return '#ef4444';
    }
    if (rate <= 0.66) {
      return '#f59e0b';
    }
    return '#10b981';
  }
}
