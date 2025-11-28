import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { KeycloakService } from '../../services/keycloak';

@Component({
  selector: 'app-inscription',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inscription.html',
  styleUrls: ['./inscription.css']
})
export class Inscription {

  firstName = '';
  lastName = '';
  identifiant = '';
  email = '';
  password = '';
  role: 'NEEDY' | 'DONNATEUR' | 'ASSOCIATION' = 'NEEDY';

  roles = ['NEEDY', 'DONNATEUR', 'ASSOCIATION'];

  constructor(
    private keycloak: KeycloakService,
    private router: Router
  ) {}

  goToHome() {
  // Utilisez Router pour naviguer vers la page d'accueil
  this.router.navigate(['/home']);
}
  register() {
    // Valider les champs obligatoires
    if (!this.firstName || !this.lastName || !this.identifiant || !this.email || !this.password) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const userDto = {
      username: this.identifiant, // Bien mapper identifiant vers username
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      role: this.role,
      identifiant: this.identifiant // Garder identifiant aussi si nécessaire
    };

    this.keycloak.registerUser(userDto).subscribe({
      next: () => {
        alert('Inscription réussie !');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Erreur inscription:', err);
        if (err.status === 409) {
          alert('Erreur : un utilisateur avec cet identifiant ou email existe déjà');
        } else {
          alert('Erreur lors de l\'inscription. Veuillez réessayer.');
        }
      }
    });
  }
}
