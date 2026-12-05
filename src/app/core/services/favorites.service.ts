import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  // Liste des IDs des projets favoris
  private readonly favoriteIds = signal<number[]>([]);

  // Compteur calculé automatiquement dès que favoriteIds change
  readonly count = computed(() => this.favoriteIds().length);

  // Vérifie si un projet est dans les favoris
  isFavorite(projectId: number): boolean {
    return this.favoriteIds().includes(projectId);
  }

  // Ajoute ou retire un projet des favoris de manière immuable
  toggle(projectId: number): void {
    this.favoriteIds.update((ids) =>
      ids.includes(projectId)
        ? ids.filter((id) => id !== projectId)
        : [...ids, projectId]
    );
  }
}