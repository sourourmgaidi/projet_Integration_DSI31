import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { KeycloakService } from '../../services/keycloak';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  username: string = '';
  password: string = '';
  error: string = '';

  constructor(
    private keycloak: KeycloakService,
    private router: Router
  ) {}
  goToHome() {
  // Utilisez Router pour naviguer vers la page d'accueil
  this.router.navigate(['/home']);
}

  login() {
    this.keycloak.login(this.username, this.password).subscribe({
      next: (res) => {

        // 🔹 Récupérer le token
        const token = res.access_token;

        // 🔹 Sauvegarder le token
        this.keycloak.setToken(token);

        // 🔹 Décoder le token
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.sub;

        // 🔹 Stocker l'ID utilisateur
        localStorage.setItem('userId', userId);

        console.log("USER ID :", userId);

        // 🔹 Redirection
        this.router.navigate(['/demande']);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.error = 'Identifiant ou mot de passe incorrect';
      }
    });
  }
}
