
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProjectData {
  projectName?: string;
  imagePreview: string;
  wallPoints: { x: number; y: number }[];
  activeColor: string;
  opacity: number;
  wallSelected: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  private apiUrl = 'http://localhost:5000/api/projects';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('colornest-token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Save project in MongoDB
  saveProject(data: ProjectData): Observable<any> {
    return this.http.post(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  // Get all saved projects
  getProjects(): Observable<any> {
    return this.http.get(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  // Delete a saved project
  deleteProject(id: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}
