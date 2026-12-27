
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface AdminUsersResponse {
  success: boolean;
  totalUsers: number;
  users: AdminUser[];
}

export interface AdminStatsResponse {
  success: boolean;
  stats: {
    totalUsers: number;
    totalProjects: number;
    totalColors: number;
    totalPatterns: number;
  };
}

// =====================================
// PAINT COLOR INTERFACES
// =====================================

export interface PaintColor {
  _id: string;
  name: string;
  hexCode: string;
  brand: string;
  finishes: string[];
  categories: string[];
  description: string;
  isActive: boolean;
  createdAt?: string;
}

export interface ColorData {
  name: string;
  hexCode: string;
  brand?: string;
  finishes?: string[];
  categories?: string[];
  description?: string;
  isActive?: boolean;
}

export interface ColorsResponse {
  success: boolean;
  totalColors: number;
  colors: PaintColor[];
  message?: string;
}

export interface ColorResponse {
  success: boolean;
  message: string;
  color?: PaintColor;
}

// =====================================
// PATTERN INTERFACES
// =====================================

export interface Pattern {
  _id: string;
  name: string;
  imageUrl: string;
  category: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
}

export interface PatternData {
  name: string;
  imageUrl: string;
  category: string;
  description?: string;
  isActive?: boolean;
}

export interface PatternsResponse {
  success: boolean;
  totalPatterns: number;
  patterns: Pattern[];
  message?: string;
}

export interface PatternResponse {
  success: boolean;
  message: string;
  pattern?: Pattern;
}

// =====================================
// SAVED PROJECT INTERFACES
// =====================================

export interface AdminProject {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  } | null;
  projectName: string;
  imagePreview: string;
  paintedImage: string;
  wallPoints: {
    x: number;
    y: number;
  }[];
  activeColor: string;
  opacity: number;
  wallSelected: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProjectsResponse {
  success: boolean;
  totalProjects: number;
  projects: AdminProject[];
  message?: string;
}

export interface ProjectResponse {
  success: boolean;
  message: string;
}

// =====================================
// AUTH SERVICE
// =====================================

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:5000/api/auth';
  private adminApiUrl = 'http://localhost:5000/api/admin';
  private patternApiUrl = 'http://localhost:5000/api/patterns';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('colornest-token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // =====================================
  // AUTH APIs
  // =====================================

  register(data: RegisterData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/register`,
      data
    );
  }

  login(data: LoginData): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      data
    );
  }

  // =====================================
  // USER PATTERN API
  // =====================================

  getPatterns(): Observable<PatternsResponse> {
    return this.http.get<PatternsResponse>(
      this.patternApiUrl,
      { headers: this.getAuthHeaders() }
    );
  }

  // =====================================
  // ADMIN DASHBOARD APIs
  // =====================================

  getAdminStats(): Observable<AdminStatsResponse> {
    return this.http.get<AdminStatsResponse>(
      `${this.adminApiUrl}/stats`,
      { headers: this.getAuthHeaders() }
    );
  }

  getAdminUsers(): Observable<AdminUsersResponse> {
    return this.http.get<AdminUsersResponse>(
      `${this.adminApiUrl}/users`,
      { headers: this.getAuthHeaders() }
    );
  }

  // =====================================
  // PAINT COLOR APIs
  // =====================================

  getAdminColors(): Observable<ColorsResponse> {
    return this.http.get<ColorsResponse>(
      `${this.adminApiUrl}/colors`,
      { headers: this.getAuthHeaders() }
    );
  }

  addColor(data: ColorData): Observable<ColorResponse> {
    return this.http.post<ColorResponse>(
      `${this.adminApiUrl}/colors`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  updateColor(id: string, data: ColorData): Observable<ColorResponse> {
    return this.http.put<ColorResponse>(
      `${this.adminApiUrl}/colors/${id}`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  deleteColor(id: string): Observable<ColorResponse> {
    return this.http.delete<ColorResponse>(
      `${this.adminApiUrl}/colors/${id}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // =====================================
  // ADMIN PATTERN APIs
  // =====================================

  getAdminPatterns(): Observable<PatternsResponse> {
    return this.http.get<PatternsResponse>(
      `${this.adminApiUrl}/patterns`,
      { headers: this.getAuthHeaders() }
    );
  }

  addPattern(data: PatternData): Observable<PatternResponse> {
    return this.http.post<PatternResponse>(
      `${this.adminApiUrl}/patterns`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  updatePattern(id: string, data: PatternData): Observable<PatternResponse> {
    return this.http.put<PatternResponse>(
      `${this.adminApiUrl}/patterns/${id}`,
      data,
      { headers: this.getAuthHeaders() }
    );
  }

  deletePattern(id: string): Observable<PatternResponse> {
    return this.http.delete<PatternResponse>(
      `${this.adminApiUrl}/patterns/${id}`,
      { headers: this.getAuthHeaders() }
    );
  }

  // =====================================
  // SAVED PROJECT APIs
  // =====================================

  getAdminProjects(): Observable<AdminProjectsResponse> {
    return this.http.get<AdminProjectsResponse>(
      `${this.adminApiUrl}/projects`,
      { headers: this.getAuthHeaders() }
    );
  }

  deleteAdminProject(id: string): Observable<ProjectResponse> {
    return this.http.delete<ProjectResponse>(
      `${this.adminApiUrl}/projects/${id}`,
      { headers: this.getAuthHeaders() }
    );
  }
}
