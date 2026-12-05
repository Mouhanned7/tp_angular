import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectForm } from '../project-form/project-form';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [ProjectForm],
  template: `
    <section class="route-form">
      <app-project-form [saving]="saving()" (saved)="onSave($event)" (cancelled)="onCancel()" />
      @if (error()) { <p role="alert">{{ error() }}</p> }
    </section>
  `,
})
export class ProjectCreate {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  saving = signal(false);
  error = signal<string | null>(null);

  onSave(project: Project): void {
    this.saving.set(true);
    this.error.set(null);
    this.projectService.addProject(project).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.notificationService.show('Projet ajouté');
        void this.router.navigate(['/projects', created.id]);
      },
      error: () => {
        this.saving.set(false);
        this.error.set(this.projectService.error());
      },
    });
  }

  onCancel(): void {
    void this.router.navigate(['/projects']);
  }
}
