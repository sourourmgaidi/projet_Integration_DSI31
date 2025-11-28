import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemandeService, Demande } from '../services/demande';
import { KeycloakService } from '../services/keycloak'; // Import ajouté

@Component({
  selector: 'app-demande',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './demande.html',
  styleUrls: ['./demande.css']
})
export class DemandeComponent {
  nouvelleDemande = { contenu: '', typeDemande: '' };
  images: File[] = [];
  videos: File[] = [];
  imagePreviews: string[] = [];

  constructor(
    private demandeService: DemandeService,
    private keycloakService: KeycloakService // Injection ajoutée
  ) {}

  // -------------------------------
  // GESTION DES IMAGES
  // -------------------------------
  onImagesSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.images.push(...files);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e: any) => this.imagePreviews.push(e.target.result);
      reader.readAsDataURL(file);
    });
  }

  // -------------------------------
  // GESTION DES VIDEOS
  // -------------------------------
  onVideosSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.videos.push(...files);
  }

  // -------------------------------
  // SUPPRIMER UNE IMAGE
  // -------------------------------
  supprimerImage(index: number): void {
    this.images.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  // -------------------------------
  // SUPPRIMER UNE VIDEO
  // -------------------------------
  supprimerVideo(index: number): void {
    this.videos.splice(index, 1);
  }

  // -------------------------------
  // EXTRAIRE LES RÔLES DU TOKEN
  // -------------------------------
  private getRolesFromToken(token: string): string[] {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const roles = payload?.realm_access?.roles || [];
      return roles;
    } catch (error) {
      console.error('Erreur lors du décodage du token', error);
      return [];
    }
  }

  // -------------------------------
  // AJOUTER UNE DEMANDE - CORRIGÉ
  // -------------------------------
  ajouterDemande(): void {
    if (!this.nouvelleDemande.contenu || !this.nouvelleDemande.typeDemande) {
      alert('Veuillez remplir tous les champs !');
      return;
    }

    // CORRECTION : Utiliser KeycloakService au lieu de localStorage
    if (!this.keycloakService.isLoggedIn()) {
      alert('Utilisateur non connecté !');
      return;
    }

    const token = this.keycloakService.getToken();
    
    if (!token) {
      alert('Token non disponible !');
      return;
    }

    console.log('Token utilisé pour la requête:', token);
    const roles = this.getRolesFromToken(token);
    console.log('Rôles extraits du token:', roles);

    if (!roles.includes('NEEDY')) {
      alert('L\'utilisateur n\'a pas le rôle NEEDY !');
      return;
    }

    // ✅ Appel avec le bon service
    this.demandeService
      .ajouterDemande(this.nouvelleDemande, this.images, this.videos)
      .subscribe({
        next: (demande: Demande) => {
          alert('Demande ajoutée avec succès !');
          this.nouvelleDemande = { contenu: '', typeDemande: '' };
          this.images = [];
          this.videos = [];
          this.imagePreviews = [];
        },
        error: (err) => {
          console.error('Erreur ajout avec fichiers', err);
          if (err.status === 401) {
            alert('Erreur d\'authentification. Token peut-être expiré.');
            this.keycloakService.logout(); // Déconnexion si token invalide
          } else {
            alert('Erreur : ' + (err.error?.message || err.message));
          }
        }
      });
  }
}