import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { DonationService, DonationRequest, DonationCategorie } from '../../../services/donation';
import { KeycloakService } from '../../../services/keycloak';

@Component({
  selector: 'app-nourriture-donation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nourriture-donation.html',
  styleUrls: ['./nourriture-donation.css']
})
export class NourritureDonationComponent {

  postId: string = '';

  donationRequest: DonationRequest = {
    postId: '',
    donorId: '',
    categorie: 'NOURRITURE',
    region: '',
    details: '',
    images: [] // <-- AJOUTER un tableau vide pour images
  };

  isSubmitting = false;

  regions = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  nourritureDetails = {
    quantite: '',
    datePeremption: '',
    conditionnement: '',
    typeNourriture: ''
  };

  typesNourriture = [
    'Fruits & Légumes',
    'Céréales & Pâtes',
    'Produits laitiers',
    'Viande & Poisson',
    'Conserves',
    'Produits surgelés',
    'Bébé & Enfants',
    'Boulangerie',
    'Boissons',
    'Autre'
  ];

  constructor(
    public donationService: DonationService,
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

  buildDetails(): string {
    return this.donationRequest.details;
  }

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
      categorie: DonationCategorie.NOURRITURE.toString(),
      region: this.donationRequest.region,
      details: details,
      images: [], // <-- AJOUTER un tableau vide pour images
      champsSpecifiques: {
        quantite: this.nourritureDetails.quantite,
        datePeremption: this.nourritureDetails.datePeremption,
        conditionnement: this.nourritureDetails.conditionnement,
        typeNourriture: this.nourritureDetails.typeNourriture
      }
    };

    console.log("=== DONATION NOURRITURE ===");
    console.log("Champs spécifiques:", donationToSend.champsSpecifiques);

    this.isSubmitting = true;
    this.saveDonation(donationToSend);
  }

  saveDonation(donation: DonationRequest): void {
    this.donationService.createDonation(donation).subscribe({
      next: (response) => {
        alert("✅ Votre offre de nourriture a été envoyée avec succès !");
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
      categorie: 'NOURRITURE',
      region: '',
      details: '',
      images: [] // <-- AJOUTER un tableau vide pour images
    };

    this.nourritureDetails = {
      quantite: '',
      datePeremption: '',
      conditionnement: '',
      typeNourriture: ''
    };
  }
}