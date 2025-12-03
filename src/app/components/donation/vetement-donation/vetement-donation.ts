// src/app/components/donation/vetement-donation/vetement-donation.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { FileService } from '../../../services/file';
import { DonationService, DonationRequest, DonationCategorie } from '../../../services/donation';
import { KeycloakService } from '../../../services/keycloak';

@Component({
  selector: 'app-vetement-donation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vetement-donation.html',
  styleUrls: ['./vetement-donation.css']
})
export class VetementDonationComponent {

  postId: string = '';

  donationRequest: DonationRequest = {
    postId: '',
    donorId: '',
    categorie: 'VETEMENT',
    region: '',
    details: '',
    images: []
  };

  vetementData = {
    typeVetement: '',
    taille: '',
    etat: '',
    quantite: '',
    saison: '',
    ageCible: '',
    marque: '',
    couleur: ''
  };

  selectedFiles: File[] = [];
  previews: string[] = [];
  isSubmitting = false;

  regions = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  typesVetement = ['Homme', 'Femme', 'Enfant', 'Mixte', 'Bébé'];
  etats = ['Neuf (avec étiquette)', 'Très bon état', 'Bon état', 'Usé mais portable'];
  saisons = ['Été', 'Hiver', 'Printemps/Automne', 'Toutes saisons'];
  ages = ['Adulte', 'Adolescent', 'Enfant (6-12 ans)', 'Enfant (3-6 ans)', 'Bébé'];
  tailles = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

  constructor(
    public donationService: DonationService,
    public fileService: FileService,
    public keycloakService: KeycloakService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.postId = params['postId'] || params['id'];
      
      if (!this.postId) {
        alert("❌ Erreur : Aucun post spécifié !");
        this.router.navigate(['/posts']);
        return;
      }
      
      this.donationRequest.postId = this.postId;
      this.donationRequest.donorId = this.keycloakService.getUserId();
    });
  }

  onFileSelected(event: any): void {
    if (!event.target.files) return;

    const files: File[] = Array.from(event.target.files as FileList);

    files.forEach((file) => {
      const validation = this.fileService.validateImage(file);

      if (validation.valid) {
        this.selectedFiles.push(file);

        this.fileService.previewImage(file).then(preview => {
          this.previews.push(preview);
        });

      } else {
        alert(validation.message);
      }
    });
  }

  removeImage(index: number): void {
    this.selectedFiles.splice(index, 1);
    this.previews.splice(index, 1);
  }

  buildDetails(): string {
    return this.donationRequest.details;
  }

  // ✅ CORRIGÉ
  submitDonation(): void {
    if (!this.postId) {
      alert("❌ Erreur : Vous devez être sur un post spécifique !");
      return;
    }

    if (!this.donationRequest.region || !this.donationRequest.details) {
      alert("Veuillez remplir tous les champs obligatoires !");
      return;
    }

    const details = this.buildDetails();

    const donationToSend: DonationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: DonationCategorie.VETEMENT.toString(),
      region: this.donationRequest.region,
      details: details,
      images: this.donationRequest.images,
      champsSpecifiques: {  // ⬅️ AJOUT DES CHAMPS SPÉCIFIQUES
        typeVetement: this.vetementData.typeVetement,
        taille: this.vetementData.taille,
        etat: this.vetementData.etat,
        quantite: this.vetementData.quantite,
        saison: this.vetementData.saison,
        ageCible: this.vetementData.ageCible,
        marque: this.vetementData.marque,
        couleur: this.vetementData.couleur
      }
    };

    console.log("=== DONATION VÊTEMENT ===");
    console.log("Champs spécifiques:", donationToSend.champsSpecifiques);

    this.isSubmitting = true;

    if (this.selectedFiles.length > 0) {
      this.fileService.uploadMultipleImages(this.selectedFiles).subscribe({
        next: (urls) => {
          donationToSend.images = urls;
          this.saveDonation(donationToSend);
        },
        error: (error) => {
          this.isSubmitting = false;
          alert("Erreur lors de l'upload des images.");
        }
      });
    } else {
      this.saveDonation(donationToSend);
    }
  }

  saveDonation(donation: DonationRequest): void {
    this.donationService.createDonation(donation).subscribe({
      next: (response) => {
        alert("✅ Votre offre de vêtements a été envoyée avec succès !");
        this.resetForm();
        this.isSubmitting = false;
        this.router.navigate(['/posts']);
      },
      error: (err) => {
        alert("Erreur lors de la création de la donation.");
        this.isSubmitting = false;
      }
    });
  }

  resetForm(): void {
    this.donationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: 'VETEMENT',
      region: '',
      details: '',
      images: []
    };

    this.vetementData = {
      typeVetement: '',
      taille: '',
      etat: '',
      quantite: '',
      saison: '',
      ageCible: '',
      marque: '',
      couleur: ''
    };

    this.selectedFiles = [];
    this.previews = [];
  }
}