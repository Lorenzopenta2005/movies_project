import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Service()
export class Auth {
  readonly API_URL = 'http://localhost:8000/api/v1/dj-rest-auth';
  private http: HttpClient = inject(HttpClient);

  login(username: string, password: string): Observable<object> {
    return this.http.post<object>(`${this.API_URL}/login/`, {
      username,
      password,
    });
  }

  logout(): Observable<object> {
    return this.http.post<object>(`${this.API_URL}/logout/`, {});
  }
}
