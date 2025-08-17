import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';

// Note: Using any types for now since alerts table doesn't exist yet
type Alert = any;
type FloodReport = any;

class RealTimeService {
  private subscribers: Map<string, () => void> = new Map();

  // Subscribe to real-time alerts
  subscribeToAlerts(callback: (alert: Alert) => void) {
    const subscription = supabase
      .channel('alerts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'alerts',
        },
        (payload) => {
          callback(payload.new as Alert);
        }
      )
      .subscribe();

    this.subscribers.set('alerts', () => subscription.unsubscribe());
    return () => subscription.unsubscribe();
  }

  // Subscribe to flood reports
  subscribeToFloodReports(callback: (report: FloodReport) => void) {
    const subscription = supabase
      .channel('flood_reports')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'flood_reports',
        },
        (payload) => {
          callback(payload.new as FloodReport);
        }
      )
      .subscribe();

    this.subscribers.set('flood_reports', () => subscription.unsubscribe());
    return () => subscription.unsubscribe();
  }

  // Subscribe to weather updates
  subscribeToWeatherUpdates(callback: (data: any) => void) {
    const subscription = supabase
      .channel('weather_data')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'weather_data',
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();

    this.subscribers.set('weather_data', () => subscription.unsubscribe());
    return () => subscription.unsubscribe();
  }

  // Cleanup all subscriptions
  cleanup() {
    this.subscribers.forEach((unsubscribe) => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    });
    this.subscribers = new Map();
  }
}

export const realTimeService = new RealTimeService();
