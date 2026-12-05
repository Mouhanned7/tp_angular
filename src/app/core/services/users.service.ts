import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of } from 'rxjs';

import type { User } from '../../features/users/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/users';

  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  getUsers(): Observable<User[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<User[]>(this.apiUrl).pipe(
      map((users) => users.map((u) => ({ ...u, id: Number(u.id) }))),
      catchError((err) => {
        console.error('Erreur chargement utilisateurs :', err);
        this.error.set('Impossible de charger les utilisateurs depuis le serveur API.');
        return of([]);
      }),
      finalize(() => this.loading.set(false))
    );
  }

  getUserById(id: number): Observable<User | undefined> {
    this.error.set(null);

    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      map((u) => ({ ...u, id: Number(u.id) })),
      catchError((err) => {
        console.error(`Erreur chargement utilisateur ${id} :`, err);
        this.error.set(`Impossible de charger l'utilisateur #${id}.`);
        return of(undefined);
      })
    );
  }
}
