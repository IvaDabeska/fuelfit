import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StorageService } from './services/storage.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#main" (click)="skipToMain($event, main)">Skip to content</a>
    <header>
      <a class="brand" routerLink="/">FuelFit<span class="visually-hidden"> home</span></a>
      <nav aria-label="Main">
        <a routerLink="/day" routerLinkActive="active" ariaCurrentWhenActive="page">Diary</a>
        <a routerLink="/workout" routerLinkActive="active" ariaCurrentWhenActive="page">Workout</a>
        <a routerLink="/history" routerLinkActive="active" ariaCurrentWhenActive="page">History</a>
        <a routerLink="/settings" routerLinkActive="active" ariaCurrentWhenActive="page"
          >Settings</a
        >
      </nav>
    </header>
    <main #main id="main" tabindex="-1">
      @if (storage.problem(); as problem) {
        <p class="notice" role="alert">{{ problem }}</p>
      }
      <router-outlet />
    </main>
    <footer>
      Food data from
      <a href="https://world.openfoodfacts.org">Open Food Facts</a>, available under the
      <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</a>. Exercises
      from <a href="https://wger.de">wger</a>, credited with each exercise. FuelFit does not give
      medical or nutrition advice.
    </footer>
  `,
  styleUrl: './app.css',
})
export class App {
  protected readonly storage = inject(StorageService);

  // A plain #main link would resolve against <base href="/"> and leave the current route.
  protected skipToMain(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
