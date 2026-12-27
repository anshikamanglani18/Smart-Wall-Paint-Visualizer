
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email = '';
  password = '';

  loading = false;
  message = '';
  messageType: 'success' | 'error' = 'error';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {

    this.message = '';

    if (!this.email.trim() || !this.password) {
      this.message = 'Please enter email and password.';
      return;
    }

    this.loading = true;

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({

      next: (response) => {

        this.loading = false;

        if (response.token) {
          localStorage.setItem(
            'colornest-token',
            response.token
          );
        }

        if (response.user) {

          localStorage.setItem(
            'colornest-user',
            JSON.stringify(response.user)
          );

          this.messageType = 'success';
          this.message = response.message || 'Login successful!';

          setTimeout(() => {

            if (response.user?.role?.toLowerCase() === 'admin') {
              this.router.navigate(['/admin']);
            } else {
              this.router.navigate(['/']);
            }

          }, 500);

        } else {
          this.messageType = 'error';
          this.message = 'User information was not received.';
        }
      },

      error: (error) => {

        this.loading = false;
        this.messageType = 'error';

        this.message =
          error.error?.message ||
          'Login failed. Please try again.';
      }
    });
  }
}
