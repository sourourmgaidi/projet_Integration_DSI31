import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // 🔥 AJOUT ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService, Notification } from '../services/notification';
import { KeycloakService } from '../services/keycloak';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alerts.html',
  styleUrls: ['./alerts.css']
})
export class AlertsComponent implements OnInit {
  notifications: Notification[] = [];
  chargementEnCours = true;
  erreurChargement = '';

  constructor(
    private notificationService: NotificationService,
    private keycloakService: KeycloakService,
    private router: Router,
    private cdr: ChangeDetectorRef // 🔥 INJECTION ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.chargementEnCours = true;
    this.erreurChargement = '';

    const userId = this.keycloakService.getUserId();
    
    if (!userId) {
      this.erreurChargement = 'Utilisateur non connecté';
      this.chargementEnCours = false;
      console.error('❌ User ID manquant');
      return;
    }

    console.log('🔄 Chargement notifications pour user:', userId);

    this.notificationService.getNotificationsByUser(userId).subscribe({
      next: (data) => {
        console.log('✅ Notifications reçues:', data);
        
        // 🔥🔥🔥 SOLUTION GARANTIE - Créer une NOUVELLE référence
        if (data) {
          // Si c'est un tableau, créer un nouveau tableau
          if (Array.isArray(data)) {
            this.notifications = [...data]; // 🔥 NOUVELLE RÉFÉRENCE
          } 
          // Si c'est un objet unique, le mettre dans un tableau
          else {
            this.notifications = [data]; // 🔥 NOUVELLE RÉFÉRENCE
          }
        } else {
          // Si data est null/undefined
          this.notifications = []; // 🔥 NOUVELLE RÉFÉRENCE
        }
        
        console.log('📊 Notifications après assignation:', this.notifications);
        console.log('🔢 Nombre de notifications:', this.notifications.length);
        
        this.chargementEnCours = false;
        
        // 🔥 FORCER la détection de changement MANUELLEMENT
        this.cdr.detectChanges(); // 🔥 AJOUT CRITIQUE
        console.log('🔄 Détection changement forcée');
      },
      error: (error) => {
        console.error('❌ Erreur chargement notifications:', error);
        this.erreurChargement = 'Erreur lors du chargement des notifications';
        this.chargementEnCours = false;
        this.useMockData();
      }
    });
  }

  // 🔥 CORRIGEZ AUSSI la méthode useMockData
  private useMockData(): void {
    console.log('📋 Utilisation des données mockées');
    
    // 🔥 CRÉER une NOUVELLE référence pour les données mockées
    this.notifications = [
      { 
        id: '1', 
        message: 'Votre demande de nourriture a été acceptée', 
        lu: false, 
        dateEnvoi: new Date().toISOString(), 
        type: 'ACCEPTEE', 
        statut: 'ACCEPTEE',
        emetteur: { identifiant: 'admin', firstName: 'Admin', lastName: 'System' },
        recepteur: { identifiant: 'user', firstName: 'Sourour', lastName: 'Mgaidi' }
      }
    ];
    
    this.chargementEnCours = false;
    
    // Forcer la détection de changement
    this.cdr.detectChanges(); // 🔥 AJOUT CRITIQUE
  }

  markAsRead(id: string | undefined): void {
    if (!id) {
      console.error('❌ ID de notification manquant');
      return;
    }
    
    console.log('📌 Marquer comme lu:', id);
    
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        console.log('✅ Notification marquée comme lue');
        const notif = this.notifications.find(n => n.id === id);
        if (notif) {
          notif.lu = true;
          notif.statut = 'LU';
          this.cdr.detectChanges(); // 🔥 FORCER la mise à jour
        }
      },
      error: (error) => {
        console.error('❌ Erreur marquage comme lu:', error);
        const notif = this.notifications.find(n => n.id === id);
        if (notif) {
          notif.lu = true;
          notif.statut = 'LU';
          this.cdr.detectChanges(); // 🔥 FORCER la mise à jour
        }
      }
    });
  }

deleteNotification(id: string | undefined): void {
  if (!id) {
    console.error('❌ ID de notification manquant');
    return;
  }
  
  console.log('🗑️ Suppression notification:', id);
  
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette notification ?')) {
    return;
  }

  this.notificationService.deleteNotification(id).subscribe({
    next: (response: any) => {
      console.log('✅ Notification supprimée - Réponse:', response);
      this.notifications = this.notifications.filter(n => n.id !== id);
      this.cdr.detectChanges();
      
      // Afficher un message de succès
      alert('Notification supprimée avec succès !');
    },
    error: (error: any) => {
      console.error('❌ Erreur suppression détaillée:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        error: error.error
      });
      
      // Si c'est un 200 mais considéré comme erreur, traiter comme succès
      if (error.status === 200) {
        console.log('⚠️ Statut 200 traité comme succès');
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.cdr.detectChanges();
        alert('Notification supprimée avec succès !');
      } else {
        alert('Erreur lors de la suppression: ' + (error.error?.message || error.message));
      }
    }
  });
}

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.lu).length;
  }

  getNotificationIcon(type: string | undefined): string {
    if (!type) return '📢';
    
    switch (type) {
      case 'INFO': return 'ℹ️';
      case 'ALERTE': return '⚠️';
      case 'SUCCES': return '✅';
      case 'ERREUR': return '❌';
      case 'ACCEPTEE': return '✅';
      case 'REFUSEE': return '❌';
      case 'EN_ATTENTE': return '⏳';
      default: return '📢';
    }
  }

  getNotificationClass(statut: string | undefined): string {
    if (!statut) return 'statut-default';
    
    switch (statut) {
      case 'EN_ATTENTE': return 'statut-en-attente';
      case 'ACCEPTEE': return 'statut-acceptee';
      case 'REFUSEE': return 'statut-refusee';
      case 'LU': return 'statut-lu';
      default: return 'statut-default';
    }
  }

  formaterDate(date: string | undefined): string {
    if (!date) return 'Date inconnue';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getEmetteurName(notification: Notification): string {
    if (!notification.emetteur) return 'Système';
    if (notification.emetteur.firstName && notification.emetteur.lastName) {
      return `${notification.emetteur.firstName} ${notification.emetteur.lastName}`;
    }
    return notification.emetteur.identifiant || 'Utilisateur';
  }

  recharger(): void {
    this.loadNotifications();
  }
}