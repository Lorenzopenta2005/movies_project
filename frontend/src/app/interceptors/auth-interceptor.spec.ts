import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should attach Token header on protected API calls', () => {
    localStorage.setItem('token', 'mio-token');

    http.get('http://localhost:8000/api/v1/movies/').subscribe();
    const req = httpMock.expectOne('http://localhost:8000/api/v1/movies/');
    expect(req.request.headers.get('Authorization')).toBe('Token mio-token');
    req.flush([]);
  });

  it('should not attach Authorization header on login or registration', () => {
    localStorage.setItem('token', 'vecchio-token');

    http.post('http://localhost:8000/api/v1/dj-rest-auth/login/', {}).subscribe();
    const loginReq = httpMock.expectOne('http://localhost:8000/api/v1/dj-rest-auth/login/');
    expect(loginReq.request.headers.has('Authorization')).toBe(false);
    loginReq.flush({ key: 'nuovo' });

    http.post('http://localhost:8000/api/v1/dj-rest-auth/registration/', {}).subscribe();
    const regReq = httpMock.expectOne('http://localhost:8000/api/v1/dj-rest-auth/registration/');
    expect(regReq.request.headers.has('Authorization')).toBe(false);
    regReq.flush({ key: 'nuovo' });
  });

  it('should clear token and redirect on 401, but keep token on 403', () => {
    localStorage.setItem('token', 'token-scaduto');
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    http.delete('http://localhost:8000/api/v1/movies/1/').subscribe({ error: () => {} });
    const forbiddenReq = httpMock.expectOne('http://localhost:8000/api/v1/movies/1/');
    forbiddenReq.flush({}, { status: 403, statusText: 'Forbidden' });
    expect(localStorage.getItem('token')).toBe('token-scaduto');
    expect(navigateSpy).not.toHaveBeenCalled();

    http.get('http://localhost:8000/api/v1/movies/').subscribe({ error: () => {} });
    const unauthReq = httpMock.expectOne('http://localhost:8000/api/v1/movies/');
    unauthReq.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('token')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
