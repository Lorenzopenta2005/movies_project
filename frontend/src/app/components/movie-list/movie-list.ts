import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { Movie } from '../../models/movie';
import { StreamingChannel } from '../../models/streaming-channel';
import { MovieApi } from '../../services/movie-api';
import { MovieItem } from '../movie-item/movie-item';
import { MovieModal, MovieSaveRequest } from '../movie-modal/movie-modal';

@Component({
  imports: [MovieItem, MovieModal],
  selector: 'app-movie-list',
  styleUrl: './movie-list.css',
  templateUrl: './movie-list.html',
})
export class MovieList implements OnInit, OnDestroy {
  movieList = signal<Movie[]>([]);
  channelList = signal<StreamingChannel[]>([]);
  selectedMovie = signal<Movie | null>(null);
  private subscription: Subscription = new Subscription();

  constructor(private api: MovieApi) {}

  ngOnInit(): void {
    this.onGetMovieList();
    this.onGetChannelList();
  }

  openCreateModal(): void {
    this.selectedMovie.set(null);
  }

  openEditModal(movie: Movie): void {
    this.selectedMovie.set(movie);
  }

  onGetMovieList(): void {
    this.subscription.add(
      this.api.getMovieList().subscribe({
        next: (movieList: Movie[]): void => {
          this.movieList.set(movieList);
        },
        error: (e: HttpErrorResponse) => {
          console.error(`Errore di connessione API: ${e.status} - ${e.message}`);
        },
      }),
    );
  }

  onGetChannelList(): void {
    this.subscription.add(
      this.api.getChannelList().subscribe({
        next: (channels: StreamingChannel[]): void => {
          this.channelList.set(channels);
        },
        error: (e: HttpErrorResponse) => {
          console.error(`Errore caricamento canali: ${e.status} - ${e.message}`);
        },
      }),
    );
  }

  onSaveMovie(request: MovieSaveRequest): void {
    const call$ = request.id
      ? this.api.updateMovie(request.id, request.payload)
      : this.api.createMovie(request.payload);

    this.subscription.add(
      call$.subscribe({
        error: (e: HttpErrorResponse) => {
          console.error(`Errore salvataggio film: ${e.status} - ${e.message}`);
        },
        complete: () => {
          this.selectedMovie.set(null);
          this.onGetMovieList();
        },
      }),
    );
  }

  onDeleteMovie(movieId: number): void {
    this.subscription.add(
      this.api.deleteMovie(movieId).subscribe({
        error: (e: HttpErrorResponse) => {
          console.error(`Errore eliminazione film: ${e.status} - ${e.message}`);
        },
        complete: () => {
          this.onGetMovieList();
        },
      }),
    );
  }

  getChannelName(channelId?: number | null): string | null {
    if (!channelId) {
      return null;
    }
    const found = this.channelList().find((channel) => channel.id === channelId);
    return found ? found.name : null;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
