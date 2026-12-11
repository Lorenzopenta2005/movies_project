import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovieList } from './movie-list';

describe('MovieList', () => {
  let component: MovieList;
  let fixture: ComponentFixture<MovieList>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieList],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieList);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load and render movies with channel badge', () => {
    fixture.detectChanges();

    const moviesReq = httpMock.expectOne('http://localhost:8000/api/v1/movies/');
    moviesReq.flush([
      {
        id: 1,
        title: 'Nuovo Cinema Paradiso',
        subtitle: 'Versione restaurata',
        director: 'Giuseppe Tornatore',
        description: 'Un classico del cinema italiano.',
        streaming_channel: 1,
      },
    ]);

    const channelsReq = httpMock.expectOne('http://localhost:8000/api/v1/streaming-channels/');
    channelsReq.flush([{ id: 1, name: 'RaiPlay' }]);

    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Nuovo Cinema Paradiso');
    expect(compiled.textContent).toContain('RaiPlay');
    expect(component.movieList().length).toBe(1);
  });
});
