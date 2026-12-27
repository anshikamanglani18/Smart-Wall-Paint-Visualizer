
import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Admin } from './pages/admin/admin';
import { Profile } from './pages/profile/profile';
import { SavedDesigns } from './pages/saved-designs/saved-designs';
import { HowToUse } from './pages/how-to-use/how-to-use';

import { authGuard, adminGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: Home
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'register',
    component: Register
  },
  {
    path: 'profile',
    component: Profile,
    canActivate: [authGuard]
  },
  {
    path: 'saved-designs',
    component: SavedDesigns,
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    component: Admin,
    canActivate: [adminGuard]
  },
  {
    path: 'how-to-use',
    component: HowToUse
  },
  {
    path: '**',
    redirectTo: ''
  }
];
