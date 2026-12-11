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
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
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

  dismissAlerts(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  onGetMovieList(): void {
    this.subscription.add(
      this.api.getMovieList().subscribe({
        next: (movieList: Movie[]): void => {
          this.movieList.set(movieList);
        },
        error: (e: HttpErrorResponse) => {
          this.errorMessage.set(`Impossibile caricare i film (${e.status}).`);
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
        error: () => {
          this.errorMessage.set('Impossibile caricare le piattaforme streaming.');
        },
      }),
    );
  }

  onSaveMovie(request: MovieSaveRequest): void {
    this.dismissAlerts();
    const isEdit = !!request.id;
    const call$ = request.id
      ? this.api.updateMovie(request.id, request.payload)
      : this.api.createMovie(request.payload);

    this.subscription.add(
      call$.subscribe({
        error: (e: HttpErrorResponse) => {
          if (e.status === 403) {
            this.errorMessage.set('Non hai i permessi per modificare o eliminare questo film.');
          } else {
            this.errorMessage.set('Errore durante il salvataggio del film.');
          }
        },
        complete: () => {
          this.selectedMovie.set(null);
          this.successMessage.set(
            isEdit ? 'Film aggiornato con successo.' : 'Film aggiunto al catalogo.',
          );
          this.onGetMovieList();
        },
      }),
    );
  }

  onDeleteMovie(movieId: number): void {
    this.dismissAlerts();
    this.subscription.add(
      this.api.deleteMovie(movieId).subscribe({
        error: (e: HttpErrorResponse) => {
          if (e.status === 403) {
            this.errorMessage.set('Non hai i permessi per modificare o eliminare questo film.');
          } else {
            this.errorMessage.set('Errore durante la rimozione del film.');
          }
        },
        complete: () => {
          this.successMessage.set('Film eliminato dal catalogo.');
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
