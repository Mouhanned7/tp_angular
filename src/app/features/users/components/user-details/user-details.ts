import { Component, computed, input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { map, of, switchMap } from 'rxjs';
import { UsersService } from '../../../../core/services/users.service';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (loading()) {
      <p role="status">Chargement du profil…</p>
    } @else if (user(); as currentUser) {
      <article class="user-details">
        <h2>{{ currentUser.name }}</h2>
        <dl>
          <dt>Email</dt><dd>{{ currentUser.email }}</dd>
          <dt>Rôle</dt><dd>{{ currentUser.role }}</dd>
          <dt>Statut</dt><dd>{{ currentUser.active ? 'Actif' : 'Inactif' }}</dd>
        </dl>
        <a routerLink="/users">Retour aux utilisateurs</a>
      </article>
    } @else {
      <p role="alert">Utilisateur introuvable. <a routerLink="/users">Retour aux utilisateurs</a></p>
    }
  `,
  styles: [`
    .user-details { max-width: 42rem; padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #fff; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: .75rem 1rem; }
    dt { color: #64748b; } dd { margin: 0; font-weight: 600; }
  `],
})
export class UserDetails {
  private readonly usersService = inject(UsersService);
  id = input.required<string>();
  private readonly userResult = toSignal(
    toObservable(this.id).pipe(
      map((id) => Number(id)),
      switchMap((id) => Number.isInteger(id) && id > 0
        ? this.usersService.getUserById(id)
        : of(undefined)),
      map((user) => ({ user }))
    ),
    { initialValue: null }
  );
  user = computed(() => this.userResult()?.user);
  loading = computed(() => this.userResult() === null);
}
