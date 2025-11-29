import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DemandeService, Demande } from '../services/demande';
import { KeycloakService } from '../services/keycloak';

@Component({
  selector: 'app-mes-demandes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mes-demandes.html',
  styleUrls: ['./mes-demandes.css']
})
export class MesDemandesComponent implements OnInit {
  mesDemandes: Demande[] = [];
  demandeEnModification: Demande | null = null;
  modificationEnCours = false;
  chargementEnCours = true;
  erreurChargement = '';

  // Variables pour la modification
  demandeModifiee = { contenu: '', typeDemande: '' };
  nouvellesImages: File[] = [];
  nouvellesVideos: File[] = [];
  imagePreviews: string[] = [];

  constructor(
    private demandeService: DemandeService,
    private keycloakService: KeycloakService,
    private router: Router,
    private cdr: ChangeDetectorRef // ← IMPORTANT: Ajoutez cette ligne
  ) {}

  ngOnInit(): void {
    console.log('🎬 MesDemandesComponent initialisé');
    this.chargerMesDemandes();
  }

  // -------------------------------
  // CHARGER MES DEMANDES - CORRIGÉ
  // -------------------------------
  chargerMesDemandes(): void {
    console.log('🔄 Début chargement mes demandes...');
    this.chargementEnCours = true;
    this.erreurChargement = '';
    
    // Force un changement de détection immédiat
    this.cdr.detectChanges();
    
    this.demandeService.getMesDemandes().subscribe({
      next: (demandes) => {
        console.log('✅ Données reçues dans composant:', demandes);
        console.log('📊 Nombre de demandes:', demandes.length);
        
        // CORRECTION : Assigne directement le tableau
        this.mesDemandes = demandes;
        this.chargementEnCours = false;
        
        // FORCE la détection de changement
        this.cdr.detectChanges();
        console.log('🏁 Chargement terminé, chargementEnCours =', this.chargementEnCours);
        console.log('🔁 Détection de changement forcée');
      },
      error: (err) => {
        console.error('❌ Erreur dans composant:', err);
        this.erreurChargement = err.message || 'Erreur lors du chargement de vos demandes';
        this.chargementEnCours = false;
        this.mesDemandes = [];
        
        // Force la détection de changement en cas d'erreur aussi
        this.cdr.detectChanges();
        console.log('🏁 Erreur traitée, chargementEnCours =', this.chargementEnCours);
      }
    });
  }

  // -------------------------------
  // DÉMARRER LA MODIFICATION
  // -------------------------------
 demarrerModification(demande: Demande): void {
  console.log('🔄 Démarrage modification pour demande:', demande.id);
  console.log('📋 Données de la demande:', demande);
  
  if (!this.modificationAutorisee(demande)) {
    console.log('❌ Modification non autorisée - demande traitée');
    alert('Impossible de modifier une demande déjà traitée (Statut: ' + this.getStatutText(demande.etat!) + ')');
    return;
  }
  
  this.demandeEnModification = { ...demande };
  this.demandeModifiee = {
    contenu: demande.contenu,
    typeDemande: demande.typeDemande
  };
  this.modificationEnCours = true;
  this.nouvellesImages = [];
  this.nouvellesVideos = [];
  this.imagePreviews = [];
  
  console.log('✅ Modal configurée:', {
    modificationEnCours: this.modificationEnCours,
    demandeEnModification: this.demandeEnModification,
    demandeModifiee: this.demandeModifiee
  });
  
  this.cdr.detectChanges();
}

  // -------------------------------
  // ANNULER LA MODIFICATION
  // -------------------------------
  annulerModification(): void {
    this.demandeEnModification = null;
    this.modificationEnCours = false;
    this.nouvellesImages = [];
    this.nouvellesVideos = [];
    this.imagePreviews = [];
    this.demandeModifiee = { contenu: '', typeDemande: '' };
    
    this.cdr.detectChanges();
  }

  // -------------------------------
  // GESTION DES NOUVELLES IMAGES
  // -------------------------------
  onNouvellesImagesSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.nouvellesImages.push(...files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreviews.push(e.target.result);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });
  }

  // -------------------------------
  // GESTION DES NOUVELLES VIDEOS
  // -------------------------------
  onNouvellesVideosSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.nouvellesVideos.push(...files);
    this.cdr.detectChanges();
  }

  // -------------------------------
  // SUPPRIMER UNE NOUVELLE IMAGE
  // -------------------------------
  supprimerNouvelleImage(index: number): void {
    this.nouvellesImages.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.cdr.detectChanges();
  }
  // Dans MesDemandesComponent - ajoutez ces méthodes

// Debug complet des permissions
debugCompletPermissions(): void {
  console.log('🔍 === DEBUG COMPLET PERMISSIONS ===');
  
  // 1. Vérification Keycloak de base
  console.log('1. ✅ Keycloak connecté:', this.keycloakService.isLoggedIn());
  console.log('2. ✅ Token valide:', this.keycloakService.isTokenValid());
  
  const token = this.keycloakService.getToken();
  console.log('3. ✅ Token présent:', !!token);
  
  // 2. Analyse détaillée du token
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log('4. 🔍 Payload complet:', {
        'iss': payload.iss,
        'sub': payload.sub,
        'preferred_username': payload.preferred_username,
        'email': payload.email,
        'realm_access': payload.realm_access,
        'resource_access': payload.resource_access,
        'scope': payload.scope,
        'roles_bruts': payload.realm_access?.roles
      });
      
      // Vérification spécifique des rôles
      const roles = payload.realm_access?.roles || [];
      console.log('5. 🔍 Rôles détectés:', roles);
      console.log('6. 🔍 Présence NEEDY:', roles.includes('NEEDY'));
      console.log('7. 🔍 Présence needy:', roles.includes('needy'));
      console.log('8. 🔍 Tous les rôles:', roles.join(', '));
      
    } catch (e) {
      console.error('❌ Erreur décodage token:', e);
    }
  }
  
  // 3. Vérification via le service
  console.log('9. 🔍 Rôles via service:', this.keycloakService.getRoles());
  console.log('10. 🔍 hasRole("NEEDY"):', this.keycloakService.hasRole('NEEDY'));
  console.log('11. 🔍 hasRole("needy"):', this.keycloakService.hasRole('needy'));
  console.log('12. 🔍 Username:', this.keycloakService.getUsername());
  console.log('13. 🔍 User ID:', this.keycloakService.getUserId());
  
  console.log('🔍 === FIN DEBUG ===');
}

// Test de modification simple (sans fichiers)
testerModificationSimple(): void {
  if (this.mesDemandes.length === 0) {
    alert('Aucune demande disponible pour tester');
    return;
  }
  
  const testDemande = this.mesDemandes[0];
  console.log('🧪 TEST Modification simple pour:', testDemande.id);
  
  const donneesTest = {
    contenu: testDemande.contenu + ' [TEST]',
    typeDemande: testDemande.typeDemande
  };
  
  this.demandeService.modifierDemandeSimple(testDemande.id!, donneesTest).subscribe({
    next: (resultat) => {
      console.log('✅ TEST RÉUSSI - Modification simple fonctionne!', resultat);
      alert('✅ Test réussi! La modification simple fonctionne.');
      this.chargerMesDemandes(); // Recharger
    },
    error: (err) => {
      console.error('❌ TEST ÉCHOUÉ - Modification simple:', err);
      this.analyserErreur403(err);
    }
  });
}

// Analyser l'erreur 403
analyserErreur403(err: any): void {
  console.error('🔍 ANALYSE ERREUR 403:');
  console.error('Message:', err.message);
  console.error('URL probable:', `${this.demandeService['apiUrl']}/needy/*`);
  
  if (err.message.includes('Accès refusé') || err.message.includes('403')) {
    const analyse = `
❌ PROBLÈME DE PERMISSIONS DÉTECTÉ

CAUSES POSSIBLES:
1. 🚫 Rôle manquant - Vérifiez que vous avez le rôle "NEEDY"
2. 🔐 Scope JWT manquant - Les scopes update/write peuvent manquer
3. 🛡️ Configuration Spring Security trop restrictive
4. 👤 Problème d'ownership - Vous ne pouvez modifier que vos propres demandes

ACTION REQUISE:
• Vérifiez les rôles dans Keycloak Admin
• Vérifiez la configuration Spring Security
• Testez avec Postman pour isoler le problème
    `;
    console.error(analyse);
    alert('❌ Erreur 403 - Vérifiez la console pour les détails');
  }
}

// Test endpoint simple
testerEndpointSimple(): void {
  if (this.mesDemandes.length > 0) {
    const testId = this.mesDemandes[0].id;
    console.log('🧪 Test endpoint simple pour:', testId);
    
    // Test avec une requête GET simple d'abord
    this.demandeService.getDemandeById(testId!).subscribe({
      next: (demande) => {
        console.log('✅ GET fonctionne:', demande);
        alert('GET fonctionne - Les permissions de lecture sont OK');
      },
      error: (err) => {
        console.error('❌ GET échoue:', err);
        alert('GET échoue aussi: ' + err.message);
      }
    });
  }
}

  // -------------------------------
  // SUPPRIMER UNE NOUVELLE VIDEO
  // -------------------------------
  supprimerNouvelleVideo(index: number): void {
    this.nouvellesVideos.splice(index, 1);
    this.cdr.detectChanges();
  }

  // -------------------------------
  // SAUVEGARDER LA MODIFICATION
  // -------------------------------
  sauvegarderModification(): void {
    if (!this.demandeEnModification) return;
    
    if (!this.modificationAutorisee(this.demandeEnModification)) {
      alert('Cette demande a été traitée et ne peut plus être modifiée');
      this.annulerModification();
      return;
    }

    if (!this.demandeModifiee.contenu.trim() || !this.demandeModifiee.typeDemande) {
      alert('Veuillez remplir tous les champs obligatoires !');
      return;
    }

    console.log('🔄 Sauvegarde modification pour demande:', this.demandeEnModification.id);
    
    this.demandeService.modifierDemande(
      this.demandeEnModification.id!,
      this.demandeModifiee,
      this.nouvellesImages,
      this.nouvellesVideos
    ).subscribe({
      next: (demandeModifiee) => {
        console.log('✅ Demande modifiée avec succès:', demandeModifiee);
        alert('✅ Demande modifiée avec succès !');
        
        // Mettre à jour la liste
        const index = this.mesDemandes.findIndex(d => d.id === demandeModifiee.id);
        if (index !== -1) {
          this.mesDemandes[index] = demandeModifiee;
        }
        this.annulerModification();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur modification', err);
        alert('❌ Erreur lors de la modification: ' + err.message);
      }
    });
  }

  // -------------------------------
  // SUPPRIMER UNE DEMANDE
  // -------------------------------
  supprimerDemande(demande: Demande): void {
    if (!this.modificationAutorisee(demande)) {
      alert('Impossible de supprimer une demande déjà traitée (Statut: ' + this.getStatutText(demande.etat!) + ')');
      return;
    }

    if (!confirm('Êtes-vous sûr de vouloir supprimer cette demande ? Cette action est irréversible.')) {
      return;
    }

    console.log('🗑️ Suppression demande:', demande.id);
    
    this.demandeService.supprimerMaDemande(demande.id!).subscribe({
      next: () => {
        console.log('✅ Demande supprimée avec succès');
        alert('✅ Demande supprimée avec succès !');
        this.mesDemandes = this.mesDemandes.filter(d => d.id !== demande.id);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur suppression', err);
        alert('❌ Erreur lors de la suppression: ' + err.message);
      }
    });
  }

  // -------------------------------
  // NAVIGATION
  // -------------------------------
  allerVersNouvelleDemande(): void {
    this.router.navigate(['/demande']);
  }

  // -------------------------------
  // UTILITAIRES
  // -------------------------------
  modificationAutorisee(demande: Demande): boolean {
    return demande.etat === 'EN_ATTENTE';
  }

  formaterDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'ACCEPTEE': return 'statut-acceptee';
      case 'REFUSEE': return 'statut-refusee';
      default: return 'statut-attente';
    }
  }

  getStatutText(statut: string): string {
    switch (statut) {
      case 'ACCEPTEE': return 'Acceptée';
      case 'REFUSEE': return 'Refusée';
      default: return 'En attente';
    }
  }

  getStatutIcon(statut: string): string {
    switch (statut) {
      case 'ACCEPTEE': return 'fa-check-circle';
      case 'REFUSEE': return 'fa-times-circle';
      default: return 'fa-clock';
    }
  }

  // Compter les demandes par statut
  get demandesEnAttente(): number {
    return this.mesDemandes.filter(d => d.etat === 'EN_ATTENTE').length;
  }

  get demandesAcceptees(): number {
    return this.mesDemandes.filter(d => d.etat === 'ACCEPTEE').length;
  }

  get demandesRefusees(): number {
    return this.mesDemandes.filter(d => d.etat === 'REFUSEE').length;
  }

  // Méthode de debug
  debugEtat(): void {
    console.log('=== DEBUG ÉTAT COMPOSANT ===');
    console.log('chargementEnCours:', this.chargementEnCours);
    console.log('erreurChargement:', this.erreurChargement);
    console.log('mesDemandes.length:', this.mesDemandes.length);
    console.log('mesDemandes:', this.mesDemandes);
    console.log('============================');
    
    // Force un refresh
    this.cdr.detectChanges();
  }
}