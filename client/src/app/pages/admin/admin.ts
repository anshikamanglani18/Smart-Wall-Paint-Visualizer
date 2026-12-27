
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  AuthService,
  PaintColor,
  ColorData,
  Pattern,
  PatternData,
  AdminProject
} from '../../services/auth';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {

  activeTab = 'dashboard';

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  loadingStats = false;
  statsError = '';

  stats = {
    totalUsers: 0,
    totalProjects: 0,
    totalColors: 0,
    totalPatterns: 0
  };

  // =====================================
  // USER MANAGEMENT
  // =====================================

  users: AdminUser[] = [];
  loadingUsers = false;
  usersError = '';
  searchTerm = '';

  // =====================================
  // PAINT COLORS MANAGEMENT
  // =====================================

  colors: PaintColor[] = [];
  loadingColors = false;
  colorsError = '';
  colorMessage = '';
  savingColor = false;
  editingColorId: string | null = null;

  colorForm = {
    name: '',
    hexCode: '#B8C8B0',
    brand: 'ColorNest',
    finishes: 'Matte, Glossy',
    categories: '',
    description: '',
    isActive: true
  };

  // =====================================
  // PATTERNS MANAGEMENT
  // =====================================

  patterns: Pattern[] = [];
  loadingPatterns = false;
  patternsError = '';
  patternMessage = '';
  savingPattern = false;
  editingPatternId: string | null = null;

  patternForm = {
    name: '',
    imageUrl: '',
    category: '',
    description: '',
    isActive: true
  };

  // =====================================
  // SAVED PROJECTS MANAGEMENT
  // =====================================

  projects: AdminProject[] = [];
  loadingProjects = false;
  projectsError = '';
  projectsMessage = '';
  projectsLoaded = false;

  // =====================================
  // SIDEBAR MENU
  // =====================================

  menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: '⌂' },
    { id: 'users', name: 'Users', icon: '♙' },
    { id: 'projects', name: 'Saved Projects', icon: '▣' },
    { id: 'colors', name: 'Paint Colors', icon: '◉' },
    { id: 'patterns', name: 'Patterns', icon: '▧' }
  ];

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  loadDashboardStats(): void {
    this.loadingStats = true;
    this.statsError = '';

    this.authService.getAdminStats().subscribe({

      next: (response) => {
        this.loadingStats = false;

        if (response.success && response.stats) {
          this.stats = {
            totalUsers: response.stats.totalUsers,
            totalProjects: response.stats.totalProjects,
            totalColors: response.stats.totalColors,
            totalPatterns: response.stats.totalPatterns
          };

          this.statsError = '';
        } else {
          this.statsError = 'Unable to load dashboard statistics.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.loadingStats = false;

        if (error.status === 401) {
          this.statsError = 'Session expired. Please login again.';
        } else if (error.status === 403) {
          this.statsError = 'Admin access required. Please check your account role.';
        } else {
          this.statsError =
            error.error?.message ||
            'Unable to connect to the server.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  // =====================================
  // USER MANAGEMENT
  // =====================================

  loadUsers(): void {
    this.loadingUsers = true;
    this.usersError = '';

    this.authService.getAdminUsers().subscribe({

      next: (response) => {
        this.loadingUsers = false;

        if (response.success) {
          this.users = response.users;
        } else {
          this.usersError = 'Unable to load users.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.loadingUsers = false;

        if (error.status === 401) {
          this.usersError = 'Session expired. Please login again.';
        } else if (error.status === 403) {
          this.usersError = 'Admin access required.';
        } else {
          this.usersError =
            error.error?.message ||
            'Unable to connect to the server.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  get filteredUsers(): AdminUser[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.users;
    }

    return this.users.filter(user =>
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search)
    );
  }

  // =====================================
  // PAINT COLORS MANAGEMENT
  // =====================================

  loadColors(): void {
    this.loadingColors = true;
    this.colorsError = '';

    this.authService.getAdminColors().subscribe({

      next: (response) => {
        this.loadingColors = false;

        if (response.success) {
          this.colors = response.colors;

          this.stats.totalColors = this.colors.filter(
            color => color.isActive
          ).length;
        } else {
          this.colorsError = 'Unable to load paint colors.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.loadingColors = false;

        this.colorsError =
          error.error?.message ||
          'Unable to fetch paint colors.';

        this.cdr.detectChanges();
      }

    });
  }

  // ADD / UPDATE COLOR

  saveColor(): void {

    if (
      !this.colorForm.name.trim() ||
      !this.colorForm.hexCode.trim()
    ) {
      this.colorsError = 'Color name and HEX code are required.';
      return;
    }

    const colorData: ColorData = {
      name: this.colorForm.name.trim(),
      hexCode: this.colorForm.hexCode.trim().toUpperCase(),
      brand: this.colorForm.brand.trim(),
      finishes: this.colorForm.finishes
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
      categories: this.colorForm.categories
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
      description: this.colorForm.description.trim(),
      isActive: this.colorForm.isActive
    };

    this.savingColor = true;
    this.colorsError = '';
    this.colorMessage = '';

    const request = this.editingColorId
      ? this.authService.updateColor(this.editingColorId, colorData)
      : this.authService.addColor(colorData);

    request.subscribe({

      next: (response) => {
        this.savingColor = false;
        this.colorMessage = response.message;

        this.resetColorForm();
        this.loadColors();
        this.loadDashboardStats();

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.savingColor = false;

        this.colorsError =
          error.error?.message ||
          'Unable to save paint color.';

        this.cdr.detectChanges();
      }

    });
  }

  // EDIT COLOR

  editColor(color: PaintColor): void {
    this.editingColorId = color._id;

    this.colorForm = {
      name: color.name,
      hexCode: color.hexCode,
      brand: color.brand || 'ColorNest',
      finishes: (color.finishes || []).join(', '),
      categories: (color.categories || []).join(', '),
      description: color.description || '',
      isActive: color.isActive
    };

    this.colorMessage = '';
    this.colorsError = '';

    this.cdr.detectChanges();
  }

  // DELETE COLOR

  deleteColor(id: string): void {
    const confirmed = confirm(
      'Are you sure you want to delete this paint color?'
    );

    if (!confirmed) {
      return;
    }

    this.colorsError = '';
    this.colorMessage = '';

    this.authService.deleteColor(id).subscribe({

      next: (response) => {
        this.colorMessage = response.message;

        this.loadColors();
        this.loadDashboardStats();

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.colorsError =
          error.error?.message ||
          'Unable to delete paint color.';

        this.cdr.detectChanges();
      }

    });
  }

  // RESET COLOR FORM

  resetColorForm(): void {
    this.editingColorId = null;

    this.colorForm = {
      name: '',
      hexCode: '#B8C8B0',
      brand: 'ColorNest',
      finishes: 'Matte, Glossy',
      categories: '',
      description: '',
      isActive: true
    };

    this.cdr.detectChanges();
  }

  // =====================================
  // PATTERNS MANAGEMENT
  // =====================================

  // LOAD ALL PATTERNS

  loadPatterns(): void {
    this.loadingPatterns = true;
    this.patternsError = '';

    this.authService.getAdminPatterns().subscribe({

      next: (response) => {
        this.loadingPatterns = false;

        if (response.success) {
          this.patterns = response.patterns;

          this.stats.totalPatterns = this.patterns.filter(
            pattern => pattern.isActive
          ).length;
        } else {
          this.patternsError = 'Unable to load patterns.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.loadingPatterns = false;

        this.patternsError =
          error.error?.message ||
          'Unable to fetch patterns.';

        this.cdr.detectChanges();
      }

    });
  }

  // ADD / UPDATE PATTERN

  savePattern(): void {

    if (
      !this.patternForm.name.trim() ||
      !this.patternForm.imageUrl.trim() ||
      !this.patternForm.category.trim()
    ) {
      this.patternsError =
        'Pattern name, image URL and category are required.';

      return;
    }

    const patternData: PatternData = {
      name: this.patternForm.name.trim(),
      imageUrl: this.patternForm.imageUrl.trim(),
      category: this.patternForm.category.trim(),
      description: this.patternForm.description.trim(),
      isActive: this.patternForm.isActive
    };

    this.savingPattern = true;
    this.patternsError = '';
    this.patternMessage = '';

    const request = this.editingPatternId
      ? this.authService.updatePattern(
          this.editingPatternId,
          patternData
        )
      : this.authService.addPattern(patternData);

    request.subscribe({

      next: (response) => {
        this.savingPattern = false;
        this.patternMessage = response.message;

        this.resetPatternForm();
        this.loadPatterns();
        this.loadDashboardStats();

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.savingPattern = false;

        this.patternsError =
          error.error?.message ||
          'Unable to save pattern.';

        this.cdr.detectChanges();
      }

    });
  }

  // EDIT PATTERN

  editPattern(pattern: Pattern): void {

    this.editingPatternId = pattern._id;

    this.patternForm = {
      name: pattern.name,
      imageUrl: pattern.imageUrl,
      category: pattern.category,
      description: pattern.description || '',
      isActive: pattern.isActive
    };

    this.patternMessage = '';
    this.patternsError = '';

    this.cdr.detectChanges();
  }

  // DELETE PATTERN

  deletePattern(id: string): void {

    const confirmed = confirm(
      'Are you sure you want to delete this pattern?'
    );

    if (!confirmed) {
      return;
    }

    this.patternsError = '';
    this.patternMessage = '';

    this.authService.deletePattern(id).subscribe({

      next: (response) => {
        this.patternMessage = response.message;

        this.loadPatterns();
        this.loadDashboardStats();

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.patternsError =
          error.error?.message ||
          'Unable to delete pattern.';

        this.cdr.detectChanges();
      }

    });
  }

  // RESET PATTERN FORM

  resetPatternForm(): void {

    this.editingPatternId = null;

    this.patternForm = {
      name: '',
      imageUrl: '',
      category: '',
      description: '',
      isActive: true
    };

    this.cdr.detectChanges();
  }

  // =====================================
  // SAVED PROJECTS MANAGEMENT
  // =====================================

  // LOAD ALL SAVED PROJECTS

  loadProjects(): void {
    this.loadingProjects = true;
    this.projectsError = '';
    this.projectsMessage = '';

    this.authService.getAdminProjects().subscribe({

      next: (response) => {
        this.loadingProjects = false;

        if (response.success) {
          this.projects = response.projects || [];
          this.stats.totalProjects = response.totalProjects;
          this.projectsLoaded = true;
        } else {
          this.projectsError = 'Unable to load saved projects.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.loadingProjects = false;

        if (error.status === 401) {
          this.projectsError = 'Session expired. Please login again.';
        } else if (error.status === 403) {
          this.projectsError = 'Admin access required.';
        } else {
          this.projectsError =
            error.error?.message ||
            'Unable to fetch saved projects.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  // DELETE SAVED PROJECT

  deleteProject(id: string): void {

    const confirmed = confirm(
      'Are you sure you want to delete this saved project?'
    );

    if (!confirmed) {
      return;
    }

    this.projectsError = '';
    this.projectsMessage = '';

    this.authService.deleteAdminProject(id).subscribe({

      next: (response) => {
        this.projectsMessage = response.message;

        this.loadProjects();
        this.loadDashboardStats();

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.projectsError =
          error.error?.message ||
          'Unable to delete saved project.';

        this.cdr.detectChanges();
      }

    });
  }

  // =====================================
  // SIDEBAR TAB MANAGEMENT
  // =====================================

  changeTab(tab: string): void {

    this.activeTab = tab;

    if (
      tab === 'users' &&
      this.users.length === 0 &&
      !this.loadingUsers
    ) {
      this.loadUsers();
    }

    if (
      tab === 'colors' &&
      !this.loadingColors
    ) {
      this.loadColors();
    }

    if (
      tab === 'patterns' &&
      !this.loadingPatterns
    ) {
      this.loadPatterns();
    }

    if (
      tab === 'projects' &&
      !this.projectsLoaded &&
      !this.loadingProjects
    ) {
      this.loadProjects();
    }

  }

}
