
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProjectService } from '../../services/project';
import { AuthService, Pattern } from '../../services/auth';

interface WallPoint {
  x: number;
  y: number;
}

interface SavedProjectFromDatabase {
  _id: string;
  projectName: string;
  imagePreview: string;
  paintedImage?: string;
  wallPoints: WallPoint[];
  activeColor: string;
  opacity: number;
  wallSelected: boolean;
  isDualTone?: boolean;
  secondColor?: string;
  splitDirection?: 'horizontal' | 'vertical';
  splitPosition?: number;
  createdAt?: string;
}

interface CurrentUser {
  name: string;
  email: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: '../../app.html',
  styleUrl: '../../app.css'
})
export class Home {

  imagePreview: string | null = null;
  paintedImagePreview: string | null = null;

  wallPoints: WallPoint[] = [];

  activeColor = '#B8C8B0';
  opacity = 0.55;
  wallSelected = false;

  // DUAL-TONE SETTINGS
  isDualTone = false;
  secondColor = '#D8C3A5';
  splitDirection: 'horizontal' | 'vertical' = 'horizontal';
  splitPosition = 50;

  message = '';
  messageType: 'success' | 'error' | 'info' = 'info';

  savedAt = '';
  storageKey = 'colornest-saved-project';

  currentUser: CurrentUser | null = null;
  savedProjects: SavedProjectFromDatabase[] = [];

  isApplyingPaint = false;
  isSavingProject = false;

  // PATTERN VARIABLES
  patterns: Pattern[] = [];
  selectedPattern: Pattern | null = null;
  isLoadingPatterns = false;

  constructor(
    private router: Router,
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {
    this.loadCurrentUser();

    if (localStorage.getItem('colornest-token')) {
      this.loadSavedProjects();
      this.loadPatterns();
    }
  }

  // LOAD CURRENT USER
  loadCurrentUser(): void {
    const storedUser = localStorage.getItem('colornest-user');

    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
      } catch {
        this.currentUser = null;
      }
    }
  }

  // LOGOUT
  logout(): void {
    localStorage.removeItem('colornest-token');
    localStorage.removeItem('colornest-user');

    this.currentUser = null;
    this.savedProjects = [];
    this.patterns = [];
    this.selectedPattern = null;

    this.router.navigate(['/login']);
  }

  // COLOR PALETTE
  colors = [
    { name: 'Sage Serenity', hex: '#B8C8B0' },
    { name: 'Soft Olive', hex: '#A3A77B' },
    { name: 'Dusty Rose', hex: '#D8A7A7' },
    { name: 'Warm Beige', hex: '#D8C3A5' },
    { name: 'Cloud White', hex: '#F1F0E8' },
    { name: 'Ocean Blue', hex: '#8FAFC1' },
    { name: 'Terracotta', hex: '#C77D62' },
    { name: 'Lavender', hex: '#B8A9C9' },
    { name: 'Soft Peach', hex: '#E9B89F' },
    { name: 'Forest Green', hex: '#627C68' },
    { name: 'Charcoal', hex: '#55565A' },
    { name: 'Butter Yellow', hex: '#E9D58A' }
  ];

  // POLYGON POINTS
  get polygonPoints(): string {
    return this.wallPoints
      .map(point => `${point.x},${point.y}`)
      .join(' ');
  }

  // SELECTED WALL BOUNDARIES
  get wallMinX(): number {
    return this.wallPoints.length
      ? Math.min(...this.wallPoints.map(p => p.x))
      : 0;
  }

  get wallMaxX(): number {
    return this.wallPoints.length
      ? Math.max(...this.wallPoints.map(p => p.x))
      : 1000;
  }

  get wallMinY(): number {
    return this.wallPoints.length
      ? Math.min(...this.wallPoints.map(p => p.y))
      : 0;
  }

  get wallMaxY(): number {
    return this.wallPoints.length
      ? Math.max(...this.wallPoints.map(p => p.y))
      : 1000;
  }

  // CHECK PAINT CONDITION
  get canPaint(): boolean {
    return !!this.imagePreview &&
      this.wallPoints.length >= 3 &&
      this.wallSelected;
  }

  // LOAD ACTIVE PATTERNS
  loadPatterns(): void {
    this.isLoadingPatterns = true;

    this.authService.getPatterns().subscribe({
      next: (response) => {
        this.patterns = response.patterns || [];
        this.isLoadingPatterns = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Pattern loading error:', error);
        this.patterns = [];
        this.isLoadingPatterns = false;
        this.cdr.detectChanges();
      }
    });
  }

  // SELECT PATTERN
  selectPattern(pattern: Pattern): void {
    this.selectedPattern = pattern;
    this.paintedImagePreview = null;

    this.showMessage(
      `${pattern.name} pattern selected.`,
      'success'
    );
  }

  // REMOVE SELECTED PATTERN
  removePattern(): void {
    this.selectedPattern = null;
    this.paintedImagePreview = null;

    this.showMessage(
      'Pattern removed. Your selected paint colour is still active.',
      'success'
    );

    this.cdr.detectChanges();
  }

  // IMAGE UPLOAD
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    input.value = '';

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.showMessage(
        'Please select a JPG, PNG or WebP image.',
        'error'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.showMessage(
        'Image size should not exceed 10 MB.',
        'error'
      );
      return;
    }

    this.showMessage('Loading your room photo...', 'info');

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        this.showMessage('Unable to load image.', 'error');
        return;
      }

      const uploadedImage = new Image();

      uploadedImage.onload = () => {
        this.imagePreview = reader.result as string;

        this.wallPoints = [];
        this.wallSelected = false;
        this.paintedImagePreview = null;
        this.savedAt = '';

        this.showMessage(
          'Room photo uploaded successfully!',
          'success'
        );

        this.cdr.detectChanges();
      };

      uploadedImage.onerror = () => {
        this.showMessage(
          'This image could not be opened. Please select another photo.',
          'error'
        );
        this.cdr.detectChanges();
      };

      uploadedImage.src = reader.result;
    };

    reader.onerror = () => {
      this.showMessage(
        'Something went wrong while reading your image.',
        'error'
      );
      this.cdr.detectChanges();
    };

    try {
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Image reading error:', error);
      this.showMessage('Unable to upload this image.', 'error');
      this.cdr.detectChanges();
    }
  }

  // SELECT WALL POINTS
  addWallPoint(event: MouseEvent): void {
    if (!this.imagePreview || this.wallSelected) return;

    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = ((event.clientX - rect.left) / rect.width) * 1000;
    const y = ((event.clientY - rect.top) / rect.height) * 1000;

    if (x < 0 || x > 1000 || y < 0 || y > 1000) return;

    this.wallPoints.push({
      x: Math.round(x),
      y: Math.round(y)
    });

    this.paintedImagePreview = null;
  }

  // FINISH WALL SELECTION
  finishWallSelection(): void {
    if (this.wallPoints.length < 3) {
      this.showMessage(
        'Please select at least 3 wall corners.',
        'error'
      );
      return;
    }

    this.wallSelected = true;
    this.paintedImagePreview = null;

    this.showMessage(
      'Wall selected successfully!',
      'success'
    );
  }

  // SELECT FIRST COLOR
  selectColor(color: string): void {
    this.activeColor = color;
    this.paintedImagePreview = null;
  }

  // SELECT SECOND COLOR
  selectSecondColor(color: string): void {
    this.secondColor = color;
    this.paintedImagePreview = null;
  }

  // TOGGLE DUAL TONE
  toggleDualTone(): void {
    this.isDualTone = !this.isDualTone;
    this.paintedImagePreview = null;
  }

  // CHANGE SPLIT DIRECTION
  changeSplitDirection(
    direction: 'horizontal' | 'vertical'
  ): void {
    this.splitDirection = direction;
    this.paintedImagePreview = null;
  }

  // CHANGE SPLIT POSITION
  updateSplitPosition(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.splitPosition = Number(input.value);
    this.paintedImagePreview = null;
  }

  // UPDATE OPACITY
  updateOpacity(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.opacity = Number(input.value);
    this.paintedImagePreview = null;
  }

  // CLEAR WALL SELECTION
  clearWallSelection(): void {
    this.wallPoints = [];
    this.wallSelected = false;
    this.paintedImagePreview = null;

    this.showMessage(
      'Wall selection cleared.',
      'info'
    );
  }

  // RESET PROJECT
  resetProject(): void {
    this.imagePreview = null;
    this.paintedImagePreview = null;

    this.wallPoints = [];

    this.activeColor = '#B8C8B0';
    this.secondColor = '#D8C3A5';
    this.opacity = 0.55;

    this.isDualTone = false;
    this.splitDirection = 'horizontal';
    this.splitPosition = 50;

    this.wallSelected = false;
    this.savedAt = '';
    this.selectedPattern = null;

    this.message = '';
  }

  // APPLY PAINT AND PATTERN
  async applyPaint(): Promise<void> {
    if (!this.canPaint || this.isApplyingPaint) {
      this.showMessage(
        'Please upload a photo and finish selecting your wall first.',
        'error'
      );
      return;
    }

    try {
      this.isApplyingPaint = true;

      this.showMessage(
        'Applying selected design to your wall...',
        'info'
      );

      this.paintedImagePreview = await this.generatePaintedImage();

      this.showMessage(
        'Design applied successfully! Check your Before & After preview.',
        'success'
      );

    } catch (error) {
      console.error('Paint application error:', error);

      this.paintedImagePreview = null;

      this.showMessage(
        'Unable to apply design. Please check the pattern image and try again.',
        'error'
      );

    } finally {
      this.isApplyingPaint = false;
      this.cdr.detectChanges();
    }
  }

  // GENERATE PAINTED IMAGE WITH DUAL-TONE AND PATTERN
  generatePaintedImage(
    sourceImage: string | null = this.imagePreview,
    points: WallPoint[] = this.wallPoints,
    color: string = this.activeColor,
    paintOpacity: number = this.opacity,
    selected: boolean = this.wallSelected,
    dualTone: boolean = this.isDualTone,
    second: string = this.secondColor,
    direction: 'horizontal' | 'vertical' = this.splitDirection,
    position: number = this.splitPosition
  ): Promise<string> {

    return new Promise((resolve, reject) => {

      if (!sourceImage) {
        reject(new Error('No room image found.'));
        return;
      }

      if (!selected || points.length < 3) {
        reject(new Error('Please select at least three wall corners.'));
        return;
      }

      const image = new Image();

      image.onload = async () => {
        try {
          const canvas = document.createElement('canvas');

          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;

          const context = canvas.getContext('2d');

          if (!context) {
            reject(new Error('Unable to create canvas.'));
            return;
          }

          // Draw original room image
          context.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
          );

          // Convert wall coordinates into image coordinates
          const scaleX = canvas.width / 1000;
          const scaleY = canvas.height / 1000;

          context.beginPath();

          points.forEach((point, index) => {
            const x = point.x * scaleX;
            const y = point.y * scaleY;

            if (index === 0) {
              context.moveTo(x, y);
            } else {
              context.lineTo(x, y);
            }
          });

          context.closePath();

          // Clip everything inside selected wall only
          context.save();
          context.clip();

          const safeOpacity = Math.max(
            0,
            Math.min(1, paintOpacity)
          );

          const safePosition = Math.max(
            0,
            Math.min(100, position)
          );

          // Apply first colour
          context.globalCompositeOperation = 'multiply';
          context.globalAlpha = safeOpacity;
          context.fillStyle = color;

          context.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
          );

          // APPLY SECOND COLOUR INSIDE SELECTED WALL BOUNDARIES
          if (dualTone) {
            context.globalCompositeOperation = 'multiply';
            context.globalAlpha = safeOpacity;
            context.fillStyle = second;

            if (direction === 'horizontal') {

              // Find top and bottom boundaries of selected wall
              const minY = Math.min(
                ...points.map(p => p.y)
              ) * scaleY;

              const maxY = Math.max(
                ...points.map(p => p.y)
              ) * scaleY;

              // Calculate split position within selected wall
              const splitY = minY +
                (maxY - minY) * safePosition / 100;

              // Apply second colour to lower half
              context.fillRect(
                0,
                splitY,
                canvas.width,
                canvas.height - splitY
              );

            } else {

              // Find left and right boundaries of selected wall
              const minX = Math.min(
                ...points.map(p => p.x)
              ) * scaleX;

              const maxX = Math.max(
                ...points.map(p => p.x)
              ) * scaleX;

              // Calculate split position within selected wall
              const splitX = minX +
                (maxX - minX) * safePosition / 100;

              // Apply second colour to right half
              context.fillRect(
                splitX,
                0,
                canvas.width - splitX,
                canvas.height
              );

            }
          }

          // Apply selected pattern inside wall
          if (this.selectedPattern?.imageUrl) {

            const patternImage = new Image();
            patternImage.crossOrigin = 'anonymous';

            await new Promise<void>((patternResolve, patternReject) => {

              patternImage.onload = () => patternResolve();

              patternImage.onerror = () => {
                patternReject(
                  new Error('Unable to load selected pattern image.')
                );
              };

              patternImage.src = this.selectedPattern!.imageUrl;
            });

            const pattern = context.createPattern(
              patternImage,
              'repeat'
            );

            if (!pattern) {
              throw new Error('Unable to create wall pattern.');
            }

            context.globalCompositeOperation = 'source-over';
            context.globalAlpha = safeOpacity;
            context.fillStyle = pattern;

            context.fillRect(
              0,
              0,
              canvas.width,
              canvas.height
            );
          }

          context.restore();

          // Generate final image
          const paintedImage = canvas.toDataURL(
            'image/jpeg',
            0.92
          );

          resolve(paintedImage);

        } catch (error) {
          reject(error);
        }
      };

      image.onerror = () => {
        reject(new Error('Unable to load room image.'));
      };

      image.src = sourceImage;
    });
  }

  // SAVE PROJECT TO MONGODB
  async saveProject(): Promise<void> {

    if (!this.imagePreview) {
      this.showMessage(
        'Please upload a room photo first.',
        'error'
      );
      return;
    }

    if (!this.canPaint) {
      this.showMessage(
        'Please select at least 3 wall corners and finish the selection before saving.',
        'error'
      );
      return;
    }

    const token = localStorage.getItem('colornest-token');

    if (!token) {
      this.showMessage(
        'Please login before saving your project.',
        'error'
      );

      this.router.navigate(['/login']);
      return;
    }

    if (this.isSavingProject) return;

    try {
      this.isSavingProject = true;

      this.showMessage(
        'Preparing your painted project...',
        'info'
      );

      const paintedImage = this.paintedImagePreview ||
        await this.generatePaintedImage();

      this.paintedImagePreview = paintedImage;

      const projectData = {
        projectName: 'My Room Project',
        imagePreview: this.imagePreview,
        paintedImage: paintedImage,
        wallPoints: this.wallPoints,
        activeColor: this.activeColor,
        opacity: this.opacity,
        wallSelected: this.wallSelected,

        // Dual-tone settings
        isDualTone: this.isDualTone,
        secondColor: this.secondColor,
        splitDirection: this.splitDirection,
        splitPosition: this.splitPosition
      };

      this.projectService.saveProject(projectData as any).subscribe({

        next: (response: any) => {
          this.savedAt = new Date().toISOString();

          this.showMessage(
            response.message ||
            'Your painted project has been saved successfully!',
            'success'
          );

          this.loadSavedProjects();
          this.cdr.detectChanges();
        },

        error: (error: any) => {
          console.error('Project save error:', error);

          if (error.status === 401) {
            this.handleSessionExpired();
            return;
          }

          this.showMessage(
            error.error?.message ||
            'Unable to save project. Please try again.',
            'error'
          );

          this.isSavingProject = false;
          this.cdr.detectChanges();
        },

        complete: () => {
          this.isSavingProject = false;
          this.cdr.detectChanges();
        }

      });

    } catch (error) {
      console.error('Painted image generation error:', error);

      this.showMessage(
        'Unable to generate painted image. Please try again.',
        'error'
      );

      this.isSavingProject = false;
      this.cdr.detectChanges();
    }
  }

  // GET ALL SAVED PROJECTS
  loadSavedProjects(): void {
    const token = localStorage.getItem('colornest-token');

    if (!token) {
      this.savedProjects = [];
      return;
    }

    this.projectService.getProjects().subscribe({

      next: (response: any) => {

        const projects = Array.isArray(response)
          ? response
          : response.projects || response.data || [];

        this.savedProjects = Array.isArray(projects)
          ? projects
          : [];

        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Saved projects error:', error);

        if (error.status === 401) {
          this.handleSessionExpired();
          return;
        }

        this.showMessage(
          'Unable to fetch your saved projects.',
          'error'
        );
      }

    });
  }

  // LOAD LATEST PROJECT
  loadProject(): void {
    const token = localStorage.getItem('colornest-token');

    if (!token) {
      this.showMessage(
        'Please login to load your saved projects.',
        'error'
      );

      this.router.navigate(['/login']);
      return;
    }

    this.projectService.getProjects().subscribe({

      next: (response: any) => {

        const projects = Array.isArray(response)
          ? response
          : response.projects || response.data || [];

        if (!projects.length) {
          this.showMessage(
            'No saved projects found in your account.',
            'info'
          );
          return;
        }

        this.selectSavedProject(projects[0]);
      },

      error: (error: any) => {
        console.error('Project loading error:', error);

        if (error.status === 401) {
          this.handleSessionExpired();
          return;
        }

        this.showMessage(
          error.error?.message ||
          'Unable to load saved projects.',
          'error'
        );
      }

    });
  }

  // LOAD A SELECTED SAVED PROJECT
  async selectSavedProject(
    project: SavedProjectFromDatabase
  ): Promise<void> {

    this.imagePreview = project.imagePreview;

    this.wallPoints = project.wallPoints || [];

    this.activeColor = project.activeColor || '#B8C8B0';

    this.opacity = project.opacity ?? 0.55;

    this.wallSelected = project.wallSelected || false;

    // Restore dual-tone settings
    this.isDualTone = project.isDualTone ?? false;
    this.secondColor = project.secondColor || '#D8C3A5';
    this.splitDirection = project.splitDirection || 'horizontal';
    this.splitPosition = project.splitPosition ?? 50;

    this.savedAt = project.createdAt || '';

    this.paintedImagePreview = project.paintedImage || null;

    this.showMessage(
      'Loading your saved project...',
      'info'
    );

    this.cdr.detectChanges();

    if (
      !this.paintedImagePreview &&
      this.wallSelected &&
      this.wallPoints.length >= 3
    ) {
      try {
        this.paintedImagePreview = await this.generatePaintedImage(
          project.imagePreview,
          project.wallPoints,
          this.activeColor,
          this.opacity,
          this.wallSelected,
          this.isDualTone,
          this.secondColor,
          this.splitDirection,
          this.splitPosition
        );
      } catch (error) {
        console.error('Saved paint regeneration error:', error);
      }
    }

    this.showMessage(
      'Your saved project has been loaded successfully!',
      'success'
    );

    this.cdr.detectChanges();

    document.getElementById('visualizer')?.scrollIntoView({
      behavior: 'smooth'
    });
  }

  // DELETE A SAVED PROJECT
  deleteSavedProject(id: string): void {

    if (!id) {
      this.showMessage('Invalid project ID.', 'error');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this saved project?'
    );

    if (!confirmed) return;

    this.projectService.deleteProject(id).subscribe({

      next: (response: any) => {

        this.savedProjects = this.savedProjects.filter(
          project => project._id !== id
        );

        this.showMessage(
          response.message || 'Project deleted successfully!',
          'success'
        );

        this.cdr.detectChanges();
      },

      error: (error: any) => {
        console.error('Project delete error:', error);

        if (error.status === 401) {
          this.handleSessionExpired();
          return;
        }

        this.showMessage(
          error.error?.message ||
          'Unable to delete this project.',
          'error'
        );
      }

    });
  }

  // HANDLE EXPIRED SESSION
  private handleSessionExpired(): void {

    this.showMessage(
      'Your session has expired. Please login again.',
      'error'
    );

    localStorage.removeItem('colornest-token');
    localStorage.removeItem('colornest-user');

    this.currentUser = null;
    this.savedProjects = [];
    this.patterns = [];
    this.selectedPattern = null;

    this.router.navigate(['/login']);
  }

  // DOWNLOAD PAINTED IMAGE
  async downloadImage(): Promise<void> {

    if (!this.imagePreview) {
      this.showMessage(
        'Please upload a room photo first.',
        'error'
      );
      return;
    }

    if (!this.canPaint) {
      this.showMessage(
        'Please select and finish your wall before downloading.',
        'error'
      );
      return;
    }

    try {
      const paintedImage = this.paintedImagePreview ||
        await this.generatePaintedImage();

      this.paintedImagePreview = paintedImage;

      const link = document.createElement('a');

      link.download = 'ColorNest-Painted-Room.jpg';
      link.href = paintedImage;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.showMessage(
        'Your painted room image has been downloaded!',
        'success'
      );

    } catch (error) {
      console.error('Download error:', error);

      this.showMessage(
        'Unable to download image. Please try again.',
        'error'
      );
    }

    this.cdr.detectChanges();
  }

  // SHOW MESSAGE
  private showMessage(
    message: string,
    type: 'success' | 'error' | 'info'
  ): void {

    this.message = message;
    this.messageType = type;
  }

}
