import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './store/auth.store';

export const authGuard: CanActivateFn = () => {
  const store  = inject(AuthStore);
  const router = inject(Router);
  if (store.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = () => {
  const store  = inject(AuthStore);
  const router = inject(Router);
  if (store.isAdmin()) {
    return true;
  }
  // Authenticated but not admin → back to products
  if (store.isAuthenticated()) {
    return router.createUrlTree(['/products']);
  }
  return router.createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const store  = inject(AuthStore);
  const router = inject(Router);
  // Already logged in → redirect away from login/register
  if (store.isAuthenticated()) {
    return router.createUrlTree(['/products']);
  }
  return true;
};
