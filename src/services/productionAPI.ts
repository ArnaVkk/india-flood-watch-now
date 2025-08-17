// Production API Service for FloodWatch India
// Handles communication with backend API server

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

class ProductionAPIService {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data: APIResponse<T> = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Weather API methods
  async syncWeatherData(): Promise<APIResponse<any>> {
    return this.request('/weather/sync', { method: 'GET' });
  }

  async getWeatherData(cityId: string, limit = 24): Promise<APIResponse<any[]>> {
    return this.request(`/weather/${cityId}?limit=${limit}`, { method: 'GET' });
  }

  // Alerts API methods
  async getAlerts(params?: {
    state?: string;
    severity?: string;
    active?: boolean;
  }): Promise<APIResponse<any[]>> {
    const searchParams = new URLSearchParams();
    if (params?.state) searchParams.append('state', params.state);
    if (params?.severity) searchParams.append('severity', params.severity);
    if (params?.active !== undefined) searchParams.append('active', params.active.toString());

    const queryString = searchParams.toString();
    const url = `/alerts${queryString ? `?${queryString}` : ''}`;
    
    return this.request(url, { method: 'GET' });
  }

  async generateAlerts(): Promise<APIResponse<any>> {
    return this.request('/alerts/generate', { method: 'POST' });
  }

  // Reports API methods
  async submitFloodReport(reportData: {
    reporterName: string;
    reporterPhone: string;
    reporterEmail?: string;
    locationDescription: string;
    latitude: number;
    longitude: number;
    cityId: string;
    waterLevel?: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    images?: string[];
  }): Promise<APIResponse<any>> {
    return this.request('/reports/flood', {
      method: 'POST',
      body: JSON.stringify(reportData),
    });
  }

  // Analytics API methods
  async getAnalyticsSummary(timeframe: '1h' | '24h' | '7d' = '24h'): Promise<APIResponse<any>> {
    return this.request(`/analytics/summary?timeframe=${timeframe}`, { method: 'GET' });
  }

  // Notifications API methods
  async sendNotifications(notifications: Array<{
    type: 'email' | 'sms' | 'push';
    recipient: string;
    subject?: string;
    message: string;
    urgency: 'low' | 'medium' | 'high' | 'critical';
  }>): Promise<APIResponse<any>> {
    return this.request('/notifications/send', {
      method: 'POST',
      body: JSON.stringify({ notifications }),
    });
  }

  // Health check
  async checkHealth(): Promise<APIResponse<any>> {
    return this.request('/health', { method: 'GET' });
  }

  // System management
  async getSystemStatus(): Promise<{
    api: boolean;
    database: boolean;
    weatherAPI: boolean;
    lastUpdate: string;
  }> {
    try {
      const response = await this.checkHealth();
      if (response.success && response.data) {
        return {
          api: response.data.services?.api?.status === 'healthy',
          database: response.data.services?.database === 'healthy',
          weatherAPI: response.data.services?.weatherAPI?.status === 'healthy',
          lastUpdate: response.data.timestamp || new Date().toISOString(),
        };
      }
    } catch (error) {
      console.error('Failed to get system status:', error);
    }
    
    return {
      api: false,
      database: false,
      weatherAPI: false,
      lastUpdate: new Date().toISOString(),
    };
  }

  // Batch operations
  async triggerBackgroundSync(): Promise<{
    weather: APIResponse<any>;
    alerts: APIResponse<any>;
  }> {
    const [weatherResponse, alertsResponse] = await Promise.allSettled([
      this.syncWeatherData(),
      this.generateAlerts(),
    ]);

    return {
      weather: weatherResponse.status === 'fulfilled' 
        ? weatherResponse.value 
        : { success: false, error: 'Weather sync failed', timestamp: new Date().toISOString() },
      alerts: alertsResponse.status === 'fulfilled' 
        ? alertsResponse.value 
        : { success: false, error: 'Alert generation failed', timestamp: new Date().toISOString() },
    };
  }
}

export const productionAPI = new ProductionAPIService();

// Helper functions for React components
export const useProductionAPI = () => {
  return {
    // Weather
    syncWeather: () => productionAPI.syncWeatherData(),
    getWeather: (cityId: string, limit?: number) => productionAPI.getWeatherData(cityId, limit),
    
    // Alerts
    getAlerts: (params?: Parameters<typeof productionAPI.getAlerts>[0]) => productionAPI.getAlerts(params),
    generateAlerts: () => productionAPI.generateAlerts(),
    
    // Reports
    submitReport: (data: Parameters<typeof productionAPI.submitFloodReport>[0]) => 
      productionAPI.submitFloodReport(data),
    
    // Analytics
    getAnalytics: (timeframe?: Parameters<typeof productionAPI.getAnalyticsSummary>[0]) => 
      productionAPI.getAnalyticsSummary(timeframe),
    
    // System
    checkHealth: () => productionAPI.checkHealth(),
    getSystemStatus: () => productionAPI.getSystemStatus(),
    triggerSync: () => productionAPI.triggerBackgroundSync(),
  };
};
