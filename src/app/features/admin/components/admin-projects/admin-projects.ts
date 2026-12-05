import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';
import type { Project } from '../../../projects/models/project.model';

@Component({
  selector: 'app-admin-projects',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section>
      <h2>Administration des projets</h2>
      @if (loading()) {
        <p>Chargement des projets…</p>
      } @else {
        <table>
          <thead><tr><th>Projet</th><th>Statut</th><th>Budget</th><th>Tâches</th><th></th></tr></thead>
          <tbody>
            @for (project of projects(); track project.id) {
              <tr>
                <td>{{ project.name }}</td>
                <td>{{ project.status }}</td>
                <td>{{ project.budget }} TND</td>
                <td>{{ project.tasks.length }}</td>
                <td><a [routerLink]="['/projects', project.id]">Détails</a></td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
  styles: [`table { width: 100%; border-collapse: collapse; } th, td { padding: .65rem; border-bottom: 1px solid #cbd5e1; text-align: left; }`],
})
export class AdminProjects implements OnInit {
  private readonly projectService = inject(ProjectService);
  projects = signal<Project[]>([]);
  loading = this.projectService.loading;

  ngOnInit(): void {
    this.projectService.getProjects().subscribe((projects) => this.projects.set(projects));
  }
}
