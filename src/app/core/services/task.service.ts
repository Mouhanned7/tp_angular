import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, switchMap, throwError } from 'rxjs';

import type { Project } from '../../features/projects/models/project.model';
import type { Task } from '../../features/projects/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly projectsUrl = 'http://localhost:3000/projects';

  addTask(projectId: number | string, task: Task): Observable<Task> {
    return this.http.get<Project>(`${this.projectsUrl}/${projectId}`).pipe(
      map((project) => {
        const nextId = project.tasks.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
        const created = { ...task, id: task.id || nextId };
        return { project, task: created };
      }),
      switchMap(({ project, task: created }) =>
        this.http.patch<Project>(`${this.projectsUrl}/${projectId}`, {
          tasks: [...project.tasks, created],
        }).pipe(map(() => created))
      ),
      catchError((error) => {
        console.error('Erreur ajout tâche :', error);
        return throwError(() => error);
      })
    );
  }

  updateTask(id: number, task: Task): Observable<Task> {
    return this.http.get<Project[]>(this.projectsUrl).pipe(
      map((projects) => ({
        project: projects.find((project) => project.tasks.some((item) => item.id === id)),
        projects,
      })),
      switchMap(({ project }) => {
        if (!project) return throwError(() => new Error('Tâche introuvable'));
        const tasks = project.tasks.map((item) => item.id === id ? { ...task, id } : item);
        return this.http.patch<Project>(`${this.projectsUrl}/${project.id}`, { tasks })
          .pipe(map(() => ({ ...task, id })));
      }),
      catchError((error) => {
        console.error('Erreur modification tâche :', error);
        return throwError(() => error);
      })
    );
  }
}
