import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { DonationService, DonationRequest, DonationCategorie } from '../../../services/donation';
import { KeycloakService } from '../../../services/keycloak';

@Component({
  selector: 'app-logement-donation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './logement-donation.html',
  styleUrls: ['./logement-donation.css']
})
export class LogementDonationComponent {

  postId: string = '';

  donationRequest: DonationRequest = {
    postId: '',
    donorId: '',
    categorie: 'LOGEMENT',
    region: '',
    details: '',
    images: []
  };

  // Champs spécifiques au logement
  logementData = {
    typeLogement: '',
    superficie: '',
    nombrePieces: '',
    dureeDisponibilite: '',
    equipements: '',
    adresse: '',
    etage: '',
    ascenseur: false,
    parking: false
  };

  isSubmitting = false;

  regions = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  typesLogement = ['Maison', 'Appartement', 'Studio', 'Chambre', 'Villa', 'Duplex'];
  durees = ['1-7 jours', '1-4 semaines', '1-3 mois', '+3 mois'];
  equipementsList = ['Meublé', 'Cuisine équipée', 'Climatisation', 'Chauffage', 'Internet', 'Machine à laver'];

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
      
      console.log("✅ Post ID récupéré:", this.postId);
      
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
      categorie: DonationCategorie.LOGEMENT.toString(),
      region: this.donationRequest.region,
      details: details,
      images: [],
      champsSpecifiques: {
        typeLogement: this.logementData.typeLogement,
        superficie: this.logementData.superficie,
        nombrePieces: this.logementData.nombrePieces,
        dureeDisponibilite: this.logementData.dureeDisponibilite,
        equipements: this.logementData.equipements,
        adresse: this.logementData.adresse,
        etage: this.logementData.etage,
        ascenseur: this.logementData.ascenseur,
        parking: this.logementData.parking
      }
    };

    console.log("=== DONATION À ENVOYER ===");
    console.log("Champs spécifiques:", donationToSend.champsSpecifiques);
    console.log("JSON:", JSON.stringify(donationToSend));

    this.isSubmitting = true;
    this.saveDonation(donationToSend);
  }

  saveDonation(donation: DonationRequest): void {
    this.donationService.createDonation(donation).subscribe({
      next: (response) => {
        alert("✅ Votre offre de logement a été envoyée avec succès !");
        this.resetForm();
        this.isSubmitting = false;
        this.router.navigate(['/posts']);
      },
      error: (err) => {
        console.error('❌ Erreur création donation:', err);
        alert("Erreur lors de la création de la donation.");
        this.isSubmitting = false;
      }
    });
  }

  resetForm(): void {
    this.donationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: 'LOGEMENT',
      region: '',
      details: '',
      images: []
    };

    this.logementData = {
      typeLogement: '',
      superficie: '',
      nombrePieces: '',
      dureeDisponibilite: '',
      equipements: '',
      adresse: '',
      etage: '',
      ascenseur: false,
      parking: false
    };
  }
}