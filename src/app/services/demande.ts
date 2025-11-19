import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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
     firstName?: string;   // ajouté
    lastName?: string;    // ajouté
    email?: string;       // ajouté si nécessaire
    photoUrl?: string;    // ajouté si tu veux afficher l'image
    role?: string;  
  };
}

@Injectable({
  providedIn: 'root'
})
export class DemandeService {
  private apiUrl = 'http://localhost:8081/api/demandes';

  constructor(private http: HttpClient) {}

  // 🔹 Récupérer toutes les demandes
  getAllDemandes(): Observable<Demande[]> {
    return this.http.get<Demande[]>(`${this.apiUrl}/liste`);
  }

  // 🔹 Récupérer les demandes par état (ex: EN_ATTENTE)
  getDemandesByEtat(etat: 'EN_ATTENTE' | 'ACCEPTEE' | 'REFUSEE'): Observable<Demande[]> {
    return this.http.get<Demande[]>(`${this.apiUrl}/etat/${etat}`);
  }

  // 🔹 Ajouter une demande avec JSON (sans fichiers)
  ajouterDemandeJson(demande: { contenu: string; typeDemande: string; userId: string }): Observable<Demande> {
    return this.http.post<Demande>(`${this.apiUrl}/ajouter-json`, demande);
  }

  // 🔹 Ajouter une demande avec fichiers (images + vidéos)
  ajouterDemande(
    demande: { contenu: string; typeDemande: string },
    images?: File[],
    videos?: File[],
    userId?: string
  ): Observable<Demande> {
    const formData = new FormData();
    formData.append('contenu', demande.contenu);
    formData.append('typeDemande', demande.typeDemande);

    if (userId) formData.append('userId', userId);

    if (images && images.length > 0) {
      for (const img of images) formData.append('images', img);
    }

    if (videos && videos.length > 0) {
      for (const vid of videos) formData.append('videos', vid);
    }

    return this.http.post<Demande>(`${this.apiUrl}/ajouter`, formData);
  }

  // 🔹 Traiter une demande (accepter / refuser)
  traiterDemande(id: string, action: 'accepter' | 'refuser'): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/statut?action=${action}`, {});
  }

  // 🔹 Supprimer une demande
  supprimerDemande(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // 🔹 Mettre à jour une demande (admin)
  updateDemande(id: string, demande: Partial<Demande>): Observable<Demande> {
    return this.http.put<Demande>(`${this.apiUrl}/${id}`, demande);
  }
}
