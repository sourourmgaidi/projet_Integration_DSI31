import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, tap } from 'rxjs'; // AJOUT de tap ici
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root',
})
export class KeycloakService {
  private token: string | null = null;
  loggedIn = signal(false);

  constructor(private http: HttpClient, private router: Router) {
    // Charger le token depuis localStorage au démarrage
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      this.token = savedToken;
      this.loggedIn.set(true);
    }
  }

  /**
   * 🔹 Login personnalisé avec username/password
   */
  login(username: string, password: string): Observable<any> {
    const body = new HttpParams()
      .set('grant_type', 'password')
      .set('client_id', 'angular-client')
      .set('username', username)
      .set('password', password);

    const headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );

    return this.http.post<any>(
      'http://localhost:8080/realms/projet-integration/protocol/openid-connect/token',
      body.toString(),
      { headers }
    ).pipe(
      tap((response: any) => {
        this.setToken(response.access_token);
        this.syncUserWithBackend(response.access_token);
      })
    );
  }

 /**
 * 🔹 Synchroniser l'utilisateur avec le backend (AVEC RÔLES)
 */
private syncUserWithBackend(token: string): void {
  try {
    const payload = this.decodeToken(token);
    
    // 🔥 RÉCUPÉRER LES RÔLES DEPUIS LE TOKEN
    const roles = payload.realm_access?.roles || [];
    console.log('🔍 Rôles détectés dans le token:', roles);

    const userData = {
      username: payload.preferred_username,
      email: payload.email,
      firstName: payload.given_name,
      lastName: payload.family_name,
      sub: payload.sub, // ID Keycloak
      roles: roles.join(','), // 🔥 ENVOYER LES RÔLES AU BACKEND
      photoUrl: payload.photoUrl || ''
    };

    console.log('Synchronisation utilisateur avec données:', userData);

    // Synchroniser avec le backend
    this.http.post('http://localhost:8081/api/users/sync', userData).subscribe({
      next: (user: any) => {
        console.log('✅ Utilisateur synchronisé avec le backend:', user);
        console.log('🎯 Rôle final dans MongoDB:', user.role);
        localStorage.setItem('userId', user.id);
        
        // 🔥 VÉRIFICATION FINALE
        this.debugAuth();
      },
      error: (err) => {
        console.error('❌ Erreur synchronisation:', err);
        // Même en cas d'erreur, on continue (l'utilisateur est quand même connecté)
      }
    });
  } catch (error) {
    console.error('❌ Erreur parsing token:', error);
  }
}

  /**
   * 🔹 Décoder le token JWT
   */
  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decodedPayload);
    } catch (error) {
      console.error('Erreur décodage token:', error);
      throw error;
    }
  }

  /**
   * 🔹 Sauvegarder le token après login
   */
  setToken(token: string) {
    this.token = token;
    this.loggedIn.set(true);
    localStorage.setItem('token', token);
  }

  /**
   * 🔹 Retourne le token stocké
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * 🔹 Vérifie si le token est valide (non expiré)
   */
  isTokenValid(): boolean {
    if (!this.token) return false;
    
    try {
      const payload = this.decodeToken(this.token);
      const expiration = payload.exp * 1000;
      return Date.now() < expiration;
    } catch {
      return false;
    }
  }

  /**
   * 🔹 Logout
   */
  logout() {
    this.token = null;
    this.loggedIn.set(false);
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    this.router.navigate(['/login']);
  }

  /**
   * 🔹 Vérifie si l'utilisateur est connecté ET token valide
   */
  isLoggedIn(): boolean {
    return this.loggedIn() && this.isTokenValid();
  }

  /**
   * 🔹 Parse le JWT pour récupérer l'email
   */
  getEmail(): string {
    if (!this.token) return '';
    try {
      const payload = this.decodeToken(this.token);
      return payload.email || '';
    } catch {
      return '';
    }
  }

  /**
   * 🔹 Parse le JWT pour récupérer le username (identifiant) - CORRIGÉ
   */
  getUsername(): string {
    if (!this.token) return '';
    try {
      const payload = this.decodeToken(this.token);
      return payload.preferred_username || '';
    } catch {
      return '';
    }
  }

  /**
   * 🔹 Parse le JWT pour récupérer le prénom - AJOUTÉ
   */
  getFirstName(): string {
    if (!this.token) return '';
    try {
      const payload = this.decodeToken(this.token);
      return payload.given_name || '';
    } catch {
      return '';
    }
  }
  // Ajoutez cette méthode pour debugger l'authentification
debugAuth(): void {
  console.log('=== DEBUG AUTHENTIFICATION ===');
  console.log('1. Token présent:', !!this.getToken());
  console.log('2. Token valide:', this.isTokenValid());
  console.log('3. Utilisateur connecté:', this.isLoggedIn());
  console.log('4. Rôles:', this.getRoles());
  console.log('5. Username:', this.getUsername());
  
  if (this.getToken()) {
    try {
      const payload = this.decodeToken(this.getToken()!);
      console.log('6. Payload token:', {
        exp: new Date(payload.exp * 1000),
        iat: new Date(payload.iat * 1000),
        roles: payload.realm_access?.roles
      });
    } catch (error) {
      console.error('Erreur décodage payload:', error);
    }
  }
  console.log('=== FIN DEBUG ===');
}

  /**
   * 🔹 Parse le JWT pour récupérer le nom - AJOUTÉ
   */
  getLastName(): string {
    if (!this.token) return '';
    try {
      const payload = this.decodeToken(this.token);
      return payload.family_name || '';
    } catch {
      return '';
    }
  }

  /**
   * 🔹 Parse le JWT pour récupérer les rôles
   */
  getRoles(): string[] {
    if (!this.token) return [];
    try {
      const payload = this.decodeToken(this.token);
      return payload.realm_access?.roles || [];
    } catch {
      return [];
    }
  }

  /**
   * 🔹 Parse le JWT pour récupérer l'ID utilisateur (sub) - CORRIGÉ
   */
  getUserId(): string {
    if (!this.token) return '';
    try {
      const payload = this.decodeToken(this.token);
      return payload.sub || '';
    } catch {
      return '';
    }
  }

  /**
   * 🔹 Vérifier si l'utilisateur a un rôle spécifique
   */
  hasRole(role: string): boolean {
    return this.getRoles().includes(role);
  }

  /**
   * 🔹 Vérifier si l'utilisateur a le rôle NEEDY
   */
  hasNeedyRole(): boolean {
    return this.hasRole('NEEDY');
  }

  /**
   * 🔹 Vérifier si l'utilisateur a le rôle DONNATEUR
   */
  hasDonateurRole(): boolean {
    return this.hasRole('DONNATEUR');
  }

  /**
   * 🔹 Vérifier si l'utilisateur a le rôle ASSOCIATION
   */
  hasAssociationRole(): boolean {
    return this.hasRole('ASSOCIATION');
  }

  /**
   * 🔹 Vérifier si l'utilisateur a le rôle ADMIN
   */
  hasAdminRole(): boolean {
    return this.hasRole('ADMIN');
  }

  /**
   * 🔹 Initialisation (factice pour compatibilité)
   */
  init(): Promise<boolean> {
    return Promise.resolve(this.isLoggedIn());
  }

  /**
   * 🔹 Enregistrement d'un utilisateur via backend
   */
  registerUser(userDto: any): Observable<any> {
    return this.http.post(
      'http://localhost:8081/api/users/ajouter',
      userDto
    );
  }

  /**
   * 🔹 Rafraîchir le token si nécessaire
   */
  refreshTokenIfNeeded(): boolean {
    if (!this.isTokenValid()) {
      this.logout();
      return false;
    }
    return true;
  }

  /**
   * 🔹 Réinitialiser le mot de passe via Keycloak
   */
  resetPassword(email: string): Observable<any> {
    const body = new HttpParams()
      .set('client_id', 'angular-client')
      .set('username', email);

    const headers = new HttpHeaders().set(
      'Content-Type',
      'application/x-www-form-urlencoded'
    );

    return this.http.post<any>(
      'http://localhost:8080/realms/projet-integration/protocol/openid-connect/auth',
      body.toString(),
      { headers }
    );
  }

  /**
   * 🔹 Changer le mot de passe (nécessite d'être connecté) - VERSION SIMPLIFIÉE
   */
  // Dans keycloak.service.ts - VÉRIFIEZ
changePassword(currentPassword: string, newPassword: string): Observable<any> {
  if (!this.isLoggedIn()) {
    return throwError(() => new Error('Utilisateur non connecté'));
  }

  const userId = this.getUserId();
  const passwordData = {
    currentPassword: currentPassword,
    newPassword: newPassword
  };

  // 🔥 DOIT ÊTRE PUT POUR CORRESPONDRE AU BACKEND
  return this.http.put(
    `http://localhost:8081/api/users/${userId}/reset-password`,
    passwordData
  );
}


  /**
   * 🔹 Déclencher l'email de réinitialisation de mot de passe - VERSION SIMPLIFIÉE
   */
 // Dans keycloak.service.ts - CORRECTION de forgotPassword

 /**
 * 🔹 MÉTHODE TEMPORAIRE : Forcer la mise à jour du rôle (pour debug)
 */
forceUpdateUserRole(role: string): Observable<any> {
  const userId = this.getUserId();
  if (!userId) {
    return throwError(() => new Error('Utilisateur non connecté'));
  }
  
  console.log(`🔄 Forçage du rôle vers: ${role} pour l'utilisateur: ${userId}`);
  
  return this.http.put(
    `http://localhost:8081/api/users/${userId}/force-role?role=${role}`,
    {}
  ).pipe(
    tap((user: any) => {
      console.log('✅ Rôle forcé avec succès:', user);
    })
  );
}
forgotPassword(email: string): Observable<any> {
  return this.http.post(
    'http://localhost:8081/api/users/forgot-password',
    { email: email },
    { 
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    }
  );
}
}