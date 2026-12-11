import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoginResponse } from '../../../models/login-response';
import { Auth } from '../../../services/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login implements OnInit, OnDestroy {
  loginForm: FormGroup;
  returnUrl = '';
  errorMessage = signal<string | null>(null);
  private subscription: Subscription = new Subscription();

  constructor(
    private formBuilder: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private authService: Auth,
    private router: Router,
  ) {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.returnUrl = this.activatedRoute.snapshot.queryParams['returnUrl'] || '/';
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.subscription.add(
      this.authService
        .login(this.loginForm.value.username, this.loginForm.value.password)
        .subscribe({
          next: (response: LoginResponse) => {
            localStorage.setItem('token', response.key);
            this.router.navigateByUrl(this.returnUrl);
            this.loginForm.reset();
          },
          error: (e: HttpErrorResponse) => {
            if (e.status === 400 || e.status === 401) {
              this.errorMessage.set('Nome utente o password non validi.');
            } else {
              this.errorMessage.set('Impossibile contattare il server. Riprova più tardi.');
            }
          },
        }),
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
