import { Routes } from '@angular/router';
import { Login } from './authentification/login/login';
import { Inscription } from './authentification/inscription/inscription';
import { UserProfile } from './authentification/user-profile/user-profile';
import { DemandeComponent } from './demande/demande';
import { AddDonComponent } from './dons/add-don/add-don';
import { Home } from './home/home';
import { AlertsComponent } from './alerts/alerts';
import { DemandesEnAttenteAdminComponent } from './demandes-en-attente-admin/demandes-en-attente-admin';
import { PostListComponent } from './posts-list/posts-list';
import { ProfileComponent } from './profile/profile';

export const routes: Routes = [
  { path: '', component: Home },          
  { path: 'home', component: Home },
  { path: 'demande', component: DemandeComponent },
  { path: 'add-don', component: AddDonComponent },
  { path: 'alerts', component: AlertsComponent },
  { path: 'demandes-en-attente', component: DemandesEnAttenteAdminComponent },
  { path: 'notifications', component: AlertsComponent },
   { path: 'profile', component: ProfileComponent },

  { path: 'posts', component: PostListComponent }, 
  { path: 'login', component: Login },
  { path: 'profile', component: UserProfile },
  { path: 'inscription', component: Inscription},

  { path: '**', redirectTo: 'login' }
];

