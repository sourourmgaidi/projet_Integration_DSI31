// src/app/components/donation/sante-donation/sante-donation.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { DonationService, DonationRequest, DonationCategorie } from '../../../services/donation';
import { KeycloakService } from '../../../services/keycloak';

@Component({
  selector: 'app-sante-donation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sante-donation.html',
  styleUrls: ['./sante-donation.css']
})
export class SanteDonationComponent {

  postId: string = '';

  donationRequest: DonationRequest = {
    postId: '',
    donorId: '',
    categorie: 'SANTE',
    region: '',
    details: '',
    images: [] // ⬅️ Toujours un tableau vide
  };

  // Champs spécifiques à la santé
  santeData = {
    typeAide: '', // Consultation, Médicaments, Examens, Hospitalisation
    specialite: '', // Généraliste, Pédiatrie, Chirurgie, etc.
    urgence: '', // Urgent, Non urgent
    dureeTraitement: '',
    budgetEstime: '',
    hopitalPrefere: ''
  };

  isSubmitting = false;

  regions = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  typesAide = ['Consultation médicale', 'Médicaments', 'Examens médicaux', 'Hospitalisation', 'Chirurgie', 'Rééducation', 'Équipement médical'];
  specialites = ['Médecine générale', 'Pédiatrie', 'Chirurgie', 'Cardiologie', 'Ophtalmologie', 'Dentaire', 'Gynécologie', 'Autre'];
  urgences = ['Urgent (moins de 48h)', 'Semi-urgent (1 semaine)', 'Non urgent (programmable)'];

  constructor(
    public donationService: DonationService,
    public keycloakService: KeycloakService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // RÉCUPÉRER LE POST ID DEPUIS L'URL
    this.route.params.subscribe(params => {
      this.postId = params['postId'] || params['id'];
      
      if (!this.postId) {
        alert("❌ Erreur : Aucun post spécifié !");
        this.router.navigate(['/posts']);
        return;
      }
      
      console.log("✅ Post ID récupéré:", this.postId);
      
      // INITIALISER LA DONATION AVEC LE POST ID
      this.donationRequest.postId = this.postId;
      this.donationRequest.donorId = this.keycloakService.getUserId();
      
      console.log("✅ Donation request initialisée:", this.donationRequest);
    });
  }

  // Supprimer les méthodes de gestion de fichiers
  // onFileSelected et removeImage ne sont plus nécessaires

  // Construire les détails généraux (sans les détails spécifiques)
  buildDetails(): string {
    return this.donationRequest.details;
  }

  // ------------------------------------
  //  SOUMISSION DONATION - CORRIGÉ SANS IMAGES
  // ------------------------------------
  submitDonation(): void {
    // VÉRIFIER QU'ON A UN POST ID
    if (!this.postId) {
      alert("❌ Erreur : Vous devez être sur un post spécifique !");
      return;
    }

    if (!this.donationRequest.region || !this.donationRequest.details) {
      alert("Veuillez remplir tous les champs obligatoires !");
      return;
    }

    // Construire les détails généraux
    const details = this.buildDetails();

    // ✅ CORRIGÉ: Sans images
    const donationToSend: DonationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: DonationCategorie.SANTE.toString(),
      region: this.donationRequest.region,
      details: details,
      images: [], // ⬅️ Tableau vide
      champsSpecifiques: {
        typeAide: this.santeData.typeAide,
        specialite: this.santeData.specialite,
        urgence: this.santeData.urgence,
        dureeTraitement: this.santeData.dureeTraitement,
        budgetEstime: this.santeData.budgetEstime,
        hopitalPrefere: this.santeData.hopitalPrefere
      }
    };

    console.log("=== DONATION SANTÉ À ENVOYER ===");
    console.log("postId:", donationToSend.postId);
    console.log("donorId:", donationToSend.donorId);
    console.log("categorie:", donationToSend.categorie);
    console.log("region:", donationToSend.region);
    console.log("champsSpecifiques:", donationToSend.champsSpecifiques);
    console.log("images:", donationToSend.images); // Devrait être []
    console.log("JSON complet:", JSON.stringify(donationToSend));

    this.isSubmitting = true;

    // ⬅️ PAS D'UPLOAD D'IMAGES
    this.saveDonation(donationToSend);
  }

  // ------------------------------------
  //  SAUVEGARDER LA DONATION
  // ------------------------------------
  saveDonation(donation: DonationRequest): void {
    console.log('=== ENVOI AU BACKEND ===');
    console.log('URL: http://localhost:8081/donations');
    console.log('Donation JSON:', JSON.stringify(donation, null, 2));
    
    this.donationService.createDonation(donation).subscribe({
      next: (response) => {
        console.log('✅ Donation créée avec succès:', response);
        alert("✅ Votre aide médicale a été envoyée avec succès !");
        this.resetForm();
        this.isSubmitting = false;
        this.router.navigate(['/posts']);
      },
      error: (err) => {
        console.error('❌ Erreur création donation:', err);
        
        let errorMessage = "Erreur lors de la création de la donation.";
        
        if (err.error) {
          console.log('Détails de l\'erreur:', err.error);
          
          if (err.error.message) {
            errorMessage = err.error.message;
          } else if (err.error.error) {
            errorMessage = err.error.error;
          } else if (typeof err.error === 'string') {
            errorMessage = err.error;
          }
        }
        
        console.log('Message d\'erreur final:', errorMessage);
        alert("❌ " + errorMessage);
        this.isSubmitting = false;
      }
    });
  }

  // ------------------------------------
  //  RÉINITIALISER LE FORMULAIRE
  // ------------------------------------
  resetForm(): void {
    this.donationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: 'SANTE',
      region: '',
      details: '',
      images: [] // ⬅️ Tableau vide
    };

    this.santeData = {
      typeAide: '',
      specialite: '',
      urgence: '',
      dureeTraitement: '',
      budgetEstime: '',
      hopitalPrefere: ''
    };

    this.isSubmitting = false;
  }
}