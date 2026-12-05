import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UsersService } from '../../../../core/services/users.service';
import type { User } from '../../../users/models/user.model';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section>
      <h2>Administration des utilisateurs</h2>
      @if (loading()) {
        <p>Chargement des utilisateurs…</p>
      } @else {
        <table>
          <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Statut</th><th></th></tr></thead>
          <tbody>
            @for (user of users(); track user.id) {
              <tr>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>{{ user.role }}</td>
                <td>{{ user.active ? 'Actif' : 'Inactif' }}</td>
                <td><a [routerLink]="['/users', user.id]">Profil</a></td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>
  `,
  styles: [`table { width: 100%; border-collapse: collapse; } th, td { padding: .65rem; border-bottom: 1px solid #cbd5e1; text-align: left; }`],
})
export class AdminUsers implements OnInit {
  private readonly usersService = inject(UsersService);
  users = signal<User[]>([]);
  loading = this.usersService.loading;

  ngOnInit(): void {
    this.usersService.getUsers().subscribe((users) => this.users.set(users));
  }
}
