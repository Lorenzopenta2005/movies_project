import { Routes } from '@angular/router';
import { Login } from './components/auth/login/login';
import { MovieList } from './components/movie-list/movie-list';

export const routes: Routes = [
  { path: '', component: MovieList },
  { path: 'login', component: Login },
];
