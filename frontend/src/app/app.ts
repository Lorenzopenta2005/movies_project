import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MovieList } from './components/movie-list/movie-list';

@Component({
  imports: [RouterOutlet, MovieList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
