import { Component, inject, input, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import type { Project } from '../../models/project.model';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectForm } from '../project-form/project-form';
import type { CanLeaveForm } from '../../../../core/guards/unsaved-changes.guard';

@Component({
  selector: 'app-project-edit',
  standalone: true,
  imports: [ProjectForm],
  template: `
    <section class="route-form">
      <app-project-form
        #projectForm
        [project]="project()"
        [saving]="saving()"
        (saved)="onSave($event)"
        (cancelled)="onCancel()"
      />
      @if (error()) { <p role="alert">{{ error() }}</p> }
    </section>
  `,
})
export class ProjectEdit implements CanLeaveForm {
  private readonly projectService = inject(ProjectService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  project = input.required<Project>();
  saving = signal(false);
  error = signal<string | null>(null);
  @ViewChild('projectForm') private projectForm?: ProjectForm;

  canDeactivate(): boolean {
    return !this.projectForm?.hasUnsavedChanges()
      || window.confirm('Les modifications ne sont pas enregistrées. Quitter cette page ?');
  }

  onSave(project: Project): void {
    this.saving.set(true);
    this.error.set(null);
    this.projectService.updateProject(project.id, project).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.notificationService.show('Projet modifié');
        void this.router.navigate(['/projects', updated.id]);
      },
      error: () => {
        this.saving.set(false);
        this.error.set(this.projectService.error());
      },
    });
  }

  onCancel(): void {
    void this.router.navigate(['/projects', this.project().id]);
  }
}
