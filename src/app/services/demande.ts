import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { KeycloakService } from './keycloak'; // Import ajouté

export interface Demande {
  id?: string;
  contenu: string;
  typeDemande: string;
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
    private keycloakService: KeycloakService // Injection ajoutée
  ) {}

  // -------------------------------
  // 🔐 RÉCUPÉRATION DU TOKEN JWT DEPUIS KEYCLOAK
  // -------------------------------
  private getAuthHeaders(): HttpHeaders {
    // CORRECTION : Utiliser KeycloakService au lieu de localStorage
    const token = this.keycloakService.getToken();
    if (!token) {
      console.error('Aucun token disponible dans DemandeService');
      return new HttpHeaders();
    }
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // Headers spécifiques pour FormData (sans Content-Type)
  private getAuthHeadersFormData(): HttpHeaders {
    // CORRECTION : Utiliser KeycloakService
    const token = this.keycloakService.getToken();
    if (!token) {
      console.error('Aucun token disponible pour FormData');
      return new HttpHeaders();
    }
    
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // Ne pas mettre Content-Type pour FormData (géré automatiquement par le navigateur)
    });
  }

  // -------------------------------
  // ➕ AJOUTER UNE DEMANDE AVEC FICHIERS - CORRIGÉ
  // -------------------------------
  ajouterDemande(
    demande: { contenu: string; typeDemande: string },
    images: File[],
    videos: File[]
  ): Observable<Demande> {

    // Vérifier que l'utilisateur est authentifié
    if (!this.keycloakService.isLoggedIn()) {
      throw new Error('Utilisateur non authentifié');
    }

    const formData = new FormData();
    formData.append(
      'demande',
      new Blob([JSON.stringify(demande)], { type: 'application/json' })
    );

    images?.forEach(img => formData.append('images', img));
    videos?.forEach(vid => formData.append('videos', vid));

    console.log('Envoi de la demande avec token disponible');

    // CORRECTION : Utiliser les headers FormData
    return this.http.post<Demande>(
      `${this.apiUrl}/ajouter`,
      formData,
      { 
        headers: this.getAuthHeadersFormData() // 🔥 Headers spécifiques FormData
      }
    );
  }

  // -------------------------------
  // 📌 AUTRES MÉTHODES - CORRIGÉES
  // -------------------------------
  getAllDemandes(): Observable<Demande[]> {
    return this.http.get<Demande[]>(`${this.apiUrl}/liste`, {
      headers: this.getAuthHeaders()
    });
  }

  getDemandesByEtat(etat: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE'): Observable<Demande[]> {
    return this.http.get<Demande[]>(`${this.apiUrl}/etat/${etat}`, {
      headers: this.getAuthHeaders()
    });
  }

  ajouterDemandeJson(demande: { contenu: string; typeDemande: string; userId: string }): Observable<Demande> {
    return this.http.post<Demande>(`${this.apiUrl}/ajouter-json`, demande, {
      headers: this.getAuthHeaders()
    });
  }

  traiterDemande(id: string, action: 'accepter' | 'refuser'): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/${id}/statut?action=${action}`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  supprimerDemande(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders()
    });
  }

  updateDemande(id: string, demande: Partial<Demande>): Observable<Demande> {
    return this.http.put<Demande>(`${this.apiUrl}/${id}`, demande, {
      headers: this.getAuthHeaders()
    });
  }
}