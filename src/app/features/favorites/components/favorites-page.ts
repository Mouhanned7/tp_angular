import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ProjectService } from '../../../core/services/project.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import type { Project } from '../../projects/models/project.model';
import { ProjectCard } from '../../projects/components/project-card/project-card';

@Component({
  selector: 'app-favorites-page',
  standalone: true,
  imports: [ProjectCard],
  template: `
    <section>
      <h2>Projets favoris</h2>
      @if (loading()) {
        <p>Chargement des favoris…</p>
      } @else if (favoriteProjects().length === 0) {
        <p>Aucun projet en favori pour le moment.</p>
      } @else {
        <div class="favorite-projects">
          @for (project of favoriteProjects(); track project.id) {
            <app-project-card [project]="project" />
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .favorite-projects { display: grid; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 1rem; }
  `],
})
export class FavoritesPage implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly favoritesService = inject(FavoritesService);
  private readonly projects = signal<Project[]>([]);
  loading = this.projectService.loading;
  favoriteProjects = computed(() => {
    const favoriteIds = new Set(this.favoritesService.favoriteIds());
    return this.projects().filter((project) => favoriteIds.has(project.id));
  });

  ngOnInit(): void {
    this.projectService.getProjects().subscribe((projects) => {
      this.projects.set(projects);
    });
  }
}
