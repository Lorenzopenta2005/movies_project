import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should show error when passwords do not match', () => {
    component.registerForm.setValue({
      username: 'chiara',
      email: 'chiara@esempio.it',
      password1: 'Password123!',
      password2: 'Diversa123!',
    });

    component.onRegister();
    expect(component.errorMessage()).toBe('Le due password non coincidono.');
    httpMock.expectNone('http://localhost:8000/api/v1/dj-rest-auth/registration/');
  });

  it('should save token and navigate home on valid registration', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.registerForm.setValue({
      username: 'chiara',
      email: 'chiara@esempio.it',
      password1: 'Password123!',
      password2: 'Password123!',
    });

    component.onRegister();
    const req = httpMock.expectOne('http://localhost:8000/api/v1/dj-rest-auth/registration/');
    expect(req.request.method).toBe('POST');
    req.flush({ key: 'nuovo-token' });

    expect(localStorage.getItem('token')).toBe('nuovo-token');
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });
});
