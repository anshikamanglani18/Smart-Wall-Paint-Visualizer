
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../services/project';

interface SavedProject {
  _id: string;
  projectName: string;
  imagePreview: string;
  paintedImage?: string;
  activeColor: string;
  opacity: number;
  createdAt?: string;
}

@Component({
  selector: 'app-saved-designs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './saved-designs.html',
  styleUrl: './saved-designs.css'
})
export class SavedDesigns implements OnInit {

  projects: SavedProject[] = [];
  loading = true;
  message = '';

  constructor(
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDesigns();
  }

  loadDesigns(): void {
    const token = localStorage.getItem('colornest-token');

    if (!token) {
      this.loading = false;
      this.message = 'Please login to view your saved designs.';
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.message = '';

    this.projectService.getProjects().subscribe({

      next: (response: any) => {
        this.projects = response.projects || [];
        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Saved designs error:', error);

        this.loading = false;
        this.message = error.error?.message ||
          'Unable to load saved designs. Please login again.';

        this.cdr.detectChanges();
      }

    });
  }

  deleteDesign(id: string): void {
    if (!confirm('Are you sure you want to delete this design?')) {
      return;
    }

    this.projectService.deleteProject(id).subscribe({

      next: () => {
        this.projects = this.projects.filter(
          project => project._id !== id
        );

        this.message = 'Design deleted successfully!';
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error(error);
        this.message = 'Unable to delete design.';
        this.cdr.detectChanges();
      }

    });
  }
}
