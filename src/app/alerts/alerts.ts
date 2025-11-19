import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { NotificationService, Notification } from '../services/notification';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor],
  templateUrl: './alerts.html',
  styleUrls: ['./alerts.css']
})
export class AlertsComponent implements OnInit {
  notifications: Notification[] = [];

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    const userId = '691c9a07fc190a851b9b97dc';
    this.notificationService.getNotificationsByUser(userId).subscribe({
      next: (data) => this.notifications = data,
      error: () => this.useMockData()
    });
  }

  markAsRead(id: string) {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        const notif = this.notifications.find(n => n.id === id);
        if (notif) notif.lu = true;
      }
    });
  }

  deleteNotification(id: string) {
    this.notificationService.deleteNotification(id).subscribe({
      next: () => this.notifications = this.notifications.filter(n => n.id !== id)
    });
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.lu).length;
  }

  private useMockData() {
    this.notifications = [
      { id: '1', message: 'Test notif 1', lu: false, dateEnvoi: new Date().toISOString(), type: 'INFO', statut: 'EN_ATTENTE' },
      { id: '2', message: 'Test notif 2', lu: true, dateEnvoi: new Date().toISOString(), type: 'ALERTE', statut: 'ACCEPTEE' }
    ];
  }
}
