import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { KeycloakService } from '../../services/keycloak';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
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

        // 🔥 CORRECTION : Redirection en fonction du rôle
        this.redirectBasedOnRole(token);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.error = 'Identifiant ou mot de passe incorrect';
      }
    });
  }

  // 🔥 CORRECTION : Utiliser la bonne route '/admin'
  private redirectBasedOnRole(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const roles = payload.realm_access?.roles || [];
      
      console.log('🎯 Rôles détectés:', roles);
      console.log('👤 Username:', payload.preferred_username);

      // 🔥 CORRECTION : Utiliser '/admin' au lieu de '/admin-dashboard'
      if (roles.includes('ADMIN') || roles.includes('admin')) {
        console.log('🚀 Admin détecté - redirection vers /admin');
        this.router.navigate(['/admin']);
      } else if (roles.includes('NEEDY') || roles.includes('needy')) {
        console.log('👤 Needy détecté - redirection vers demande');
        this.router.navigate(['/demande']);
      } else {
        console.log('🔀 Autre rôle - redirection vers accueil');
        this.router.navigate(['/home']);
      }
    } catch (error) {
      console.error('❌ Erreur analyse des rôles:', error);
      // Redirection par défaut en cas d'erreur
      this.router.navigate(['/home']);
    }
  }
}