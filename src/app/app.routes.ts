import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { isIsoDate, todayIso } from './logic/dates';

/** Sends /day/2026-02-30 to /day, and does the same for /history. */
const validDateGuard: CanActivateFn = (route) =>
  isIsoDate(route.paramMap.get('date') ?? '') || inject(Router).createUrlTree([route.url[0].path]);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'FuelFit',
    loadComponent: () => import('./views/home/home').then((m) => m.Home),
  },
  { path: 'day', pathMatch: 'full', redirectTo: () => `/day/${todayIso()}` },
  {
    path: 'day/:date',
    title: 'Food diary | FuelFit',
    canActivate: [validDateGuard],
    loadComponent: () => import('./views/day/day').then((m) => m.Day),
  },
  {
    path: 'workout',
    pathMatch: 'full',
    title: 'Workout | FuelFit',
    loadComponent: () => import('./views/suggest/suggest').then((m) => m.Suggest),
  },
  {
    path: 'workout/:id',
    title: 'Workout | FuelFit',
    loadComponent: () => import('./views/workout/workout').then((m) => m.WorkoutView),
  },
  { path: 'history', pathMatch: 'full', redirectTo: () => `/history/${todayIso()}` },
  {
    path: 'history/:date',
    title: 'History | FuelFit',
    canActivate: [validDateGuard],
    loadComponent: () => import('./views/history/history').then((m) => m.History),
  },
  {
    path: 'settings',
    title: 'Settings | FuelFit',
    loadComponent: () => import('./views/settings/settings').then((m) => m.SettingsView),
  },
  { path: '**', redirectTo: '' },
];
