import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DemandeService } from '../services/demande';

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
  imagePreviews: string[] = []; // Miniatures

  constructor(private demandeService: DemandeService) {}

  // 📌 Gestion des images
  onImagesSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.images.push(...files);

    // Créer les miniatures
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreviews.push(e.target.result); // URL de l'image
      };
      reader.readAsDataURL(file);
    }
  }

  // 📌 Gestion des vidéos
  onVideosSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.videos.push(...files);
  }

  // 📌 Supprimer une image
  supprimerImage(index: number): void {
    this.images.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  // 📌 Supprimer une vidéo
  supprimerVideo(index: number): void {
    this.videos.splice(index, 1);
  }

  // 📌 Ajouter une demande
  ajouterDemande(): void {
    if (!this.nouvelleDemande.contenu || !this.nouvelleDemande.typeDemande) {
      alert('Veuillez remplir tous les champs !');
      return;
    }

    const userId = localStorage.getItem('userId');
    if (!userId) {
      alert('Utilisateur non connecté !');
      return;
    }

    this.demandeService
      .ajouterDemande(this.nouvelleDemande, this.images, this.videos, userId)
      .subscribe({
        next: () => {
          alert('Demande ajoutée avec succès !');
          this.nouvelleDemande = { contenu: '', typeDemande: '' };
          this.images = [];
          this.videos = [];
          this.imagePreviews = [];
        },
        error: (err) => alert('Erreur : ' + err.error?.error || err.message)
      });
  }
}
