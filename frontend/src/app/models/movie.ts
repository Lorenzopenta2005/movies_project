export interface Movie {
  id: number;
  title: string;
  subtitle?: string | null;
  director: string;
  description: string;
  streaming_channel?: number | null;
}

export type MoviePayload = Omit<Movie, 'id'>;
