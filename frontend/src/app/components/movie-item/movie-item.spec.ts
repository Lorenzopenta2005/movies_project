import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Movie } from '../../models/movie';
import { MovieItem } from './movie-item';

describe('MovieItem', () => {
  let component: MovieItem;
  let fixture: ComponentFixture<MovieItem>;

  const sampleMovie: Movie = {
    id: 1,
    title: 'La grande bellezza',
    subtitle: 'Edizione speciale',
    director: 'Paolo Sorrentino',
    description: 'Un ritratto di Roma.',
    streaming_channel: 2,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieItem],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieItem);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('movie', sampleMovie);
    fixture.componentRef.setInput('channelName', 'MUBI');
    fixture.detectChanges();
  });

  it('should render movie details and emit events', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('La grande bellezza');
    expect(compiled.textContent).toContain('Paolo Sorrentino');
    expect(compiled.textContent).toContain('MUBI');

    let edited: Movie | undefined;
    let deleted: Movie | undefined;
    component.editMovieEvent.subscribe((m) => (edited = m));
    component.deleteMovieEvent.subscribe((m) => (deleted = m));

    component.editMovie();
    component.deleteMovie();

    expect(edited).toEqual(sampleMovie);
    expect(deleted).toEqual(sampleMovie);
  });
});
