import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, finalize, map, of, switchMap } from 'rxjs';

import type { Project } from '../../features/projects/models/project.model';
import type { Task, TaskStatus } from '../../features/projects/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/projects';

  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  getProjects(): Observable<Project[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Project[]>(this.apiUrl).pipe(
      map((projects) => projects.map((p) => ({ ...p, id: Number(p.id) }))),
      catchError((err) => {
        console.error('Erreur chargement projets :', err);
        this.error.set('Impossible de charger les projets depuis le serveur API.');
        return of([]);
      }),
      finalize(() => this.loading.set(false))
    );
  }

  getProjectById(id: number): Observable<Project | undefined> {
    this.error.set(null);

    return this.http.get<Project>(`${this.apiUrl}/${id}`).pipe(
      map((p) => ({ ...p, id: Number(p.id) })),
      catchError((err) => {
        console.error(`Erreur chargement projet ${id} :`, err);
        this.error.set(`Impossible de charger le projet #${id}.`);
        return of(undefined);
      })
    );
  }

  updateProjectTasks(projectId: number, tasks: Task[]): Observable<Project | undefined> {
    this.error.set(null);

    return this.http.patch<Project>(`${this.apiUrl}/${projectId}`, { tasks }).pipe(
      catchError((err) => {
        console.error(`Erreur mise à jour tâches projet ${projectId} :`, err);
        this.error.set('Impossible de mettre à jour les tâches sur le serveur.');
        return of(undefined);
      })
    );
  }

  updateTaskStatus(taskId: number, newStatus: TaskStatus): Observable<Project> {
    return this.http.get<Project[]>(this.apiUrl).pipe(
      map((projects) => projects.find((p) => p.tasks.some((t) => t.id === taskId))),
      switchMap((project) => {
        if (!project) return EMPTY;
        const updatedTasks = project.tasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus } : t
        );
        return this.http.patch<Project>(`${this.apiUrl}/${project.id}`, {
          tasks: updatedTasks,
        });
      }),
      catchError((err) => {
        console.error(`Erreur mise à jour statut tâche ${taskId} :`, err);
        this.error.set('Impossible de mettre à jour le statut de la tâche.');
        return EMPTY;
      })
    );
  }

  deleteTask(taskId: number): Observable<Project> {
    return this.http.get<Project[]>(this.apiUrl).pipe(
      map((projects) => projects.find((p) => p.tasks.some((t) => t.id === taskId))),
      switchMap((project) => {
        if (!project) return EMPTY;
        const updatedTasks = project.tasks.filter((t) => t.id !== taskId);
        return this.http.patch<Project>(`${this.apiUrl}/${project.id}`, {
          tasks: updatedTasks,
        });
      }),
      catchError((err) => {
        console.error(`Erreur suppression tâche ${taskId} :`, err);
        this.error.set('Impossible de supprimer la tâche.');
        return EMPTY;
      })
    );
  }
}
