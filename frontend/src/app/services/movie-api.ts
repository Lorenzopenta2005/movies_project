import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Movie, MoviePayload } from '../models/movie';
import { StreamingChannel } from '../models/streaming-channel';

@Service()
export class MovieApi {
  readonly API_URL = 'http://localhost:8000/api/v1';
  private http: HttpClient = inject(HttpClient);

  getMovieList(): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.API_URL}/movies/`);
  }

  getChannelList(): Observable<StreamingChannel[]> {
    return this.http.get<StreamingChannel[]>(`${this.API_URL}/streaming-channels/`);
  }

  createMovie(movie: MoviePayload): Observable<Movie> {
    return this.http.post<Movie>(`${this.API_URL}/movies/`, movie);
  }

  updateMovie(movieId: number, movie: MoviePayload): Observable<Movie> {
    return this.http.put<Movie>(`${this.API_URL}/movies/${movieId}/`, movie);
  }

  deleteMovie(movieId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/movies/${movieId}/`);
  }
}
