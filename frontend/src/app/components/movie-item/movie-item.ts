import { Component, EventEmitter, InputSignal, Output, input } from '@angular/core';
import { Movie } from '../../models/movie';

@Component({
  imports: [],
  selector: 'app-movie-item',
  styleUrl: './movie-item.css',
  templateUrl: './movie-item.html',
})
export class MovieItem {
  movie: InputSignal<Movie> = input.required();
  channelName: InputSignal<string | null> = input<string | null>(null);
  @Output() editMovieEvent: EventEmitter<Movie> = new EventEmitter();
  @Output() deleteMovieEvent: EventEmitter<Movie> = new EventEmitter();

  editMovie(): void {
    this.editMovieEvent.emit(this.movie());
  }

  deleteMovie(): void {
    this.deleteMovieEvent.emit(this.movie());
  }
}
