import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  provideRouter,
} from '@angular/router';
import { vi } from 'vitest';
import { authGuard } from './auth-guard';

describe('authGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should allow access when token exists', () => {
    localStorage.setItem('token', 'token-valido');
    const result = executeGuard({} as ActivatedRouteSnapshot, { url: '/' } as RouterStateSnapshot);
    expect(result).toBe(true);
  });

  it('should redirect to login with returnUrl when token is missing', () => {
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const result = executeGuard(
      {} as ActivatedRouteSnapshot,
      { url: '/catalogo' } as RouterStateSnapshot,
    );

    expect(result).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/catalogo' },
    });
  });
});
