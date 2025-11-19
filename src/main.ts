// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

bootstrapApplication(App, {
  ...appConfig,
  providers: [
    ...appConfig.providers!,
    importProvidersFrom(HttpClientModule)  // ✅ Ajouter HttpClientModule ici
  ]
})
.catch(err => console.error(err));
