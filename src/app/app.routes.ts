import { Routes } from '@angular/router';
import { AddDonComponent } from './dons/add-don/add-don';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home }, // la page affichée par défaut
  { path: 'add-don', component: AddDonComponent } // page ajout de don
];
