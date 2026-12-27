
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

  private apiUrl = 'https://colornest-backend-a111.onrender.com/api/projects';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('colornest-token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  saveProject(data: ProjectData): Observable<any> {
    return this.http.post(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  getProjects(): Observable<any> {
    return this.http.get(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  deleteProject(id: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}
