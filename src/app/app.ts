import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { UserList } from './features/users/components/user-list/user-list';
import { AppView, ViewToggle } from './shared/components/view-toggle/view-toggle';
import { FavoritesService } from './core/services/favorites.service';
import { ThemeService } from './core/services/theme.service';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, ProjectList, UserList, ViewToggle],
  templateUrl: './app.html',
})
export class App {
  readonly favoritesService = inject(FavoritesService);
  readonly themeService = inject(ThemeService);
  readonly notificationService = inject(NotificationService);
  view = signal<AppView>('tasks');
  searchTerm = signal('');

  onViewChange(newView: AppView): void {
    this.view.set(newView);
  }

  onToggleTheme(): void {
    this.themeService.toggle();
    this.notificationService.show(
      this.themeService.isDark() ? 'Thème sombre activé' : 'Thème clair activé'
    );
  }
}
