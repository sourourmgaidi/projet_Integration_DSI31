import { Routes } from '@angular/router';
import { DemandeComponent } from './demande/demande';
import { AddDonComponent } from './dons/add-don/add-don';
import { Home } from './home/home';
import { AlertsComponent } from './alerts/alerts';
import { DemandesEnAttenteAdminComponent } from './demandes-en-attente-admin/demandes-en-attente-admin';
import { PostsListComponent } from './posts-list/posts-list';

export const routes: Routes = [
  { path: '', component: Home },          // Page d'accueil par défaut
  { path: 'home', component: Home },
  { path: 'demande', component: DemandeComponent },
  { path: 'add-don', component: AddDonComponent },
  { path: 'alerts', component: AlertsComponent },
  { path: 'demandes-en-attente', component: DemandesEnAttenteAdminComponent },
  { path: 'notifications', component: AlertsComponent },
  { path: '', redirectTo: 'posts', pathMatch: 'full' }, // page d'accueil
  { path: 'posts', component: PostsListComponent }, 
  { path: '**', redirectTo: '/home' }      // Page non trouvée → Home
];

