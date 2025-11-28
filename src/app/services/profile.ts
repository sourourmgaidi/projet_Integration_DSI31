// src/app/services/profile.service.ts - VERSION CORRIGÉE
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { KeycloakService } from './keycloak';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  identifiant: string;
  email: string;
  photoUrl?: string;
  role: string;
  dateCreation?: string;
}

export interface UserStats {
  userId: string;
  dateCreation: string;
  role: string;
  demandesCount?: number;
  demandesAcceptees?: number;
  demandesEnAttente?: number;
  aidesCount?: number;
  aidesEnCours?: number;
  aidesTerminees?: number;
  utilisateursGeres?: number;
  demandesTraitees?: number;
  activiteMensuelle?: number;
  scoreEngagement?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = 'http://localhost:8081/api/users';

  constructor(
    private http: HttpClient,
    private keycloakService: KeycloakService
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.keycloakService.getToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  private getAuthHeadersFormData(): HttpHeaders {
    const token = this.keycloakService.getToken();
    if (!token) {
      throw new Error('No authentication token available');
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Récupérer le profil utilisateur - VERSION SIMPLIFIÉE
   */
  getMyProfile(): Observable<UserProfile> {
    const userId = this.keycloakService.getUserId();
    if (!userId) {
      return throwError(() => new Error('User ID not available'));
    }
    
    console.log('🔄 Récupération du profil par ID:', userId);
    
    return this.http.get<UserProfile>(`${this.apiUrl}/${userId}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('❌ Erreur récupération profil:', error);
        
        // Créer un profil basique à partir des infos Keycloak
        const basicProfile: UserProfile = {
          id: userId,
          firstName: this.keycloakService.getFirstName() || '',
          lastName: this.keycloakService.getLastName() || '',
          identifiant: this.keycloakService.getUsername() || '',
          email: this.keycloakService.getEmail() || '',
          role: 'NEEDY'
        };
        
        console.log('🔄 Retour profil basique:', basicProfile);
        return of(basicProfile);
      })
    );
  }

  /**
   * Récupérer les statistiques - VERSION ROBUSTE
   */
  getUserStats(): Observable<UserStats> {
    const userId = this.keycloakService.getUserId();
    if (!userId) {
      console.warn('⚠️ User ID non disponible pour les stats');
      return this.getDefaultStats();
    }

    console.log('📊 Récupération des stats pour user ID:', userId);

    return this.http.get<UserStats>(`${this.apiUrl}/${userId}/stats`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(error => {
        console.error('❌ Erreur endpoint stats, utilisation stats par défaut:', error);
        return this.getDefaultStats(userId);
      })
    );
  }

  /**
   * Stats par défaut en cas d'erreur
   */
  private getDefaultStats(userId?: string): Observable<UserStats> {
    const defaultStats: UserStats = {
      userId: userId || 'unknown',
      dateCreation: new Date().toISOString(),
      role: 'NEEDY',
      demandesCount: 0,
      demandesAcceptees: 0,
      demandesEnAttente: 0,
      aidesCount: 0,
      aidesEnCours: 0,
      aidesTerminees: 0,
      utilisateursGeres: 0,
      demandesTraitees: 0,
      activiteMensuelle: 0,
      scoreEngagement: 75
    };
    
    return of(defaultStats);
  }

  /**
   * Mettre à jour le profil utilisateur
   */
 // Dans profile.service.ts - CORRIGER la méthode updateProfile
updateProfile(profileData: {
  firstName: string;
  lastName: string;
  email: string;
  photoUrl?: string;
}): Observable<UserProfile> {
  const userId = this.keycloakService.getUserId();
  if (!userId) {
    return throwError(() => new Error('User ID not available'));
  }

  console.log('✏️ Mise à jour du profil pour user ID:', userId, profileData);

  // 🔥 CORRECTION : Utiliser le bon endpoint
  return this.http.put<UserProfile>(
    `${this.apiUrl}/${userId}`,  // 🔥 CHANGEMENT ICI : supprimer "/profil"
    profileData, 
    { headers: this.getAuthHeaders() }
  ).pipe(
    catchError(error => {
      console.error('❌ Erreur mise à jour profil:', error);
      return throwError(() => error);
    })
  );
}
  // Dans profile.service.ts - Ajoutez cette méthode
getProfileImageUrl(photoUrl: string | undefined): string {
  if (!photoUrl) {
    return '';
  }
  
  // Si c'est une URL complète, la retourner telle quelle
  if (photoUrl.startsWith('http') || photoUrl.startsWith('data:')) {
    return photoUrl;
  }
  
  // Si c'est un chemin relatif, l'ajouter à l'URL de base du backend
  if (photoUrl.startsWith('/')) {
    return `http://localhost:8081${photoUrl}`;
  }
  
  // Par défaut
  return `http://localhost:8081/uploads/${photoUrl}`;
}

  /**
   * Changer la photo de profil
   */
  updateProfilePhoto(photoFile: File): Observable<UserProfile> {
    const userId = this.keycloakService.getUserId();
    if (!userId) {
      return throwError(() => new Error('User ID not available'));
    }

    console.log('📸 Mise à jour photo pour user ID:', userId);

    const formData = new FormData();
    formData.append('photo', photoFile);

    return this.http.put<UserProfile>(
      `${this.apiUrl}/${userId}/photo`, 
      formData, 
      { headers: this.getAuthHeadersFormData() }
    ).pipe(
      catchError(error => {
        console.error('❌ Erreur mise à jour photo:', error);
        return throwError(() => error);
      })
    );
  }

  // ... autres méthodes (hasNeedyRole, etc.)
}