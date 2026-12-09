import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Auth } from '../../../services/auth';

@Component({
  imports: [],
  selector: 'app-logout',
  styleUrl: './logout.css',
  templateUrl: './logout.html',
})
export class Logout implements OnDestroy {
  private authService: Auth = inject(Auth);
  private router: Router = inject(Router);
  private subscription: Subscription = new Subscription();

  onLogout(): void {
    this.subscription.add(
      this.authService.logout().subscribe({
        next: () => {
          localStorage.removeItem('token');
          this.router.navigate(['/login']);
        },
        error: (e: HttpErrorResponse) => {
          console.error(`Errore durante il logout: ${e.status}`);
          localStorage.removeItem('token');
          this.router.navigate(['/login']);
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
