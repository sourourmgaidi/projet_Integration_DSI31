import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Don {
  nom: string;
  type: string;
  montant: number;
  description: string;
}

@Component({
  selector: 'app-add-don',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-don.html',
  styleUrls: ['./add-don.css']
})
export class AddDonComponent {
  don: Don = { nom: '', type: '', montant: 0, description: '' };
  dons: Don[] = [];

  onSubmit() {
    if (this.don.nom && this.don.type && this.don.montant) {
      this.dons.push({ ...this.don });
      this.don = { nom: '', type: '', montant: 0, description: '' };
      alert('Don ajouté avec succès !');
    } else {
      alert('Veuillez remplir tous les champs obligatoires.');
    }
  }
}
