import { Routes } from '@angular/router';
import { Login } from './components/auth/login/login';
import { MovieList } from './components/movie-list/movie-list';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', component: MovieList, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: '**', redirectTo: '' },
];
