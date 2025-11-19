import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Post {
  id?: string;
  contenu: string;
  typeDemande: string;
  dateCreation?: string;
  imageUrls?: string[];
  videoUrls?: string[];
  likesCount?: number;
  commentsCount?: number;
  user?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    identifiant?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PostService {

  private apiUrl = 'http://localhost:8081//api/posts'; // backend

  constructor(private http: HttpClient) {}

  // Liste des posts
  getAllPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/posts`);
  }

  // Recherche par type
  searchByType(type: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/search?type=${type}`);
  }
}
