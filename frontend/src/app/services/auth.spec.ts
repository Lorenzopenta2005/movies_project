import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Auth } from './auth';

describe('Auth', () => {
  let service: Auth;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Auth);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should send login request', () => {
    service.login('lorenzo', 'segreta123').subscribe((res) => {
      expect(res.key).toBe('abc123');
    });

    const req = httpMock.expectOne(`${service.API_URL}/login/`);
    expect(req.request.method).toBe('POST');
    req.flush({ key: 'abc123' });
  });

  it('should send logout request', () => {
    service.logout().subscribe();
    const req = httpMock.expectOne(`${service.API_URL}/logout/`);
    expect(req.request.method).toBe('POST');
    req.flush({});
  });

  it('should send registration request', () => {
    service
      .register('nuovo_utente', 'nuovo@esempio.it', 'Password123!', 'Password123!')
      .subscribe((res) => {
        expect(res.key).toBe('reg-token');
      });

    const req = httpMock.expectOne(`${service.API_URL}/registration/`);
    expect(req.request.method).toBe('POST');
    req.flush({ key: 'reg-token' });
  });
});
