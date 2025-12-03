// src/app/services/donation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// 🔹 Enum pour les catégories de donation
export enum DonationCategorie {
  NOURRITURE = 'NOURRITURE',
  LOGEMENT = 'LOGEMENT',
  ARGENT = 'ARGENT',
  VETEMENT = 'VETEMENT',
  EDUCATION = 'EDUCATION',
  SANTE = 'SANTE'
}

// 🔹 Interface pour la réponse Donation
export interface Donation {
  id: string;
  post?: any;
  donor: any;
  dateDonation: string;
  categorie: string;
  region: string;
  details: string;
  images: string[];
  status: string;
  detailsSpecifiques?: { [key: string]: any };
}

// 🔹 Interface pour la requête Donation
export interface DonationRequest {
  postId: string;
  donorId: string;
  categorie: string;
  region: string;
  details: string;
  images: string[];
  champsSpecifiques?: { [key: string]: any };
}

@Injectable({
  providedIn: 'root'
})
export class DonationService {
  private apiUrl = 'http://localhost:8081/donations';

  constructor(private http: HttpClient) {}

  // 🔹 Créer une donation
  createDonation(request: DonationRequest): Observable<Donation> {
    console.log('=== ENVOI DONATION ===');
    console.log('DonationRequest:', request);
    return this.http.post<Donation>(this.apiUrl, request);
  }

  // 🔹 Créer une donation avec conversion de catégorie
  createDonationWithCategorie(
    postId: string, 
    donorId: string, 
    categorie: DonationCategorie,
    region: string, 
    details: string, 
    images: string[] = [],
    champsSpecifiques?: { [key: string]: any }
  ): Observable<Donation> {
    const request: DonationRequest = {
      postId: postId,
      donorId: donorId,
      categorie: categorie.toString(),
      region: region,
      details: details,
      images: images,
      champsSpecifiques: champsSpecifiques
    };
    
    return this.createDonation(request);
  }

  // 🔹 Récupérer l'historique de l'utilisateur connecté
  getMyDonationHistory(): Observable<Donation[]> {
    return this.http.get<Donation[]>(`${this.apiUrl}/user/current`);
  }

  // 🔹 Récupérer toutes les donations
  getAllDonations(): Observable<Donation[]> {
    return this.http.get<Donation[]>(this.apiUrl);
  }

  // 🔹 Récupérer une donation par ID
  getDonationById(id: string): Observable<Donation> {
    return this.http.get<Donation>(`${this.apiUrl}/${id}`);
  }

  // 🔹 Supprimer une donation
  deleteDonation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // 🔹 CORRECTION : Mettre à jour le statut d'une donation
  // Votre contrôleur Spring attend PUT avec un paramètre 'action'
  updateDonationStatus(id: string, status: string, adminNotes?: string): Observable<Donation> {
    const url = `${this.apiUrl}/${id}/status`;
    
    // Convertir le statut Angular en action attendue par le backend
    let action = '';
    if (status === 'ACCEPTEE') {
      action = 'accepter';
    } else if (status === 'REFUSEE') {
      action = 'refuser';
    } else {
      // Pour d'autres statuts, utilisez directement la valeur
      action = status.toLowerCase();
    }
    
    console.log('=== MISE À JOUR STATUT DONATION ===');
    console.log('URL:', url);
    console.log('ID:', id);
    console.log('Statut Angular:', status);
    console.log('Action backend:', action);
    console.log('Notes admin:', adminNotes);
    
    // Version 1: Avec paramètre dans la query string (comme défini dans votre contrôleur)
    const params = new HttpParams().set('action', action);
    
    return this.http.put<Donation>(url, null, { params }).pipe(
      // Si ça échoue, essayer avec un body JSON
      // catchError(error => this.tryWithBody(url, action, adminNotes))
    );
  }

  // 🔹 Méthode alternative avec body JSON (au cas où)
  private tryWithBody(url: string, action: string, adminNotes?: string): Observable<Donation> {
    const body = {
      action: action,
      adminNotes: adminNotes || ''
    };
    console.log('🔄 Essai avec body JSON:', body);
    return this.http.put<Donation>(url, body);
  }

  // 🔹 Mettre à jour une donation (pour d'autres modifications)
  updateDonation(id: string, updates: any): Observable<Donation> {
    return this.http.put<Donation>(`${this.apiUrl}/${id}`, updates);
  }

  // 🔹 Filtrer les donations
  filterDonations(categorie?: string, region?: string, statut?: string): Observable<Donation[]> {
    let params = new HttpParams();
    
    if (categorie) params = params.set('categorie', categorie);
    if (region) params = params.set('region', region);
    if (statut) params = params.set('statut', statut);
    
    return this.http.get<Donation[]>(`${this.apiUrl}/filtrer`, { params });
  }

  // 🔹 Obtenir le label de la catégorie
  getCategoryLabel(categorie: string): string {
    const labels: { [key: string]: string } = {
      'NOURRITURE': 'Nourriture',
      'LOGEMENT': 'Logement',
      'ARGENT': 'Argent',
      'VETEMENT': 'Vêtements',
      'EDUCATION': 'Éducation',
      'SANTE': 'Santé'
    };
    return labels[categorie] || categorie;
  }

  // 🔹 Obtenir l'enum à partir d'une string
  getCategorieEnum(categorie: string): DonationCategorie {
    return DonationCategorie[categorie as keyof typeof DonationCategorie] || DonationCategorie.LOGEMENT;
  }

  // 🔹 Obtenir le label du statut
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'EN_ATTENTE': 'En attente',
      'ACCEPTEE': 'Acceptée',
      'REFUSEE': 'Refusée',
      'EN_COURS': 'En cours',
      'TERMINEE': 'Terminée'
    };
    return labels[status] || status;
  }

  // 🔹 Convertir une catégorie en string pour l'affichage
  categorieToString(categorie: DonationCategorie): string {
    return categorie.toString();
  }

  // 🔹 Vérifier si une string est une catégorie valide
  isValidCategorie(categorie: string): boolean {
    return Object.values(DonationCategorie).includes(categorie as DonationCategorie);
  }
}