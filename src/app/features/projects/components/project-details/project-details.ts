import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal, ViewChild } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import type { Project, ProjectComment } from '../../models/project.model';
import type { TaskStatus } from '../../models/task.model';
import { ProjectService } from '../../../../core/services/project.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { ProjectCard } from '../project-card/project-card';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [DatePipe, ProjectCard, RouterOutlet, RouterLink, CommentForm],
  template: `
    @if (currentProject(); as project) {
      <section class="project-details-page">
        <app-project-card
          [project]="project"
          (taskStatusChange)="onTaskStatusChange($event)"
          (taskDelete)="onTaskDelete($event)"
        />
        <section class="comments-panel">
          <h2>Commentaires</h2>
          @for (comment of comments(); track comment.id) {
            <article class="comment-item">
              <strong>{{ comment.author }}</strong>
              <small>{{ comment.email }} · {{ comment.createdAt | date:'short' }}</small>
              <p>{{ comment.content }}</p>
            </article>
          } @empty {
            <p>Aucun commentaire pour ce projet.</p>
          }
          <app-comment-form
            [existingEmails]="existingCommentEmails()"
            [saving]="commentSaving()"
            (commentAdded)="onCommentAdded($event)"
          />
          @if (commentError()) { <p role="alert">{{ commentError() }}</p> }
        </section>
        <router-outlet />
        <a routerLink="/projects">Retour aux projets</a>
      </section>
    }
  `,
  styles: [`
    .project-details-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
    .comments-panel, .comment-item { padding: 1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #fff; }
    .comment-item { margin-block: 0.75rem; }
    .comment-item small { display: block; color: #64748b; }
    .comment-item p { margin-bottom: 0; }
  `],
})
export class ProjectDetails {
  private readonly projectService = inject(ProjectService);
  private readonly notificationService = inject(NotificationService);
  project = input.required<Project>();
  currentProject = signal<Project | null>(null);
  comments = signal<ProjectComment[]>([]);
  existingCommentEmails = computed(() => this.comments().map((comment) => comment.email));
  commentSaving = signal(false);
  commentError = signal<string | null>(null);
  @ViewChild(CommentForm) private commentForm?: CommentForm;

  constructor() {
    effect(() => {
      const project = this.project();
      this.currentProject.set(project);
      this.comments.set(project.comments ?? []);
    });
  }

  onTaskStatusChange(event: { projectId: number | string; taskId: number; newStatus: TaskStatus }): void {
    const project = this.currentProject();
    if (!project) return;
    const tasks = project.tasks.map((task) =>
      task.id === event.taskId ? { ...task, status: event.newStatus } : task
    );
    this.projectService.updateProjectTasks(project.id, tasks).subscribe((updated) => {
      if (!updated) {
        this.notificationService.show('Impossible de mettre à jour le statut.');
        return;
      }
      this.currentProject.update((current) => current ? { ...current, tasks } : current);
    });
  }

  onTaskDelete(event: { projectId: number | string; taskId: number }): void {
    const project = this.currentProject();
    if (!project) return;
    const tasks = project.tasks.filter((task) => task.id !== event.taskId);
    this.projectService.updateProjectTasks(project.id, tasks).subscribe((updated) => {
      if (!updated) {
        this.notificationService.show('Impossible de supprimer la tâche.');
        return;
      }
      this.currentProject.update((current) => current ? { ...current, tasks } : current);
    });
  }

  onCommentAdded(comment: Omit<ProjectComment, 'id' | 'createdAt'>): void {
    const project = this.currentProject();
    if (!project) return;
    const next = [
      ...this.comments(),
      { ...comment, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
    ];
    this.commentSaving.set(true);
    this.commentError.set(null);
    this.projectService.updateProjectComments(project.id, next).subscribe({
      next: () => {
        this.comments.set(next);
        this.commentSaving.set(false);
        this.commentForm?.reset();
        this.notificationService.show('Commentaire ajouté');
      },
      error: () => {
        this.commentSaving.set(false);
        this.commentError.set(this.projectService.error());
      },
    });
  }
}
