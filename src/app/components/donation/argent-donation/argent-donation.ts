import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { DonationService, DonationRequest, DonationCategorie } from '../../../services/donation';
import { KeycloakService } from '../../../services/keycloak';

@Component({
  selector: 'app-argent-donation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './argent-donation.html',
  styleUrls: ['./argent-donation.css']
})
export class ArgentDonationComponent {

  postId: string = '';

  donationRequest: DonationRequest = {
    postId: '',
    donorId: '',
    categorie: 'ARGENT',
    region: '',
    details: '',
    images: []
  };

  argentData = {
    montant: '',
    devise: 'TND',
    frequence: '',
    methodePaiement: '',
    destination: '',
    anonymat: false
  };

  isSubmitting = false;

  regions = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  devises = ['TND', 'EUR', 'USD'];
  frequences = ['Unique', 'Mensuel', 'Trimestriel', 'Semestriel', 'Annuel'];
  methodesPaiement = ['Espèces', 'Virement bancaire', 'Carte bancaire', 'Chèque', 'Mobile payment'];
  destinations = ['Achat de nourriture', 'Frais médicaux', 'Paiement de loyer', 'Frais scolaires', 'Achat de vêtements', 'Autre'];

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

    if (!this.donationRequest.region || !this.donationRequest.details || !this.argentData.montant) {
      alert("Veuillez remplir tous les champs obligatoires (région, description et montant) !");
      return;
    }

    const details = this.buildDetails();

    const donationToSend: DonationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: DonationCategorie.ARGENT.toString(),
      region: this.donationRequest.region,
      details: details,
      images: [],
      champsSpecifiques: {
        montant: this.argentData.montant,
        devise: this.argentData.devise,
        frequence: this.argentData.frequence,
        methodePaiement: this.argentData.methodePaiement,
        destination: this.argentData.destination,
        anonymat: this.argentData.anonymat
      }
    };

    console.log("=== DONATION ARGENT ===");
    console.log("Champs spécifiques:", donationToSend.champsSpecifiques);

    this.isSubmitting = true;
    this.saveDonation(donationToSend);
  }

  saveDonation(donation: DonationRequest): void {
    this.donationService.createDonation(donation).subscribe({
      next: (response) => {
        alert("✅ Votre don financier a été envoyé avec succès !");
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
      categorie: 'ARGENT',
      region: '',
      details: '',
      images: []
    };

    this.argentData = {
      montant: '',
      devise: 'TND',
      frequence: '',
      methodePaiement: '',
      destination: '',
      anonymat: false
    };
  }
}