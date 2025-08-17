// Enhanced notification service for alerts and updates
class NotificationService {
  private permission: NotificationPermission = 'default';

  constructor() {
    this.requestPermission();
  }

  async requestPermission(): Promise<boolean> {
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission();
      return this.permission === 'granted';
    }
    return false;
  }

  // Browser notifications
  showNotification(title: string, options: {
    body: string;
    icon?: string;
    badge?: string;
    tag?: string;
    requireInteraction?: boolean;
    actions?: { action: string; title: string }[];
  }) {
    if (this.permission === 'granted') {
      const notification = new Notification(title, {
        ...options,
        icon: options.icon || '/favicon.ico',
        badge: options.badge || '/favicon.ico',
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-close after 10 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => notification.close(), 10000);
      }
    }
  }

  // Emergency alert notification
  showEmergencyAlert(message: string, location: string) {
    this.showNotification('🚨 Emergency Flood Alert', {
      body: `${message}\nLocation: ${location}`,
      requireInteraction: true,
      tag: 'emergency',
      actions: [
        { action: 'view', title: 'View Details' },
        { action: 'dismiss', title: 'Dismiss' }
      ]
    });

    // Also show browser alert for critical emergencies
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200, 100, 200]);
    }
  }

  // Weather warning notification
  showWeatherWarning(rainfall: number, location: string) {
    const severity = this.getRainfallSeverity(rainfall);
    
    this.showNotification(`🌧️ ${severity} Rainfall Alert`, {
      body: `${rainfall}mm rainfall detected in ${location}`,
      tag: 'weather-warning',
    });
  }

  // Push notification registration (for future use with service worker)
  async registerForPushNotifications(): Promise<PushSubscription | null> {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.VITE_VAPID_PUBLIC_KEY
        });
        return subscription;
      } catch (error) {
        console.error('Push notification registration failed:', error);
        return null;
      }
    }
    return null;
  }

  private getRainfallSeverity(rainfall: number): string {
    if (rainfall >= 200) return 'Extreme';
    if (rainfall >= 100) return 'Very Heavy';
    if (rainfall >= 50) return 'Heavy';
    if (rainfall >= 25) return 'Moderate';
    return 'Light';
  }
}

export const notificationService = new NotificationService();
