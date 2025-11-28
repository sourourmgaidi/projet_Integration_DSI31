import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { KeycloakService } from '../services/keycloak';
import { ProfileService, UserProfile, UserStats } from '../services/profile';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  @ViewChild('photoInput') photoInput!: ElementRef<HTMLInputElement>;

  profile: UserProfile | null = null;
  stats: UserStats | null = null;
  isLoading = true;
  errorMessage = '';
  editMode = false;
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  // Champs d'édition
  editFirstName = '';
  editLastName = '';
  editEmail = '';

  // Variables pour le changement de mot de passe
  showPasswordModal = false;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  isChangingPassword = false;
  passwordMessage = '';

  constructor(
    private keycloakService: KeycloakService,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('🎯 ProfileComponent initialisé');
    this.loadUserData();
  }

  // Méthode pour ouvrir le sélecteur de fichiers
  openFileSelector(): void {
    if (this.photoInput) {
      this.photoInput.nativeElement.click();
    }
  }

  // Ouvrir le modal de changement de mot de passe
  openPasswordModal(): void {
    this.showPasswordModal = true;
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordMessage = '';
    this.cdr.detectChanges();
  }

  // Fermer le modal de changement de mot de passe
  closePasswordModal(): void {
    this.showPasswordModal = false;
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordMessage = '';
    this.cdr.detectChanges();
  }

  // Changer le mot de passe
  changePassword(): void {
    // Validation
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.passwordMessage = 'Veuillez remplir tous les champs';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordMessage = 'Les mots de passe ne correspondent pas';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordMessage = 'Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    this.isChangingPassword = true;
    this.passwordMessage = '';

    this.keycloakService.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: () => {
        this.passwordMessage = '✅ Mot de passe changé avec succès!';
        this.isChangingPassword = false;
        
        // Fermer le modal après 2 secondes
        setTimeout(() => {
          this.closePasswordModal();
        }, 2000);
        
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('❌ Erreur changement mot de passe:', error);
        this.passwordMessage = error.message || 'Erreur lors du changement de mot de passe';
        this.isChangingPassword = false;
        this.cdr.detectChanges();
      }
    });
  }

  // 🔥 CORRECTION : Méthode pour la réinitialisation de mot de passe
  forgotPassword(): void {
    // 🔥 SOLUTION : Redirection directe vers Keycloak
    this.redirectToKeycloakReset();
  }

  // 🔥 NOUVELLE MÉTHODE : Redirection vers Keycloak
  private redirectToKeycloakReset(): void {
    const keycloakUrl = 'http://localhost:8080';
    const realm = 'projet-integration';
    const clientId = 'angular-client';
    const redirectUri = encodeURIComponent('http://localhost:4200');
    
    // URL de réinitialisation de mot de passe Keycloak
    const resetUrl = `${keycloakUrl}/realms/${realm}/login-actions/reset-credentials?client_id=${clientId}&redirect_uri=${redirectUri}`;
    
    console.log('🔗 Redirection vers Keycloak:', resetUrl);
    
    // Ouvrir dans un nouvel onglet
    window.open(resetUrl, '_blank');
    
    this.errorMessage = '📧 Page de réinitialisation ouverte dans un nouvel onglet. Suivez les instructions.';
    this.cdr.detectChanges();
  }

  // 🔥 CORRECTION AMÉLIORÉE : Gestion des erreurs avec fallback
  forgotPasswordWithFallback(): void {
    if (!this.profile?.email) {
      this.errorMessage = 'Email non disponible';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.keycloakService.forgotPassword(this.profile.email).subscribe({
      next: (response: any) => {
        console.log('✅ Réponse du serveur:', response);
        
        if (response.status === 'SUCCESS') {
          this.errorMessage = '📧 ' + response.message;
        } else if (response.status === 'REDIRECT' && response.reset_url) {
          // Redirection vers Keycloak
          window.open(response.reset_url, '_blank');
          this.errorMessage = '📧 Redirection vers la page de réinitialisation...';
        } else if (response.manual_url) {
          this.errorMessage = '📧 ' + response.message;
          // Proposer la redirection
          setTimeout(() => {
            if (confirm('Voulez-vous être redirigé vers la page de réinitialisation ?')) {
              window.open(response.manual_url, '_blank');
            }
          }, 1000);
        } else {
          this.errorMessage = '📧 ' + (response.message || 'Demande envoyée');
        }
        
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('❌ Erreur serveur:', error);
        
        // 🔥 FALLBACK : En cas d'erreur, rediriger directement vers Keycloak
        this.errorMessage = '❌ Service temporairement indisponible. Redirection...';
        
        setTimeout(() => {
          this.redirectToKeycloakReset();
        }, 1000);
        
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Méthodes existantes
  loadUserData() {
    console.log('🔄 Début du chargement des données');
    this.isLoading = true;
    this.errorMessage = '';
    this.profile = null;
    this.stats = null;

    if (!this.keycloakService.isLoggedIn()) {
      console.log('❌ Utilisateur non connecté');
      this.errorMessage = 'Vous devez être connecté pour voir votre profil';
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }

    this.profileService.getMyProfile().subscribe({
      next: (profile: UserProfile) => {
        console.log('✅ Profil chargé:', profile);
        this.profile = { ...profile };
        this.loadStats();
      },
      error: (error: any) => {
        console.error('❌ Erreur chargement profil:', error);
        this.errorMessage = 'Erreur lors du chargement du profil';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadStats() {
    this.profileService.getUserStats().subscribe({
      next: (stats: UserStats) => {
        console.log('✅ Statistiques chargées:', stats);
        this.stats = { ...stats };
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('❌ Erreur chargement stats:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  logout() {
    this.keycloakService.logout();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      console.log('📸 Fichier sélectionné:', file);
      
      if (!file.type.match('image.*')) {
        this.errorMessage = 'Veuillez sélectionner une image valide';
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'L\'image ne doit pas dépasser 5MB';
        return;
      }
      
      this.selectedFile = file;
      this.errorMessage = '';
      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  updateProfilePhoto(): void {
    if (!this.selectedFile) return;

    this.isLoading = true;
    this.profileService.updateProfilePhoto(this.selectedFile).subscribe({
      next: (updatedProfile: UserProfile) => {
        console.log('✅ Photo mise à jour:', updatedProfile);
        
        // Si le backend retourne un chemin de fichier mais pas Base64
        // et que nous avons une prévisualisation, l'utiliser
        if (updatedProfile.photoUrl && 
            !updatedProfile.photoUrl.startsWith('data:image') && 
            this.imagePreview) {
          console.log('🔄 Remplacement par prévisualisation Base64');
          updatedProfile.photoUrl = this.imagePreview;
        }
        
        this.profile = updatedProfile;
        this.selectedFile = null;
        this.imagePreview = null;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('❌ Erreur mise à jour photo:', error);
        this.errorMessage = 'Erreur lors du changement de photo';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelPhotoSelection(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.errorMessage = '';
    this.cdr.detectChanges();
  }

  toggleEditMode() {
    if (this.editMode) {
      this.editMode = false;
    } else {
      this.editMode = true;
      this.editFirstName = this.profile?.firstName || '';
      this.editLastName = this.profile?.lastName || '';
      this.editEmail = this.profile?.email || '';
    }
    this.cdr.detectChanges();
  }

  saveProfile() {
    if (!this.profile) return;

    this.isLoading = true;
    
    const profileData = {
      firstName: this.editFirstName,
      lastName: this.editLastName,
      email: this.editEmail
    };

    this.profileService.updateProfile(profileData).subscribe({
      next: (updatedProfile: UserProfile) => {
        console.log('✅ Profil mis à jour:', updatedProfile);
        this.profile = updatedProfile;
        this.editMode = false;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('❌ Erreur mise à jour:', error);
        this.errorMessage = 'Erreur lors de la mise à jour';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getRoleClass(): string {
    if (!this.profile) return 'role-default';
    
    switch (this.profile.role) {
      case 'NEEDY': return 'role-needy';
      case 'DONNATEUR': return 'role-donateur';
      case 'ASSOCIATION': return 'role-association';
      case 'ADMIN': return 'role-admin';
      default: return 'role-default';
    }
  }

  getRoleDisplayName(role: string): string {
    switch (role) {
      case 'NEEDY': return 'Demandeur';
      case 'DONNATEUR': return 'Donateur';
      case 'ASSOCIATION': return 'Association';
      case 'ADMIN': return 'Administrateur';
      default: return role;
    }
  }

  getProfileImageUrl(): string {
    if (!this.profile?.photoUrl) {
      return '';
    }
    
    const photoUrl = this.profile.photoUrl;
    
    // Si c'est déjà une URL Base64, la retourner telle quelle
    if (photoUrl.startsWith('data:image')) {
      return photoUrl;
    }
    
    // Si c'est une URL HTTP complète, la retourner
    if (photoUrl.startsWith('http')) {
      return photoUrl;
    }
    
    // Si c'est un chemin relatif, essayer de le résoudre
    if (photoUrl.startsWith('/')) {
      return `http://localhost:8081${photoUrl}`;
    }
    
    // Par défaut
    return `http://localhost:8081/${photoUrl}`;
  }

  // Naviguer vers la page de réinitialisation dédiée
  goToResetPassword(): void {
    this.router.navigate(['/reset-password']);
  }
}