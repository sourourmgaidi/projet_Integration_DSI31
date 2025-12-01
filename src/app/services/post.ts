import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  identifiant?: string;
  imageUrl?: string;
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
  region?: string;
  user?: User;
  likesCount?: number;
  sharesCount?: number;
  likedByUserIds?: string[];
  commentsCount?: number;
  imageUrls?: string[];
  videoUrls?: string[];
  dateCreation?: Date;
  demandeOrigine?: any;
  hasLiked?: boolean;
}

export interface LikeResponse {
  liked: boolean;
  likesCount: number;
  hasLiked: boolean;
  likedByUserIds?: string[];
}

export interface LikeDetails {
  likesCount: number;
  hasLiked: boolean;
  likedByUserIds: string[];
}

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private apiUrl = 'http://localhost:8081/api/posts';
  private commentairesUrl = 'http://localhost:8081/api/commentaires';

  constructor(private http: HttpClient) {}

  // -------------------- Posts --------------------
  getAllPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(this.apiUrl);
  }

  getPostById(id: string): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${id}`);
  }

  createPost(post: Post): Observable<Post> {
    return this.http.post<Post>(this.apiUrl, post);
  }

  updatePost(id: string, post: Post): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/${id}`, post);
  }

  deletePost(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // -------------------- Filtrage et Recherche --------------------
  filterPosts(categorie?: string, region?: string): Observable<Post[]> {
    let url = `${this.apiUrl}/filter`;
    const params = [];
    
    if (categorie) params.push(`categorie=${categorie}`);
    if (region) params.push(`region=${region}`);
    
    if (params.length > 0) {
      url += `?${params.join('&')}`;
    }
    
    return this.http.get<Post[]>(url);
  }

  searchPosts(keyword: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/search?keyword=${keyword}`);
  }

  getPostsByUser(userId: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/user/${userId}`);
  }

  // ============================
  // SYSTÈME DE LIKE COMME FACEBOOK
  // ============================

  toggleLike(postId: string): Observable<LikeResponse> {
    return this.http.post<LikeResponse>(`${this.apiUrl}/${postId}/like`, {});
  }

  getLikeStatus(postId: string): Observable<{ liked: boolean }> {
    return this.http.get<{ liked: boolean }>(`${this.apiUrl}/${postId}/like/status`);
  }

  getLikeDetails(postId: string): Observable<LikeDetails> {
    return this.http.get<LikeDetails>(`${this.apiUrl}/${postId}/like/details`);
  }

  // -------------------- Shares --------------------
  ajouterShare(postId: string): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/${postId}/share`, {});
  }

  // -------------------- Commentaires - CORRECTIONS --------------------
  getComments(postId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/${postId}/comments`);
  }

  addComment(postId: string, content: string): Observable<Comment> {
    // ✅ CORRECTION: Vérifier que le contenu n'est pas vide
    if (!content || !content.trim()) {
      throw new Error('Le commentaire ne peut pas être vide');
    }
    
    return this.http.post<Comment>(
      `${this.apiUrl}/${postId}/comment`,
      { contenu: content.trim() }
    );
  }

  ajouterCommentaire(postId: string, contenu: string, user: User): Observable<Comment> {
    return this.http.post<Comment>(
      `${this.apiUrl}/${postId}/comment`,
      { contenu, user }
    );
  }

  updateComment(commentId: string, content: string): Observable<Comment> {
    return this.http.put<Comment>(
      `${this.commentairesUrl}/${commentId}`,
      { contenu: content }
    );
  }

  deleteComment(commentId: string): Observable<{ deleted: boolean }> {
    return this.http.delete<{ deleted: boolean }>(
      `${this.commentairesUrl}/${commentId}`
    );
  }

  // -------------------- Statistiques --------------------
  getPostStats(postId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${postId}/stats`);
  }

  getPopularPosts(limit: number = 10): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/popular?limit=${limit}`);
  }

  getRecentPosts(limit: number = 10): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/recent?limit=${limit}`);
  }

  // -------------------- Types --------------------
  getAvailableTypes(): string[] {
    return ['NOURRITURE', 'LOGEMENT', 'ARGENT', 'VETEMENT', 'EDUCATION', 'SANTE'];
  }

  getTypeDisplayName(type: string): string {
    const map: Record<string, string> = {
      'NOURRITURE': 'Nourriture',
      'LOGEMENT': 'Logement', 
      'ARGENT': 'Argent',
      'VETEMENT': 'Vêtements',
      'EDUCATION': 'Éducation',
      'SANTE': 'Santé'
    };
    return map[type] || type;
  }

  getTypeColor(type: string): string {
    const colors: Record<string, string> = {
      'NOURRITURE': '#ff6b6b',
      'LOGEMENT': '#4ecdc4',
      'ARGENT': '#45b7d1', 
      'VETEMENT': '#96ceb4',
      'EDUCATION': '#feca57',
      'SANTE': '#ff9ff3'
    };
    return colors[type] || '#8395a7';
  }

  // ✅ CORRECTION CRITIQUE: Gérer les types null/undefined
  getDonateLink(type: string | null | undefined): string {
    if (!type) {
      console.warn('Type is null or undefined, using default donate link');
      return '/donate';
    }
    return `/donate/${type.toLowerCase()}`;
  }

  // -------------------- Utilitaires --------------------
  formatDate(date: Date | string | undefined | null): string {
    if (!date) return 'Date inconnue';
    
    const postDate = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - postDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours} h`;
    if (diffDays < 7) return `Il y a ${diffDays} j`;
    
    return postDate.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  truncateText(text: string, maxLength: number = 150): string {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // ✅ MÉTHODE POUR RECHERCHER PAR TYPE
  searchByType(type: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/filter?categorie=${type}`);
  }

  // ✅ MÉTHODE POUR INITIALISER L'ÉTAT DES LIKES
  initializePostLikes(posts: Post[], currentUserId: string): Post[] {
    return posts.map(post => ({
      ...post,
      hasLiked: post.likedByUserIds?.includes(currentUserId) || false
    }));
  }
}