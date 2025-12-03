import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Notification {
  id: string;
  message: string;
  lu?: boolean;
  dateEnvoi?: string;
  type?: string;
  statut?: string;
  emetteur?: any;
  recepteur?: any;
  demande?: any;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private baseUrl = 'http://localhost:8081/api/notifications';

  constructor(private http: HttpClient) {}

  getNotificationsByUser(userId: string): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.baseUrl}/user/${userId}`);
  }

  markAsRead(notificationId: string): Observable<any> {
    return this.http.put(`${this.baseUrl}/${notificationId}/marquer-lue`, {});
  }

  deleteNotification(notificationId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${notificationId}`);
  }

  deleteAllNotifications(userId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/user/${userId}/toutes`);
  }
  // Ajoutez cette méthode à votre NotificationService
createNotification(notificationData: any): Observable<Notification> {
  return this.http.post<Notification>(this.baseUrl, notificationData);
}
}
