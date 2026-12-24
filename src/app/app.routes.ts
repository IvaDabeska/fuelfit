import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { isIsoDate, todayIso } from './logic/dates';

const validDateGuard: CanActivateFn = (route) =>
  isIsoDate(route.paramMap.get('date') ?? '') || inject(Router).createUrlTree(['/day']);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'day' },
  { path: 'day', pathMatch: 'full', redirectTo: () => `/day/${todayIso()}` },
  {
    path: 'day/:date',
    title: 'Food diary | FuelFit',
    canActivate: [validDateGuard],
    loadComponent: () => import('./views/day/day').then((m) => m.Day),
  },
  {
    path: 'settings',
    title: 'Settings | FuelFit',
    loadComponent: () => import('./views/settings/settings').then((m) => m.SettingsView),
  },
  { path: '**', redirectTo: 'day' },
];
