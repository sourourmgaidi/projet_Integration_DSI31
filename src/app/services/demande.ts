import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { KeycloakService } from './keycloak';

export interface Demande {
  id?: string;
  contenu: string;
  typeDemande: string;
  region?: string; // ✅ CORRECTION: Rendre region optionnel
  etat?: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE';
  dateCreation?: string;
  imageUrls?: string[];
  videoUrls?: string[];
  helpCount?: number;
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  user?: {
    id?: string;
    identifiant?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    photoUrl?: string;
    role?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DemandeService {

  private apiUrl = 'http://localhost:8081/api/demandes';

  constructor(
    private http: HttpClient,
    private keycloakService: KeycloakService
  ) {}

  // -------------------------------
  // 🔐 RÉCUPÉRATION DU TOKEN JWT DEPUIS KEYCLOAK
  // -------------------------------
  private getAuthHeaders(): HttpHeaders {
    const token = this.keycloakService.getToken();
    
    if (!token) {
      console.error('❌ Aucun token disponible dans DemandeService');
      return new HttpHeaders();
    }
    
    if (!this.keycloakService.isTokenValid()) {
      console.error('❌ Token expiré ou invalide');
      this.keycloakService.logout();
      return new HttpHeaders();
    }
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  private getAuthHeadersFormData(): HttpHeaders {
    const token = this.keycloakService.getToken();
    
    if (!token) {
      console.error('❌ Aucun token disponible pour FormData');
      return new HttpHeaders();
    }
    
    if (!this.keycloakService.isTokenValid()) {
      console.error('❌ Token expiré ou invalide');
      this.keycloakService.logout();
      return new HttpHeaders();
    }
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // -------------------------------
  // 🚨 GESTION DES ERREURS
  // -------------------------------
  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur API DemandeService:', {
      status: error.status,
      statusText: error.statusText,
      url: error.url,
      message: error.message,
      error: error.error
    });
    
    let errorMessage = 'Erreur de connexion au serveur';
    
    if (error.status === 0) {
      errorMessage = 'Impossible de se connecter au serveur. Vérifiez que le backend est démarré.';
    } else if (error.status === 401) {
      errorMessage = 'Session expirée. Veuillez vous reconnecter.';
      this.keycloakService.logout();
    } else if (error.status === 403) {
      errorMessage = 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return throwError(() => new Error(errorMessage));
  }

  // -------------------------------
  // 📋 RÉCUPÉRER MES DEMANDES
  // -------------------------------
  getMesDemandes(): Observable<Demande[]> {
    console.log('🔄 getMesDemandes() appelé');
    
    if (!this.keycloakService.isLoggedIn()) {
      console.error('❌ Utilisateur non connecté');
      return throwError(() => new Error('Utilisateur non connecté'));
    }

    const headers = this.getAuthHeaders();
    
    if (!headers.has('Authorization')) {
      console.error('❌ Headers d\'autorisation manquants');
      return throwError(() => new Error('Erreur d\'authentification'));
    }

    return this.http.get<Demande[]>(
      `${this.apiUrl}/needy/mes-demandes`,
      { 
        headers: headers,
        withCredentials: true
      }
    ).pipe(
      tap({
        next: (demandes) => {
          console.log('✅ Données reçues avec succès:', demandes);
          console.log('📊 Nombre de demandes:', demandes?.length || 0);
        },
        error: (error) => {
          console.error('❌ Erreur dans la requête getMesDemandes:', error);
        }
      }),
      catchError(this.handleError.bind(this))
    );
  }

  // -------------------------------
  // ➕ AJOUTER UNE DEMANDE AVEC FICHIERS (CORRIGÉ)
  // -------------------------------
  ajouterDemande(
    demande: { contenu: string; typeDemande: string; region?: string }, // ✅ CORRECTION: region optionnel
    images: File[],
    videos: File[]
  ): Observable<Demande> {

    if (!this.keycloakService.isLoggedIn()) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    const formData = new FormData();
    formData.append(
      'demande',
      new Blob([JSON.stringify(demande)], { type: 'application/json' })
    );

    images?.forEach(img => formData.append('images', img));
    videos?.forEach(vid => formData.append('videos', vid));

    console.log('📤 Envoi nouvelle demande avec région:', demande.region);

    return this.http.post<Demande>(
      `${this.apiUrl}/ajouter`,
      formData,
      { 
        headers: this.getAuthHeadersFormData()
      }
    ).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // -------------------------------
  // 📝 MODIFIER UNE DEMANDE AVEC FICHIERS (CORRIGÉ)
  // -------------------------------
  modifierDemande(
    id: string,
    demande: { contenu: string; typeDemande: string; region?: string }, // ✅ CORRECTION: region optionnel
    images: File[],
    videos: File[]
  ): Observable<Demande> {

    if (!this.keycloakService.isLoggedIn()) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    const formData = new FormData();
    formData.append(
      'demande',
      new Blob([JSON.stringify(demande)], { type: 'application/json' })
    );

    images?.forEach(img => formData.append('images', img));
    videos?.forEach(vid => formData.append('videos', vid));

    return this.http.put<Demande>(
      `${this.apiUrl}/needy/${id}/avec-fichiers`,
      formData,
      { 
        headers: this.getAuthHeadersFormData()
      }
    ).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // -------------------------------
  // 📝 MODIFIER UNE DEMANDE SIMPLE (CORRIGÉ)
  // -------------------------------
  modifierDemandeSimple(id: string, demande: { contenu: string; typeDemande: string; region?: string }): Observable<Demande> {
    return this.http.put<Demande>(
      `${this.apiUrl}/needy/${id}`,
      demande,
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // -------------------------------
  // 🗑️ SUPPRIMER UNE DEMANDE
  // -------------------------------
  supprimerMaDemande(id: string): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/needy/${id}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // -------------------------------
  // 📋 RÉCUPÉRER UNE DEMANDE PAR ID
  // -------------------------------
  getDemandeById(id: string): Observable<Demande> {
    return this.http.get<Demande>(
      `${this.apiUrl}/${id}`,
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  // -------------------------------
  // 📌 AUTRES MÉTHODES EXISTANTES
  // -------------------------------
  getAllDemandes(): Observable<Demande[]> {
    return this.http.get<Demande[]>(`${this.apiUrl}/liste`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  getDemandesByEtat(etat: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE'): Observable<Demande[]> {
    return this.http.get<Demande[]>(`${this.apiUrl}/etat/${etat}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  ajouterDemandeJson(demande: { contenu: string; typeDemande: string; userId: string }): Observable<Demande> {
    return this.http.post<Demande>(`${this.apiUrl}/ajouter-json`, demande, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  traiterDemande(id: string, action: 'accepter' | 'refuser'): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}/statut?action=${action}`,
      {},
      { headers: this.getAuthHeaders() }
    ).pipe(
      catchError(this.handleError.bind(this))
    );
  }

  supprimerDemande(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
  }
  
  updateDemande(id: string, demande: Partial<Demande>): Observable<Demande> {
    return this.http.put<Demande>(`${this.apiUrl}/${id}`, demande, {
      headers: this.getAuthHeaders()
    }).pipe(
      catchError(this.handleError.bind(this))
    );
 
  }
  // Dans votre DemandeService - AJOUTER cette méthode
modifierDemandeAvecRegion(
  id: string,
  demande: { contenu: string; typeDemande: string; region: string },
  images: File[],
  videos: File[]
): Observable<Demande> {

  if (!this.keycloakService.isLoggedIn()) {
    return throwError(() => new Error('Utilisateur non authentifié'));
  }

  const formData = new FormData();
  formData.append(
    'demande',
    new Blob([JSON.stringify({
      contenu: demande.contenu,
      typeDemande: demande.typeDemande,
      region: demande.region // ✅ ENVOYER LA RÉGION
    })], { type: 'application/json' })
  );

  images?.forEach(img => formData.append('images', img));
  videos?.forEach(vid => formData.append('videos', vid));

  console.log('📤 Modification avec région:', demande.region);

  return this.http.put<Demande>(
    `${this.apiUrl}/needy/${id}/avec-fichiers`,
    formData,
    { 
      headers: this.getAuthHeadersFormData()
    }
  ).pipe(
    catchError(this.handleError.bind(this))
  );
}

// ET AUSSI pour la modification simple
modifierDemandeSimpleAvecRegion(
  id: string, 
  demande: { contenu: string; typeDemande: string; region: string }
): Observable<Demande> {
  return this.http.put<Demande>(
    `${this.apiUrl}/needy/${id}`,
    {
      contenu: demande.contenu,
      typeDemande: demande.typeDemande,
      region: demande.region // ✅ ENVOYER LA RÉGION
    },
    { headers: this.getAuthHeaders() }
  ).pipe(
    catchError(this.handleError.bind(this))
  );
}
}