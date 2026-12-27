
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// Login protection
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);

  const token = localStorage.getItem('colornest-token');
  const storedUser = localStorage.getItem('colornest-user');

  if (!token || !storedUser) {
    return router.createUrlTree(['/login']);
  }

  try {
    const user = JSON.parse(storedUser);

    if (!user || !user.id) {
      return router.createUrlTree(['/login']);
    }

    return true;
  } catch {
    return router.createUrlTree(['/login']);
  }
};

// Admin protection
export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);

  const token = localStorage.getItem('colornest-token');
  const storedUser = localStorage.getItem('colornest-user');

  if (!token || !storedUser) {
    return router.createUrlTree(['/login']);
  }

  try {
    const user = JSON.parse(storedUser);

    if (user?.role?.toLowerCase() === 'admin') {
      return true;
    }

    return router.createUrlTree(['/']);
  } catch {
    return router.createUrlTree(['/login']);
  }
};
