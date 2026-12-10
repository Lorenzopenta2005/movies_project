import { Component, EventEmitter, InputSignal, Output, effect, input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Movie, MoviePayload } from '../../models/movie';
import { StreamingChannel } from '../../models/streaming-channel';

export interface MovieSaveRequest {
  id?: number;
  payload: MoviePayload;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-movie-modal',
  styleUrl: './movie-modal.css',
  templateUrl: './movie-modal.html',
})
export class MovieModal {
  movieForm: FormGroup;
  channelList: InputSignal<StreamingChannel[]> = input.required<StreamingChannel[]>();
  movieToEdit: InputSignal<Movie | null> = input<Movie | null>(null);
  @Output() saveMovieEvent: EventEmitter<MovieSaveRequest> = new EventEmitter();

  constructor(private formBuilder: FormBuilder) {
    this.movieForm = this.formBuilder.group({
      title: ['', Validators.required],
      subtitle: [''],
      director: ['', Validators.required],
      description: ['', Validators.required],
      streaming_channel: [''],
    });

    effect(() => {
      const movie = this.movieToEdit();
      if (movie) {
        this.movieForm.reset({
          title: movie.title,
          subtitle: movie.subtitle || '',
          director: movie.director,
          description: movie.description,
          streaming_channel: movie.streaming_channel ? String(movie.streaming_channel) : '',
        });
      } else {
        this.movieForm.reset({
          title: '',
          subtitle: '',
          director: '',
          description: '',
          streaming_channel: '',
        });
      }
    });
  }

  onSubmit(): void {
    if (this.movieForm.invalid) {
      this.movieForm.markAllAsTouched();
      return;
    }

    const raw = this.movieForm.value;
    const payload: MoviePayload = {
      title: raw.title,
      subtitle: raw.subtitle || null,
      director: raw.director,
      description: raw.description,
      streaming_channel: raw.streaming_channel ? Number(raw.streaming_channel) : null,
    };

    const currentMovie = this.movieToEdit();
    this.saveMovieEvent.emit({
      id: currentMovie ? currentMovie.id : undefined,
      payload,
    });
  }
}
