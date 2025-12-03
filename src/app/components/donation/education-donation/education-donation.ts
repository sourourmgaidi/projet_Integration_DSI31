import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { DonationService, DonationRequest, DonationCategorie } from '../../../services/donation';
import { KeycloakService } from '../../../services/keycloak';

@Component({
  selector: 'app-education-donation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './education-donation.html',
  styleUrls: ['./education-donation.css']
})
export class EducationDonationComponent {

  postId: string = '';

  donationRequest: DonationRequest = {
    postId: '',
    donorId: '',
    categorie: 'EDUCATION',
    region: '',
    details: '',
    images: []
  };

  educationData = {
    typeAide: '',
    niveau: '',
    matiere: '',
    duree: '',
    frequence: '',
    publicCible: '',
    budget: ''
  };

  isSubmitting = false;

  regions = [
    'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  typesAide = ['Matériel scolaire', 'Cours particuliers', 'Bourse d\'études', 'Fournitures', 'Livres', 'Ordinateur/Tablette'];
  niveaux = ['Primaire', 'Collège', 'Lycée', 'Université', 'Formation professionnelle'];
  matieres = ['Mathématiques', 'Français', 'Anglais', 'Sciences', 'Histoire-Géographie', 'Informatique', 'Autre'];
  frequences = ['Ponctuel (une fois)', 'Régulier (hebdomadaire)', 'Intensif (stage)'];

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
      
      console.log("✅ Donation request initialisée:", this.donationRequest);
    });
  }

  buildDetails(): string {
    let details = this.donationRequest.details;
    
    const infosEducation = [];
    
    if (this.educationData.typeAide) {
      infosEducation.push(`Type d'aide: ${this.educationData.typeAide}`);
    }
    
    if (this.educationData.niveau) {
      infosEducation.push(`Niveau: ${this.educationData.niveau}`);
    }
    
    if (this.educationData.matiere) {
      infosEducation.push(`Matière: ${this.educationData.matiere}`);
    }
    
    if (this.educationData.duree) {
      infosEducation.push(`Durée: ${this.educationData.duree}`);
    }
    
    if (this.educationData.frequence) {
      infosEducation.push(`Fréquence: ${this.educationData.frequence}`);
    }
    
    if (this.educationData.publicCible) {
      infosEducation.push(`Public cible: ${this.educationData.publicCible}`);
    }
    
    if (this.educationData.budget) {
      infosEducation.push(`Budget estimé: ${this.educationData.budget} DT`);
    }
    
    if (infosEducation.length > 0) {
      details += '\n\n' + infosEducation.join('\n');
    }
    
    return details;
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
      categorie: DonationCategorie.EDUCATION.toString(),
      region: this.donationRequest.region,
      details: details,
      images: [],
      champsSpecifiques: {
        typeAide: this.educationData.typeAide,
        niveau: this.educationData.niveau,
        matiere: this.educationData.matiere,
        duree: this.educationData.duree,
        frequence: this.educationData.frequence,
        publicCible: this.educationData.publicCible,
        budget: this.educationData.budget
      }
    };

    console.log("=== DONATION À ENVOYER ===");
    console.log("Champs spécifiques:", donationToSend.champsSpecifiques);
    console.log("JSON complet:", JSON.stringify(donationToSend));

    this.isSubmitting = true;
    this.saveDonation(donationToSend);
  }

  saveDonation(donation: DonationRequest): void {
    console.log('=== ENVOI AU BACKEND ===');
    console.log('Donation JSON:', JSON.stringify(donation, null, 2));
    
    this.donationService.createDonation(donation).subscribe({
      next: (response) => {
        console.log('✅ Donation créée avec succès:', response);
        alert("✅ Votre offre éducative a été envoyée avec succès !");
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

  resetForm(): void {
    this.donationRequest = {
      postId: this.postId,
      donorId: this.keycloakService.getUserId(),
      categorie: 'EDUCATION',
      region: '',
      details: '',
      images: []
    };

    this.educationData = {
      typeAide: '',
      niveau: '',
      matiere: '',
      duree: '',
      frequence: '',
      publicCible: '',
      budget: ''
    };
  }
}