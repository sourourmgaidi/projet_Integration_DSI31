import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { DemandeService, Demande } from '../../services/demande';
import { KeycloakService } from '../../services/keycloak';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {
  demandes: Demande[] = [];
  demandesFiltrees: Demande[] = [];
  chargementEnCours = true;
  erreurChargement = '';
  filtreStatut: string = 'TOUS';
  termeRecherche: string = '';

  // Cache pour les images
  imageCache: { [key: string]: string } = {};

  // Statistiques
  stats = {
    total: 0,
    enAttente: 0,
    acceptees: 0,
    refusees: 0
  };

  constructor(
    private demandeService: DemandeService,
    private keycloakService: KeycloakService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.verifierAdmin();
    this.chargerDemandes();
  }

  verifierAdmin(): void {
    if (!this.keycloakService.hasRole('ADMIN')) {
      alert('Accès refusé. Rôle administrateur requis.');
      this.router.navigate(['/']);
    }
  }

  chargerDemandes(): void {
    this.chargementEnCours = true;
    this.erreurChargement = '';

    this.demandeService.getAllDemandes().subscribe({
      next: (data: Demande[]) => {
        this.demandes = data || [];
        this.calculerStats();
        this.filtrerDemandes();
        this.chargementEnCours = false;
        
        // Précharger les images
        this.preloadImages();
      },
      error: (error: any) => {
        console.error('❌ Erreur chargement demandes admin:', error);
        this.erreurChargement = 'Erreur lors du chargement des demandes';
        this.chargementEnCours = false;
      }
    });
  }

  // ✅ MÉTHODE AMÉLIORÉE : Charger les images avec recherche de la bonne route
  async preloadImages(): Promise<void> {
    console.log('🔄 Préchargement des images...');
    
    for (const demande of this.demandes) {
      if (demande.imageUrls && demande.imageUrls.length > 0) {
        for (const imageUrl of demande.imageUrls) {
          if (!this.imageCache[imageUrl]) {
            try {
              console.log(`📥 Chargement image: ${imageUrl}`);
              const imageDataUrl = await this.findAndLoadImage(imageUrl);
              this.imageCache[imageUrl] = imageDataUrl;
              console.log(`✅ Image chargée: ${imageUrl}`);
            } catch (error) {
              console.error(`❌ Erreur image ${imageUrl}:`, error);
              this.imageCache[imageUrl] = this.getPlaceholderImage();
            }
          }
        }
      }
    }
    
    // Forcer la mise à jour de l'affichage
    this.demandesFiltrees = [...this.demandesFiltrees];
  }

  // ✅ NOUVELLE MÉTHODE : Chercher la bonne route pour les images
  private async findAndLoadImage(imageUrl: string): Promise<string> {
    const routesPossibles = [
      `http://localhost:8081/api/uploads/${imageUrl}`,
      `http://localhost:8081/api/images/${imageUrl}`,
      `http://localhost:8081/api/files/${imageUrl}`,
      `http://localhost:8081/uploads/${imageUrl}`,
      `http://localhost:8081/images/${imageUrl}`,
      `http://localhost:8081/files/${imageUrl}`,
      `http://localhost:8081/api/demandes/images/${imageUrl}`,
      `http://localhost:8081/api/demandes/files/${imageUrl}`,
      `http://localhost:8081/demandes/images/${imageUrl}`,
      `http://localhost:8081/static/${imageUrl}`,
      `http://localhost:8081/content/${imageUrl}`,
      `http://localhost:8081/public/${imageUrl}`
    ];

    console.log(`🔍 Recherche de la bonne route pour: ${imageUrl}`);

    for (const route of routesPossibles) {
      try {
        console.log(`🔄 Essai route: ${route}`);
        const imageData = await this.loadImageFromRoute(route);
        console.log(`🎉 Route trouvée: ${route}`);
        return imageData;
      } catch (error) {
        console.log(`❌ Route échouée: ${route} - ${error}`);
        continue;
      }
    }

    throw new Error(`Aucune route valide trouvée pour l'image: ${imageUrl}`);
  }

  // ✅ MÉTHODE : Charger une image depuis une route spécifique
  private loadImageFromRoute(fullUrl: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const token = this.keycloakService.getToken();
      
      if (!token) {
        reject(new Error('Token Keycloak non disponible'));
        return;
      }

      const xhr = new XMLHttpRequest();
      xhr.open('GET', fullUrl);
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.responseType = 'blob';
      xhr.timeout = 5000; // 5 secondes timeout

      xhr.onload = () => {
        if (xhr.status === 200) {
          const blob = xhr.response;
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Erreur lecture blob'));
          reader.readAsDataURL(blob);
        } else {
          reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
        }
      };

      xhr.onerror = () => reject(new Error('Erreur réseau'));
      xhr.ontimeout = () => reject(new Error('Timeout'));
      xhr.send();
    });
  }

  // ✅ MÉTHODE SIMPLIFIÉE pour le template
  getImageUrl(imageUrl: string): string {
    // Retourne l'image depuis le cache si disponible
    if (this.imageCache[imageUrl]) {
      return this.imageCache[imageUrl];
    }
    
    // Sinon, retourne une URL par défaut (sera mise à jour quand préchargée)
    return `http://localhost:8081/api/uploads/${imageUrl}`;
  }

  // ✅ GESTION D'ERREUR AMÉLIORÉE
  onImageError(event: any, imageUrl: string): void {
    console.log(`❌ Erreur chargement image: ${imageUrl}`);
    
    // Essayer de trouver et charger la bonne route
    this.findAndLoadImage(imageUrl)
      .then(dataUrl => {
        console.log(`✅ Image chargée après erreur: ${imageUrl}`);
        this.imageCache[imageUrl] = dataUrl;
        event.target.src = dataUrl;
      })
      .catch(error => {
        console.error(`💥 Échec définitif image ${imageUrl}:`, error);
        event.target.src = this.getPlaceholderImage();
        event.target.alt = 'Image non disponible';
      });
  }

  private getPlaceholderImage(): string {
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEyMCIgaGVpZ2h0PSIxMjAiIGZpbGw9IiNGM0Y0RjYiLz48cGF0aCBkPSJNNjAgNDBDNTMuMzcyIDQwIDQ4IDQ1LjM3MiA0OCA1MkM0OCA1OC42MjggNTMuMzcyIDY0IDYwIDY0QzY2LjYyOCA2NCA3MiA1OC42MjggNzIgNTJDNzIgNDUuMzcyIDY2LjYyOCA0MCA2MCA0MFpNNjAgODhDNDQuNTY2IDg4IDMyIDc1LjQzNCAzMiA2MEg4OEM4OCA3NS40MzQgNzUuNDM0IDg4IDYwIDg4WiIgZmlsbD0iIzlBOUE5QSIvPjwvc3ZnPg==';
  }

  // Ajoutez cette méthode pour tester manuellement les routes
  testImageRoutes(): void {
    console.log('🧪 TEST MANUEL DES ROUTES IMAGES');
    
    const testImage = 'im6.jpg'; // Remplacez par une image qui existe
    const routes = [
      `http://localhost:8081/api/uploads/${testImage}`,
      `http://localhost:8081/uploads/${testImage}`,
      `http://localhost:8081/images/${testImage}`,
      `http://localhost:8081/api/images/${testImage}`,
      `http://localhost:8081/api/files/${testImage}`,
      `http://localhost:8081/api/demandes/images/${testImage}`,
      `http://localhost:8081/static/${testImage}`,
      `http://localhost:8081/content/${testImage}`
    ];

    routes.forEach(route => {
      const token = this.keycloakService.getToken();
      const testUrl = token ? `${route}?token=${token}` : route;
      console.log(`🔗 ${route}`);
      console.log(`   Test: fetch("${testUrl}").then(r => console.log('${route}:', r.status))`);
    });
  }

  // Les autres méthodes restent inchangées...
  calculerStats(): void {
    this.stats = {
      total: this.demandes.length,
      enAttente: this.demandes.filter(d => d.etat === 'EN_ATTENTE').length,
      acceptees: this.demandes.filter(d => d.etat === 'ACCEPTEE').length,
      refusees: this.demandes.filter(d => d.etat === 'REFUSEE').length
    };
  }

  filtrerDemandes(): void {
    let resultat = this.demandes;

    if (this.filtreStatut !== 'TOUS') {
      resultat = resultat.filter(d => d.etat === this.filtreStatut);
    }

    if (this.termeRecherche.trim()) {
      const terme = this.termeRecherche.toLowerCase();
      resultat = resultat.filter(d => 
        d.contenu?.toLowerCase().includes(terme) ||
        d.typeDemande?.toLowerCase().includes(terme) ||
        d.user?.firstName?.toLowerCase().includes(terme) ||
        d.user?.lastName?.toLowerCase().includes(terme)
      );
    }

    this.demandesFiltrees = resultat;
  }

  traiterDemande(id: string, action: 'accepter' | 'refuser'): void {
    const confirmation = confirm(
      `Êtes-vous sûr de vouloir ${action === 'accepter' ? 'accepter' : 'refuser'} cette demande ?`
    );

    if (!confirmation) return;

    this.demandeService.traiterDemande(id, action).subscribe({
      next: (resultat: any) => {
        alert(`Demande ${action === 'accepter' ? 'acceptée' : 'refusée'} avec succès !`);
        this.chargerDemandes();
      },
      error: (error: any) => {
        console.error('❌ Erreur traitement:', error);
        alert('Erreur lors du traitement: ' + error.message);
      }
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

  formaterDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}