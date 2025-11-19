import { Component, OnInit } from '@angular/core';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { DemandeService, Demande } from '../services/demande';

@Component({
  selector: 'app-demandes-en-attente-admin',
  standalone: true,
  imports: [CommonModule, NgFor, NgIf],
  templateUrl: './demandes-en-attente-admin.html',
  styleUrls: ['./demandes-en-attente-admin.css']
})
export class DemandesEnAttenteAdminComponent implements OnInit {
  demandes: Demande[] = [];
  loading = true;

  constructor(private demandeService: DemandeService) {}

  ngOnInit(): void {
    this.loadDemandes();
  }

  loadDemandes(): void {
    this.demandeService.getAllDemandes().subscribe({
      next: (data) => {
        // Filtrer uniquement les demandes EN_ATTENTE
        this.demandes = data.filter(d => d.etat === 'EN_ATTENTE');
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des demandes', err);
        this.loading = false;
      }
    });
  }

  accepterDemande(demande: Demande): void {
    this.demandeService.traiterDemande(demande.id!, 'accepter').subscribe({
      next: (res) => {
        alert('Demande acceptée ✅ et transférée vers les posts');
        // Supprimer de la liste des demandes en attente
        this.demandes = this.demandes.filter(d => d.id !== demande.id);
      },
      error: (err) => console.error(err)
    });
  }

  refuserDemande(demande: Demande): void {
    this.demandeService.traiterDemande(demande.id!, 'refuser').subscribe({
      next: (res) => {
        alert('Demande refusée ❌');
        // Supprimer de la liste des demandes en attente
        this.demandes = this.demandes.filter(d => d.id !== demande.id);
      },
      error: (err) => console.error(err)
    });
  }
}
