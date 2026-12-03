import { Component, InputSignal, input } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
    console.log(this.movieForm.value);
  }
}
