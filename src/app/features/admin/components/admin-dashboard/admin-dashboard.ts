import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section>
      <h2>Tableau de bord d’administration</h2>
      <nav aria-label="Administration">
        <a routerLink="/admin/projects">Administrer les projets</a>
        <a routerLink="/admin/users">Administrer les utilisateurs</a>
      </nav>
    </section>
  `,
  styles: [`nav { display: flex; gap: 1rem; }`],
})
export class AdminDashboard {}
