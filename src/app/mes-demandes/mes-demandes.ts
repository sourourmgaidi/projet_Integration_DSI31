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
  demandeModifiee = { contenu: '', typeDemande: '', region: '' };
  nouvellesImages: File[] = [];
  nouvellesVideos: File[] = [];
  imagePreviews: string[] = [];

  // Liste des régions
  regions = [
    'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba',
    'Kairouan', 'Kasserine', 'Kébili', 'Le Kef', 'Mahdia', 'Manouba', 'Médenine',
    'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse', 'Tataouine',
    'Tozeur', 'Tunis', 'Zaghouan'
  ];

  constructor(
    private demandeService: DemandeService,
    private keycloakService: KeycloakService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🎬 MesDemandesComponent initialisé');
    this.chargerMesDemandes();
  }

  // -------------------------------
  // CHARGER MES DEMANDES
  // -------------------------------
  chargerMesDemandes(): void {
    console.log('🔄 Début chargement mes demandes...');
    this.chargementEnCours = true;
    this.erreurChargement = '';
    
    this.cdr.detectChanges();
    
    this.demandeService.getMesDemandes().subscribe({
      next: (demandes) => {
        console.log('✅ Données reçues dans composant:', demandes);
        this.mesDemandes = demandes;
        this.chargementEnCours = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Erreur dans composant:', err);
        this.erreurChargement = err.message || 'Erreur lors du chargement de vos demandes';
        this.chargementEnCours = false;
        this.mesDemandes = [];
        this.cdr.detectChanges();
      }
    });
  }

  // -------------------------------
  // DÉMARRER LA MODIFICATION
  // -------------------------------
  demarrerModification(demande: Demande): void {
    console.log('🔄 Démarrage modification pour demande:', demande.id);
    
    if (!this.modificationAutorisee(demande)) {
      alert('Impossible de modifier une demande déjà traitée (Statut: ' + this.getStatutText(demande.etat!) + ')');
      return;
    }
    
    this.demandeEnModification = { ...demande };
    this.demandeModifiee = {
      contenu: demande.contenu,
      typeDemande: demande.typeDemande,
      region: demande.region || ''
    };
    this.modificationEnCours = true;
    this.nouvellesImages = [];
    this.nouvellesVideos = [];
    this.imagePreviews = [];
    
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
    this.demandeModifiee = { contenu: '', typeDemande: '', region: '' };
    this.cdr.detectChanges();
  }

  // -------------------------------
  // GESTION DES FICHIERS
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

  onNouvellesVideosSelected(event: any): void {
    const files: File[] = Array.from(event.target.files);
    this.nouvellesVideos.push(...files);
    this.cdr.detectChanges();
  }

  supprimerNouvelleImage(index: number): void {
    this.nouvellesImages.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.cdr.detectChanges();
  }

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

    if (!this.demandeModifiee.contenu.trim() || !this.demandeModifiee.typeDemande || !this.demandeModifiee.region) {
      alert('Veuillez remplir tous les champs obligatoires !');
      return;
    }

    console.log('🔄 Sauvegarde modification avec région:', this.demandeModifiee.region);
    
    this.demandeService.modifierDemandeAvecRegion(
      this.demandeEnModification.id!,
      this.demandeModifiee,
      this.nouvellesImages,
      this.nouvellesVideos
    ).subscribe({
      next: (demandeModifiee) => {
        console.log('✅ Demande modifiée avec succès:', demandeModifiee);
        console.log('📍 Nouvelle région:', demandeModifiee.region);
        
        alert('✅ Demande modifiée avec succès !');
        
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

    this.demandeService.supprimerMaDemande(demande.id!).subscribe({
      next: () => {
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

  // -------------------------------
  // GESTION DES IMAGES - CORRECTION CRITIQUE
  // -------------------------------
// Dans MesDemandesComponent - VERSION FINALE
getImageUrl(imagePath: string): string {
  console.log('🖼️ getImageUrl appelée avec:', imagePath);
  
  if (!imagePath) {
    return '';
  }
  
  // Extraire le nom du fichier
  const fileName = imagePath.split('/').pop();
  console.log('📁 Nom de fichier extrait:', fileName);
  
  // ✅ ENCODER le nom de fichier pour gérer les espaces
  const encodedFileName = encodeURIComponent(fileName || '');
  console.log('🔤 Nom de fichier encodé:', encodedFileName);
  
  // ✅ UTILISER LE CONTROLEUR API
  const fullUrl = `http://localhost:8081/api/files/${encodedFileName}`;
  console.log('🌐 URL complète générée:', fullUrl);
  
  return fullUrl;
}

  // -------------------------------
  // COMPTEURS
  // -------------------------------
  get demandesEnAttente(): number {
    return this.mesDemandes.filter(d => d.etat === 'EN_ATTENTE').length;
  }

  get demandesAcceptees(): number {
    return this.mesDemandes.filter(d => d.etat === 'ACCEPTEE').length;
  }

  get demandesRefusees(): number {
    return this.mesDemandes.filter(d => d.etat === 'REFUSEE').length;
  }

  // -------------------------------
  // DEBUG
  // -------------------------------
  debugCompletModification(): void {
    console.log('🔍 === DEBUG COMPLET MODIFICATION ===');
    
    console.log('1. 📤 DONNÉES À ENVOYER:', {
      id: this.demandeEnModification?.id,
      contenu: this.demandeModifiee.contenu,
      typeDemande: this.demandeModifiee.typeDemande,
      region: this.demandeModifiee.region,
      nouvellesImages: this.nouvellesImages.length,
      nouvellesVideos: this.nouvellesVideos.length
    });
    
    console.log('2. 📋 DONNÉES ORIGINALES:', {
      regionOriginale: this.demandeEnModification?.region,
      etat: this.demandeEnModification?.etat
    });
    
    console.log('3. 🔧 MÉTHODES SERVICE DISPONIBLES:');
    console.log('   - modifierDemandeAvecRegion:', typeof this.demandeService.modifierDemandeAvecRegion);
    console.log('   - modifierDemande:', typeof this.demandeService.modifierDemande);
    
    console.log('🔍 === FIN DEBUG ===');
  }

  // -------------------------------
  // DEBUG IMAGES
  // -------------------------------
  debugImages(): void {
    console.log('🔍 === DEBUG IMAGES ===');
    this.mesDemandes.forEach((demande, index) => {
      console.log(`Demande ${index + 1}:`, {
        id: demande.id,
        contenu: demande.contenu,
        imageUrls: demande.imageUrls
      });
      
      if (demande.imageUrls && demande.imageUrls.length > 0) {
        demande.imageUrls.forEach((url, i) => {
          console.log(`  Image ${i + 1}:`, {
            urlOriginal: url,
            urlTransformee: this.getImageUrl(url)
          });
        });
      }
    });
    console.log('🔍 === FIN DEBUG ===');
  }
}