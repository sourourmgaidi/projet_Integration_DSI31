import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { KeycloakService } from './app/services/keycloak';

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...appConfig.providers!,
    importProvidersFrom(HttpClientModule),
    KeycloakService  // ✅ Angular créera automatiquement l'instance avec HttpClient
  ]
})
.catch((err: any) => console.error('Erreur au bootstrap', err));
