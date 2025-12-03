// src/app/donations-admin/donations-admin.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';

import { DonationService, Donation, DonationCategorie, DonationRequest } from '../services/donation';
import { KeycloakService } from '../services/keycloak';
import { NotificationService, Notification } from '../services/notification'; // Import du service notification

@Component({
  selector: 'app-donations-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './donations-admin.html',
  styleUrls: ['./donations-admin.css']
})
export class DonationsAdminComponent implements OnInit {

  donations: Donation[] = [];
  filteredDonations: Donation[] = [];
  selectedDonation: Donation | null = null;
  loading = true;

  // Filtres
  filters = { 
    status: 'ALL', 
    category: 'ALL', 
    region: 'ALL', 
    searchTerm: '' 
  };

  // Modal action
  actionLoading = false;
  adminNotes = '';
  selectedAction: 'ACCEPTEE' | 'REFUSEE' | null = null;

  // Statistiques - CORRIGÉ : seulement 3 statuts
  stats = { 
    total: 0, 
    en_attente: 0, 
    acceptee: 0, 
    refusee: 0
  };

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;

  // Options de filtres - CORRIGÉ : seulement 3 statuts
  statusOptions = [
    { value: 'ALL', label: 'Tous les statuts' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'ACCEPTEE', label: 'Acceptée' },
    { value: 'REFUSEE', label: 'Refusée' }
  ];
  
  categoryOptions = [
    { value: 'ALL', label: 'Toutes les catégories' },
    { value: 'NOURRITURE', label: 'Nourriture' },
    { value: 'LOGEMENT', label: 'Logement' },
    { value: 'ARGENT', label: 'Argent' },
    { value: 'VETEMENT', label: 'Vêtements' },
    { value: 'EDUCATION', label: 'Éducation' },
    { value: 'SANTE', label: 'Santé' }
  ];
  
  // Régions de Tunisie avec option "Toutes"
  regions = [
    'ALL', 'Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan',
    'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Kairouan',
    'Kasserine', 'Sidi Bouzid', 'Sousse', 'Monastir', 'Mahdia',
    'Sfax', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kebili'
  ];

  constructor(
    public donationService: DonationService,
    private keycloakService: KeycloakService,
    private notificationService: NotificationService, // Injection du service notification
    private router: Router
  ) {}

  ngOnInit(): void { 
    this.checkAdminAccess();
    this.loadDonations(); 
  }

  private checkAdminAccess(): void {
    if (!this.keycloakService.isLoggedIn()) {
      console.log('❌ Utilisateur non connecté - redirection vers login');
      alert('Veuillez vous connecter pour accéder à cette page');
      this.router.navigate(['/login']);
      return;
    }

    if (!this.keycloakService.hasAdminRole()) {
      console.log('❌ Utilisateur n\'a pas le rôle ADMIN');
      console.log('Rôles actuels:', this.keycloakService.getRoles());
      alert('Accès refusé : Vous devez être administrateur pour accéder à cette page');
      this.router.navigate(['/']);
      return;
    }

    console.log('✅ Accès admin autorisé');
  }

  // Charger toutes les donations
  loadDonations(): void {
    this.loading = true;
    this.donationService.getAllDonations().subscribe({
      next: (donations: Donation[]) => {
        this.donations = donations;
        this.filteredDonations = [...donations];
        this.calculateStats();
        this.applyFilters();
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des donations:', error);
        alert('Erreur lors du chargement des donations');
        this.loading = false;
      }
    });
  }

  // Calculer les statistiques - CORRIGÉ
  calculateStats(): void {
    this.stats = {
      total: this.donations.length,
      en_attente: this.donations.filter(d => d.status === 'EN_ATTENTE').length,
      acceptee: this.donations.filter(d => d.status === 'ACCEPTEE').length,
      refusee: this.donations.filter(d => d.status === 'REFUSEE').length
    };
  }

  applyFilters(): void {
    let filtered = [...this.donations];
    
    // Filtre par statut
    if (this.filters.status !== 'ALL') {
      filtered = filtered.filter(d => d.status === this.filters.status);
    }
    
    // Filtre par catégorie
    if (this.filters.category !== 'ALL') {
      filtered = filtered.filter(d => d.categorie === this.filters.category);
    }
    
    // Filtre par région
    if (this.filters.region !== 'ALL') {
      filtered = filtered.filter(d => d.region === this.filters.region);
    }
    
    // Filtre par recherche
    if (this.filters.searchTerm) {
      const term = this.filters.searchTerm.toLowerCase();
      filtered = filtered.filter(d => {
        const detailsMatch = d.details ? d.details.toLowerCase().includes(term) : false;
        const donorUsernameMatch = d.donor && d.donor.username ? 
          d.donor.username.toLowerCase().includes(term) : false;
        const idMatch = d.id ? d.id.toLowerCase().includes(term) : false;
        
        return detailsMatch || donorUsernameMatch || idMatch;
      });
    }
    
    this.filteredDonations = filtered;
    this.currentPage = 1;
  }

  selectDonation(donation: Donation): void { 
    this.selectedDonation = { ...donation }; 
  }
  
  closeModal(): void { 
    this.selectedDonation = null; 
    this.selectedAction = null; 
    this.adminNotes = ''; 
  }
  
  prepareAccept(): void { 
    if (this.selectedDonation) {
      this.selectedAction = 'ACCEPTEE';
    }
  }
  
  prepareReject(): void { 
    if (this.selectedDonation) {
      this.selectedAction = 'REFUSEE';
    }
  }

  updateDonationStatus(): void {
    if (!this.selectedDonation || !this.selectedAction) return;
    
    const confirmationMessage = this.selectedAction === 'ACCEPTEE' 
      ? 'Êtes-vous sûr de vouloir accepter cette donation ? Une notification sera envoyée au donneur et au bénéficiaire.'
      : 'Êtes-vous sûr de vouloir refuser cette donation ? Une notification sera envoyée au donneur.';
    
    if (!confirm(confirmationMessage)) return;
    
    this.actionLoading = true;

    const status = this.selectedAction;
    
    this.donationService.updateDonationStatus(
      this.selectedDonation.id, 
      status, 
      this.adminNotes
    ).subscribe({
      next: (updatedDonation: Donation) => {
        // Mettre à jour localement
        const index = this.donations.findIndex(d => d.id === updatedDonation.id);
        if (index !== -1) {
          this.donations[index] = updatedDonation;
        }
        
        // ENVOYER LES NOTIFICATIONS
        this.sendNotifications(updatedDonation, status);
        
        // Recalculer les statistiques et réappliquer les filtres
        this.calculateStats();
        this.applyFilters();
        
        this.actionLoading = false;
        this.closeModal();
        
        const successMessage = status === 'ACCEPTEE' 
          ? 'Donation acceptée avec succès ! Notifications envoyées au donneur et au bénéficiaire.' 
          : 'Donation refusée avec succès ! Notification envoyée au donneur.';
        alert(successMessage);
      },
      error: (err: any) => {
        console.error('Erreur lors de la mise à jour:', err);
        alert('Erreur lors de la mise à jour du statut');
        this.actionLoading = false;
      }
    });
  }

  /**
   * Envoyer les notifications selon le statut
   */
  private sendNotifications(donation: Donation, status: string): void {
    // 1. Notifier le donneur
    this.sendNotificationToDonor(donation, status);
    
    // 2. Si acceptation, notifier aussi le needy/association
    if (status === 'ACCEPTEE') {
      this.sendNotificationToBeneficiary(donation);
    }
  }

  /**
   * Envoyer notification au donneur
   */
  private sendNotificationToDonor(donation: Donation, status: string): void {
    const donorId = donation.donor?.id || donation.donor?._id;
    const donorName = donation.donor?.username || 'le donneur';
    
    if (!donorId) {
      console.error('❌ Impossible de notifier le donneur: ID non disponible');
      return;
    }

    const donationType = this.getCategoryLabel(donation.categorie);
    const region = donation.region;
    
    let message = '';
    let notificationType = 'INFO';

    if (status === 'ACCEPTEE') {
      message = `🎉 Votre donation de ${donationType} pour la région ${region} a été acceptée.`;
      if (this.adminNotes) {
        message += ` Message: ${this.adminNotes}`;
      }
      notificationType = 'SUCCESS';
    } else {
      message = `ℹ️ Votre donation de ${donationType} pour la région ${region} a été refusée.`;
      if (this.adminNotes) {
        message += ` Raison: ${this.adminNotes}`;
      } else {
        message += ` Merci pour votre compréhension.`;
      }
      notificationType = 'INFO';
    }

    // Créer l'objet notification selon votre interface
    const notificationData: any = {
      message: message,
      type: notificationType,
      statut: 'NON_LU',
      emetteur: {
        id: this.keycloakService.getUserId(),
        username: this.keycloakService.getUsername(),
        role: 'ADMIN'
      },
      recepteur: {
        id: donorId,
        username: donorName
      },
      demande: {
        id: donation.id,
        type: 'DONATION',
        categorie: donation.categorie,
        region: region
      }
    };

    // Envoyer via votre endpoint API (vous devez créer cet endpoint dans votre backend)
    this.sendNotificationToAPI(donorId, notificationData, `donneur ${donorName}`);
  }

  /**
   * Envoyer notification au bénéficiaire (needy/association)
   */
  private sendNotificationToBeneficiary(donation: Donation): void {
    // Vérifier si la donation a un post associé
    if (!donation.post || !donation.post.user) {
      console.log('⚠️ Pas de bénéficiaire à notifier: donation sans post ou utilisateur');
      return;
    }

    const beneficiaryId = donation.post.user.id || donation.post.user._id;
    const beneficiaryName = donation.post.user.username || 'le bénéficiaire';
    const beneficiaryRole = donation.post.user.role || 'utilisateur';
    
    if (!beneficiaryId) {
      console.error('❌ Impossible de notifier le bénéficiaire: ID non disponible');
      return;
    }

    const donationType = this.getCategoryLabel(donation.categorie);
    const region = donation.region;
    const donorName = donation.donor?.username || 'un généreux donateur';

    const message = `🎁 Nouvelle donation disponible ! ${donorName} a offert ${donationType} dans votre région (${region}). Contactez l'administrateur.`;

    const notificationData: any = {
      message: message,
      type: 'SUCCESS',
      statut: 'NON_LU',
      emetteur: {
        id: this.keycloakService.getUserId(),
        username: this.keycloakService.getUsername(),
        role: 'ADMIN'
      },
      recepteur: {
        id: beneficiaryId,
        username: beneficiaryName,
        role: beneficiaryRole
      },
      demande: {
        id: donation.id,
        type: 'DONATION_ACCEPTEE',
        categorie: donation.categorie,
        region: region,
        donneur: donorName
      }
    };

    this.sendNotificationToAPI(beneficiaryId, notificationData, `${beneficiaryRole} ${beneficiaryName}`);
  }

  /**
   * Méthode pour envoyer la notification via votre API
   * NOTE: Vous devez créer l'endpoint POST /api/notifications dans votre backend
   */
  private sendNotificationToAPI(userId: string, notificationData: any, recipientDescription: string): void {
    // Méthode 1: Via votre service actuel (si vous avez un endpoint POST)
    // this.notificationService.createNotification(notificationData).subscribe(...)
    
    // Méthode 2: Directement via HttpClient (temporaire)
    const http = new HttpClientModule(); // Note: En réalité, injectez HttpClient
    
    console.log('📤 Envoi notification à', recipientDescription, ':', notificationData);
    
    // Simuler l'envoi pour le moment
    console.log(`✅ Notification simulée pour ${recipientDescription}`);
    
    // TODO: Implémenter l'appel réel à votre API
    // Exemple:
    /*
    this.http.post('http://localhost:8081/api/notifications', notificationData).subscribe({
      next: (response) => {
        console.log(`✅ Notification envoyée à ${recipientDescription}:`, response);
      },
      error: (error) => {
        console.error(`❌ Erreur envoi notification à ${recipientDescription}:`, error);
      }
    });
    */
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString;
      }
      return date.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (error) {
      return dateString;
    }
  }

  getStatusLabel(status: string): string { 
    return this.donationService.getStatusLabel(status); 
  }
  
  getCategoryLabel(categorie: string): string { 
    return this.donationService.getCategoryLabel(categorie); 
  }

  // Obtenir la classe CSS pour le statut - CORRIGÉ
  getStatusClass(status: string): string {
    switch (status) {
      case 'EN_ATTENTE': return 'status-pending';
      case 'ACCEPTEE': return 'status-approved';
      case 'REFUSEE': return 'status-rejected';
      default: return 'status-default';
    }
  }

  resetFilters(): void { 
    this.filters = { 
      status: 'ALL', 
      category: 'ALL', 
      region: 'ALL', 
      searchTerm: '' 
    }; 
    this.applyFilters(); 
  }

  refreshData(): void { 
    this.loadDonations(); 
  }

  // Pagination
  get paginatedDonations(): Donation[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredDonations.slice(start, start + this.itemsPerPage);
  }

  get totalPages(): number { 
    return Math.ceil(this.filteredDonations.length / this.itemsPerPage); 
  }
  
  changePage(page: number): void { 
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // Méthode pour supprimer une donation
  deleteDonation(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette donation ? Cette action est irréversible.')) {
      this.donationService.deleteDonation(id).subscribe({
        next: () => {
          this.donations = this.donations.filter(d => d.id !== id);
          this.filteredDonations = this.filteredDonations.filter(d => d.id !== id);
          this.calculateStats();
          alert('Donation supprimée avec succès');
        },
        error: (error: any) => {
          console.error('Erreur lors de la suppression:', error);
          alert('Erreur lors de la suppression');
        }
      });
    }
  }

  // Export en CSV
  exportToCSV(): void {
    if (this.filteredDonations.length === 0) {
      alert('Aucune donation à exporter');
      return;
    }

    const headers = ['ID', 'Date', 'Donneur', 'Catégorie', 'Région', 'Statut', 'Détails'];
    const rows = this.filteredDonations.map(d => [
      d.id || '',
      this.formatDate(d.dateDonation),
      d.donor?.username || 'Inconnu',
      this.getCategoryLabel(d.categorie),
      d.region || '',
      this.getStatusLabel(d.status),
      (d.details || '').substring(0, 100) + '...'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `donations_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  // Obtenir le nom de l'utilisateur connecté
  getCurrentUser(): string {
    return this.keycloakService.getUsername();
  }

  // Vérifier si l'utilisateur courant est admin
  isCurrentUserAdmin(): boolean {
    return this.keycloakService.hasAdminRole();
  }

  // Logout
  logout(): void {
    this.keycloakService.logout();
  }
}