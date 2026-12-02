import { Component, InputSignal, input } from '@angular/core';
import { Movie } from '../../models/movie';

@Component({
  imports: [],
  selector: 'app-movie-item',
  styleUrl: './movie-item.css',
  templateUrl: './movie-item.html',
})
export class MovieItem {
  movie: InputSignal<Movie> = input.required();
}
