import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { LoginResponse } from '../models/login-response';

@Service()
export class Auth {
  readonly API_URL = 'http://localhost:8000/api/v1/dj-rest-auth';
  private http: HttpClient = inject(HttpClient);

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login/`, {
      username,
      password,
    });
  }

  logout(): Observable<object> {
    return this.http.post<object>(`${this.API_URL}/logout/`, {});
  }

  register(
    username: string,
    email: string,
    password1: string,
    password2: string,
  ): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/registration/`, {
      username,
      email,
      password1,
      password2,
    });
  }
}
