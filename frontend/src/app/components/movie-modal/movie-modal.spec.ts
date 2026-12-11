import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovieModal, MovieSaveRequest } from './movie-modal';

describe('MovieModal', () => {
  let component: MovieModal;
  let fixture: ComponentFixture<MovieModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MovieModal],
    }).compileComponents();

    fixture = TestBed.createComponent(MovieModal);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('channelList', [{ id: 1, name: 'RaiPlay' }]);
    fixture.detectChanges();
  });

  it('should validate required fields and emit payload on submit', () => {
    expect(component.movieForm.invalid).toBe(true);

    component.movieForm.setValue({
      title: 'Test Film',
      subtitle: '',
      director: 'Regista Prova',
      description: 'Descrizione di prova.',
      streaming_channel: '1',
    });

    let emitted: MovieSaveRequest | undefined;
    component.saveMovieEvent.subscribe((req) => (emitted = req));
    component.onSubmit();

    expect(emitted).toEqual({
      id: undefined,
      payload: {
        title: 'Test Film',
        subtitle: null,
        director: 'Regista Prova',
        description: 'Descrizione di prova.',
        streaming_channel: 1,
      },
    });
  });
});
