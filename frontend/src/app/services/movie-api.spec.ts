import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Movie, MoviePayload } from '../models/movie';
import { StreamingChannel } from '../models/streaming-channel';
import { MovieApi } from './movie-api';

describe('MovieApi', () => {
  let service: MovieApi;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MovieApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch movie list', () => {
    const mockMovies: Movie[] = [
      {
        id: 1,
        title: 'Nuovo Cinema Paradiso',
        subtitle: 'Versione restaurata',
        director: 'Giuseppe Tornatore',
        description: 'Un classico del cinema italiano.',
        streaming_channel: 1,
      },
    ];

    service.getMovieList().subscribe((movies) => {
      expect(movies).toEqual(mockMovies);
    });

    const req = httpMock.expectOne(`${service.API_URL}/movies/`);
    expect(req.request.method).toBe('GET');
    req.flush(mockMovies);
  });

  it('should fetch streaming channels', () => {
    const mockChannels: StreamingChannel[] = [{ id: 1, name: 'RaiPlay' }];

    service.getChannelList().subscribe((channels) => {
      expect(channels).toEqual(mockChannels);
    });

    const req = httpMock.expectOne(`${service.API_URL}/streaming-channels/`);
    expect(req.request.method).toBe('GET');
    req.flush(mockChannels);
  });

  it('should create, update and delete a movie', () => {
    const payload: MoviePayload = {
      title: 'Test Film',
      subtitle: null,
      director: 'Regista Prova',
      description: 'Descrizione di prova.',
      streaming_channel: 1,
    };

    service.createMovie(payload).subscribe((movie) => {
      expect(movie.id).toBe(2);
    });
    const postReq = httpMock.expectOne(`${service.API_URL}/movies/`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ id: 2, ...payload });

    service.updateMovie(2, payload).subscribe((movie) => {
      expect(movie.title).toBe('Test Film');
    });
    const putReq = httpMock.expectOne(`${service.API_URL}/movies/2/`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush({ id: 2, ...payload });

    service.deleteMovie(2).subscribe();
    const deleteReq = httpMock.expectOne(`${service.API_URL}/movies/2/`);
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);
  });
});
