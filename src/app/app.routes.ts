import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';

export const routes: Routes = [
    {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./features/listings/listing-list/listing-list').then(m => m.ListingListComponent)
  },
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login').then(m => m.AuthLoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register').then(m => m.AuthRegisterComponent)
      }
    ]
  },
  {
    path: 'listings',
    children: [
      {
        path: '',
        loadComponent: () => import('./features/listings/listing-list/listing-list').then(m => m.ListingListComponent)
      },
      {
        path: 'create',
        loadComponent: () => import('./features/listings/listing-create/listing-create').then(m => m.ListingCreateComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'preview',
        loadComponent: () => import('./features/listings/listing-preview/listing-preview').then(m => m.ListingPreview),
        canActivate: [AuthGuard]
      },
      {
        path: 'search',
        loadComponent: () => import('./features/listings/listing-search/listing-search').then(m => m.ListingSearchComponent)
      },
      {
        path: ':id',
        loadComponent: () => import('./features/listings/listing-detail/listing-detail').then(m => m.ListingDetailComponent)
      }
    ]
  },
  
  // {
  //   path: '**',
  //   redirectTo: '/home'
  // }
];
