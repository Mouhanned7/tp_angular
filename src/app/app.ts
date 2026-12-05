import {
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  ActivatedRoute,
} from '@angular/router';
import { FavoritesService } from './core/services/favorites.service';
import { ThemeService } from './core/services/theme.service';
import { NotificationService } from './core/services/notification.service';
import { AuthService } from './core/services/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly favoritesService = inject(FavoritesService);
  readonly themeService = inject(ThemeService);
  readonly notificationService = inject(NotificationService);
  readonly authService = inject(AuthService);
  searchTerm = signal('');
  isNavigating = signal(false);
  get searchPlaceholder(): string {
    return this.router.url.startsWith('/users')
      ? 'Rechercher un membre de l’équipe...'
      : 'Rechercher un projet...';
  }

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => this.searchTerm.set(params.get('q') ?? ''));

    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        if (event instanceof NavigationStart) {
          this.isNavigating.set(true);
        } else if (event instanceof NavigationEnd) {
          this.isNavigating.set(false);
          console.info(`Navigation terminée : ${event.urlAfterRedirects}`);
        } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
          this.isNavigating.set(false);
        }
      });
  }

  onSearchChange(value: string): void {
    const urlTree = this.router.parseUrl(this.router.url);
    urlTree.queryParams['q'] = value.trim() ? value : null;
    void this.router.navigateByUrl(urlTree, { replaceUrl: true });
  }

  onToggleTheme(): void {
    this.themeService.toggle();
    this.notificationService.show(
      this.themeService.isDark() ? 'Thème sombre activé' : 'Thème clair activé'
    );
  }

  onToggleAdmin(): void {
    this.authService.toggleAdmin();
    this.notificationService.show(
      this.authService.isAdmin() ? 'Mode administrateur activé' : 'Mode administrateur désactivé'
    );
  }
}
