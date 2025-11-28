import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { KeycloakService } from './services/keycloak';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  protected readonly title = signal('Charity');

  constructor(private keycloakService: KeycloakService) {}

  ngOnInit(): void {
    this.initKeycloak();
  }

  // Vérifie si l'utilisateur est déjà connecté
  private async initKeycloak() {
    try {
      const authenticated = await this.keycloakService.init();
      console.log('Keycloak ready, authenticated:', authenticated);
    } catch (error) {
      console.error('Keycloak init failed', error);
    }
  }

  logout() {
    this.keycloakService.logout();
  }

  isLoggedIn(): boolean {
    return this.keycloakService.isLoggedIn();
  }
}
