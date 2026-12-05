import { Injectable, signal } from '@angular/core';

export interface AppNotification {
  id: number;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  readonly notifications = signal<AppNotification[]>([]);
  private nextId = 1;

  show(message: string, durationMs = 3000): void {
    const id = this.nextId++;
    this.notifications.update((list) => [...list, { id, message }]);

    setTimeout(() => {
      this.dismiss(id);
    }, durationMs);
  }

  dismiss(id: number): void {
    this.notifications.update((list) => list.filter((n) => n.id !== id));
  }
}
