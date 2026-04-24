import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../auth.service';
import { AuthResponse, LoginDto, RegisterDto, User } from '../domain/entities/user.entity';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly authService = inject(AuthService);
  private readonly router      = inject(Router);

  private readonly _user    = signal<User | null>(null);
  private readonly _loading = signal(false);
  private readonly _error   = signal<string | null>(null);

  readonly user          = this._user.asReadonly();
  readonly loading       = this._loading.asReadonly();
  readonly error         = this._error.asReadonly();
  readonly isAuthenticated = computed(() => !!this._user());
  readonly isAdmin         = computed(() => this._user()?.role === 'admin');

  constructor() {
    // Rehydrate from session storage on page refresh
    const stored = this.authService.getStoredUser();
    if (stored && this.authService.getToken()) {
      this._user.set(stored);
    }
  }

  async login(dto: LoginDto): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      const res = await firstValueFrom<AuthResponse>(this.authService.login(dto));
      if (!res?.token) { throw new Error('Invalid response from server.'); }
      this._user.set(res.user);
      await this.router.navigateByUrl('/products');
    } catch (err: unknown) {
      this._error.set(extractMessage(err, 'Invalid email or password.'));
    } finally {
      this._loading.set(false);
    }
  }

  async register(dto: RegisterDto): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      const res = await firstValueFrom<AuthResponse>(this.authService.register(dto));
      if (!res?.token) { throw new Error('Invalid response from server.'); }
      this._user.set(res.user);
      await this.router.navigateByUrl('/products');
    } catch (err: unknown) {
      this._error.set(extractMessage(err, 'Registration failed. Please try again.'));
    } finally {
      this._loading.set(false);
    }
  }

  logout(): void {
    this.authService.logout();
    this._user.set(null);
    this.router.navigateByUrl('/login');
  }

  clearError(): void {
    this._error.set(null);
  }
}

function extractMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object') {
    const httpError = err as { error?: { message?: string }; message?: string };
    return httpError.error?.message ?? httpError.message ?? fallback;
  }
  return fallback;
}
