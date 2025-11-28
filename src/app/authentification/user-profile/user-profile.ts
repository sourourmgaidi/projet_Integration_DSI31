import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { KeycloakService } from '../../services/keycloak';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-profile.html',
  styleUrls: ['./user-profile.css'],
})
export class UserProfile {
  profileForm: FormGroup;
  successMessage = signal('');
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private keycloak: KeycloakService
  ) {
    // Définir le formulaire
    this.profileForm = this.fb.group({
      id: [''], // Pour stocker l’ID MongoDB de l’utilisateur
      identifiant: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      firstName: [''],
      lastName: [''],
      photoUrl: [''],
    });

    this.loadUserProfile();
  }

  // Charger les infos de l'utilisateur depuis Keycloak + backend
  loadUserProfile() {
    const email = this.keycloak.getEmail(); // Récupération de l’email depuis le token
    if (!email) {
      this.errorMessage.set('Utilisateur non connecté');
      return;
    }

    this.http.get<any>(`http://localhost:8081/api/users/email/${email}`).subscribe({
      next: (user) => {
        if (user) {
          this.profileForm.patchValue(user);
        } else {
          this.errorMessage.set('Profil introuvable');
        }
      },
      error: (err) => this.errorMessage.set('Impossible de charger le profil'),
    });
  }

  // Sauvegarder les modifications
  saveProfile() {
    const userId = this.profileForm.value.id; 
    if (!userId) {
      this.errorMessage.set('ID utilisateur manquant');
      return;
    }

    this.http.put<any>(`http://localhost:8081/api/users/${userId}/profil`, this.profileForm.value)
      .subscribe({
        next: (updatedUser) => this.successMessage.set('Profil mis à jour avec succès !'),
        error: (err) => this.errorMessage.set('Erreur lors de la mise à jour'),
      });
  }
}
