
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface User {
  id?: string;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  user: User = {
    name: '',
    email: '',
    role: 'user'
  };

  ngOnInit(): void {
    const storedUser = localStorage.getItem('colornest-user');

    if (storedUser) {
      try {
        this.user = JSON.parse(storedUser);
      } catch {
        console.error('Unable to load user information.');
      }
    }
  }
}
