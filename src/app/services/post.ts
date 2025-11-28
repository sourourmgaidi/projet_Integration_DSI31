import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
}

export interface Comment {
  id: string;
  contenu: string;
  user: User;
  postId?: string;
  dateCreation?: Date;
  dateModification?: Date;
}

export interface Post {
  id: string;
  contenu: string;
  typeDemande: string;
  user?: User;
  likesCount?: number;
  likedByUserIds?: string[];
  commentsCount?: number;
  imageUrls?: string[];
  videoUrls?: string[];
  dateCreation?: Date;
}

export interface LikeResponse {
  liked: boolean;
  likesCount: number;
  hasLiked: boolean;
  likedByUserIds?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private apiUrl = 'http://localhost:8081/api/posts';

  constructor(private http: HttpClient) {}

  // -------------------- Posts --------------------
  getAllPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(this.apiUrl);
  }

  searchByType(type: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/search?type=${type}`);
  }

  // -------------------- Likes --------------------
  toggleLike(postId: string, userId: string): Observable<LikeResponse> {
    return this.http.post<LikeResponse>(`${this.apiUrl}/${postId}/like`, { userId });
  }

  getLikeStatus(postId: string, userId: string): Observable<{ hasLiked: boolean }> {
    return this.http.get<{ hasLiked: boolean }>(
      `${this.apiUrl}/${postId}/like/status?userId=${userId}`
    );
  }

  // -------------------- Commentaires --------------------
  getComments(postId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/${postId}/comments`);
  }

  addComment(postId: string, userId: string, content: string): Observable<Comment> {
    return this.http.post<Comment>(
      `${this.apiUrl}/${postId}/comments`,
      { userId, contenu: content }
    );
  }

  updateComment(commentId: string, content: string): Observable<Comment> {
    return this.http.put<Comment>(
      `${this.apiUrl}/comments/${commentId}`,
      { contenu: content }
    );
  }

  deleteComment(commentId: string): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.apiUrl}/comments/${commentId}`
    );
  }

  // -------------------- Types --------------------
  getAvailableTypes(): string[] {
    return ['NOURRITURE', 'HÉBERGEMENT', 'ARGENT', 'VÊTEMENTS', 'ÉDUCATION', 'SANTÉ'];
  }

  getTypeDisplayName(type: string): string {
    const map: Record<string, string> = {
      'NOURRITURE': 'Nourriture',
      'HÉBERGEMENT': 'Hébergement', 
      'ARGENT': 'Argent',
      'VÊTEMENTS': 'Vêtements',
      'ÉDUCATION': 'Éducation',
      'SANTÉ': 'Santé'
    };
    return map[type] || type;
  }

  getDonateLink(type: string): string {
    return `/donate/${type.toLowerCase()}`;
  }
}
