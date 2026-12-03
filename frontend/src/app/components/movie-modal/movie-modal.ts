import { Component, EventEmitter, InputSignal, Output, input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MoviePayload } from '../../models/movie';
import { StreamingChannel } from '../../models/streaming-channel';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-movie-modal',
  styleUrl: './movie-modal.css',
  templateUrl: './movie-modal.html',
})
export class MovieModal {
  movieForm: FormGroup;
  channelList: InputSignal<StreamingChannel[]> = input.required<StreamingChannel[]>();
  @Output() saveMovieEvent: EventEmitter<MoviePayload> = new EventEmitter();

  constructor(private formBuilder: FormBuilder) {
    this.movieForm = this.formBuilder.group({
      title: [''],
      subtitle: [''],
      director: [''],
      description: [''],
      streaming_channel: [''],
    });
  }

  onSubmit(): void {
    const raw = this.movieForm.value;
    const payload: MoviePayload = {
      title: raw.title,
      subtitle: raw.subtitle || null,
      director: raw.director,
      description: raw.description,
      streaming_channel: raw.streaming_channel ? Number(raw.streaming_channel) : null,
    };
    this.saveMovieEvent.emit(payload);
    this.movieForm.reset({
      title: '',
      subtitle: '',
      director: '',
      description: '',
      streaming_channel: '',
    });
  }
}
