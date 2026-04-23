import { Routes } from '@angular/router';
import { ProductConsoleComponent } from './features/product-console/product-console.component';
import { CategoryConsoleComponent } from './features/category-console/category-console.component';
import { LoginComponent } from './features/login/login.component';
import { RegisterComponent } from './features/register/register.component';
import { authGuard, guestGuard } from './auth.guards';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'categories',
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard],
  },
  {
    path: 'products',
    component: ProductConsoleComponent,
    canActivate: [authGuard],
  },
  {
    path: 'categories',
    component: CategoryConsoleComponent,
    canActivate: [authGuard],
  },
];
