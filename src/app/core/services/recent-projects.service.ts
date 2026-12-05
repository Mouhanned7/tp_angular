import { Injectable, signal } from '@angular/core';
import type { Project } from '../../features/projects/models/project.model';

@Injectable({
  providedIn: 'root',
})
export class RecentProjectsService {
  readonly recentProjects = signal<Project[]>([]);

  add(project: Project): void {
    this.recentProjects.update((list) =>
      [project, ...list.filter((p) => p.id !== project.id)].slice(0, 5)
    );
  }
}
