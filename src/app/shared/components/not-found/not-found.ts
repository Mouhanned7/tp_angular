import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <p class="code">404</p>
      <h2>Page introuvable</h2>
      <p>L’adresse demandée ne correspond à aucune page de TaskFlow.</p>
      <a routerLink="/projects">Retour aux projets</a>
    </section>
  `,
  styles: [`
    .not-found { margin: 4rem auto; max-width: 36rem; text-align: center; }
    .code { margin: 0; color: #4f46e5; font-size: 4rem; font-weight: 800; }
    a { display: inline-block; margin-top: 1rem; }
  `],
})
export class NotFound {}
