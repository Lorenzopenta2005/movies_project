import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should require username and password before submitting', () => {
    component.onLogin();
    expect(component.loginForm.invalid).toBe(true);
    httpMock.expectNone('http://localhost:8000/api/v1/dj-rest-auth/login/');
  });

  it('should show Italian error alert on 400 response', () => {
    component.loginForm.setValue({ username: 'lorenzo', password: 'errata' });
    component.onLogin();

    const req = httpMock.expectOne('http://localhost:8000/api/v1/dj-rest-auth/login/');
    req.flush({ non_field_errors: ['Invalid'] }, { status: 400, statusText: 'Bad Request' });

    expect(component.errorMessage()).toBe('Nome utente o password non validi.');
  });
});
