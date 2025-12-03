// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { Login } from './authentification/login/login';
import { Inscription } from './authentification/inscription/inscription';
import { UserProfile } from './authentification/user-profile/user-profile';
import { DemandeComponent } from './demande/demande';
import { AddDonComponent } from './dons/add-don/add-don';
import { Home } from './home/home';
import { AlertsComponent } from './alerts/alerts';
import { DemandesEnAttenteAdminComponent } from './demandes-en-attente-admin/demandes-en-attente-admin';
import { ProfileComponent } from './profile/profile';
import { MesDemandesComponent } from './mes-demandes/mes-demandes';
import { AdminDashboardComponent } from './admin/admin-dashboard/admin-dashboard';
import { PostComponent } from './post/post'; 
import { DonationsAdminComponent } from './donations-admin/donations-admin';


// CORRECTION : Ajoutez "components/" devant le chemin
import { NourritureDonationComponent } from './components/donation/nourriture-donation/nourriture-donation';
import { VetementDonationComponent } from './components/donation/vetement-donation/vetement-donation';
import { ArgentDonationComponent } from './components/donation/argent-donation/argent-donation';
import { LogementDonationComponent } from './components/donation/logement-donation/logement-donation';
import { EducationDonationComponent } from './components/donation/education-donation/education-donation';
import { SanteDonationComponent } from './components/donation/sante-donation/sante-donation';

export const routes: Routes = [
  { path: '', component: Home },          
  { path: 'home', component: Home },
  { path: 'demande', component: DemandeComponent },
  { path: 'mes-demandes', component: MesDemandesComponent },
  { path: 'add-don', component: AddDonComponent },
  { path: 'alerts', component: AlertsComponent },
  { path: 'demandes-en-attente', component: DemandesEnAttenteAdminComponent },
  { path: 'notifications', component: AlertsComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'posts', component: PostComponent }, 
  {
    path: 'admin/donations',component: DonationsAdminComponent},
  
  // ✅ CORRECTION : Routes de donation AVEC paramètre :postId
  { path: 'donation/nourriture/:postId', component: NourritureDonationComponent },
  { path: 'donation/vetements/:postId', component: VetementDonationComponent },
  { path: 'donation/argent/:postId', component: ArgentDonationComponent },
  { path: 'donation/logement/:postId', component: LogementDonationComponent },
  { path: 'donation/education/:postId', component: EducationDonationComponent },
  { path: 'donation/sante/:postId', component: SanteDonationComponent },
  
  // ✅ OPTIONNEL : Gardez aussi les routes sans postId pour d'autres usages
  { path: 'donation/nourriture', component: NourritureDonationComponent },
  { path: 'donation/vetements', component: VetementDonationComponent },
  { path: 'donation/argent', component: ArgentDonationComponent },
  { path: 'donation/logement', component: LogementDonationComponent },
  { path: 'donation/education', component: EducationDonationComponent },
  { path: 'donation/sante', component: SanteDonationComponent },
  
  { path: 'login', component: Login },
  { path: 'inscription', component: Inscription },
  { path: 'admin', component: AdminDashboardComponent },
  { path: '**', redirectTo: 'login' }
];