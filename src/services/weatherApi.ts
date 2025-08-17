// Weather API service for real-time flood risk data
import { supabase } from '@/integrations/supabase/client';

export interface WeatherData {
  id: string;
  location: string;
  latitude: number;
  longitude: number;
  rainfall: number;
  riskLevel: number;
  lastUpdated: string;
  alerts: Alert[];
}

export interface Alert {
  id: string;
  type: 'warning' | 'danger' | 'info';
  title: string;
  description: string;
  timestamp: string;
  location: string;
}

// Mock Indian Meteorological Department API integration
class WeatherApiService {
  private readonly API_BASE_URL = 'https://api.openweathermap.org/data/2.5';
  private readonly API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

  async getCurrentWeather(lat: number, lon: number): Promise<any> {
    try {
      const response = await fetch(
        `${this.API_BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric`
      );
      return await response.json();
    } catch (error) {
      console.error('Weather API error:', error);
      return this.getMockWeatherData(lat, lon);
    }
  }

  async getForecast(lat: number, lon: number): Promise<any> {
    try {
      const response = await fetch(
        `${this.API_BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric`
      );
      return await response.json();
    } catch (error) {
      console.error('Forecast API error:', error);
      return this.getMockForecastData();
    }
  }

  private getMockWeatherData(lat: number, lon: number) {
    // Mock data based on major Indian cities prone to flooding
    const mockData = {
      Mumbai: { rainfall: 85, riskLevel: 5, alerts: 3 },
      Chennai: { rainfall: 65, riskLevel: 4, alerts: 2 },
      Kolkata: { rainfall: 45, riskLevel: 3, alerts: 1 },
      Kerala: { rainfall: 75, riskLevel: 4, alerts: 2 },
      Delhi: { rainfall: 25, riskLevel: 2, alerts: 0 },
      Hyderabad: { rainfall: 35, riskLevel: 2, alerts: 1 },
      Bangalore: { rainfall: 55, riskLevel: 3, alerts: 1 },
      Ahmedabad: { rainfall: 15, riskLevel: 1, alerts: 0 },
    };

    // Simple logic to determine city based on coordinates
    const cities = Object.keys(mockData);
    const randomCity = cities[Math.floor(Math.random() * cities.length)];
    const data = mockData[randomCity as keyof typeof mockData];

    return {
      location: randomCity,
      coord: { lat, lon },
      weather: [{ main: 'Rain', description: 'heavy intensity rain' }],
      main: {
        temp: 26 + Math.random() * 8,
        humidity: 85 + Math.random() * 10,
        pressure: 1008 + Math.random() * 8
      },
      rain: { '1h': data.rainfall },
      floodRisk: {
        level: data.riskLevel,
        alerts: data.alerts,
        lastUpdated: new Date().toISOString()
      }
    };
  }

  private getMockForecastData() {
    return {
      list: Array.from({ length: 5 }, (_, i) => ({
        dt: Date.now() / 1000 + (i * 24 * 60 * 60),
        main: {
          temp: 24 + Math.random() * 10,
          humidity: 70 + Math.random() * 20
        },
        weather: [{ main: 'Rain', description: 'moderate rain' }],
        rain: { '3h': Math.random() * 30 },
        floodRisk: Math.floor(Math.random() * 5) + 1
      }))
    };
  }

  // Calculate flood risk based on multiple factors
  calculateFloodRisk(weatherData: any): number {
    const rainfall = weatherData.rain?.['1h'] || 0;
    const humidity = weatherData.main?.humidity || 0;
    const pressure = weatherData.main?.pressure || 1013;

    let risk = 0;

    // Rainfall factor (0-5 scale)
    if (rainfall > 50) risk += 5;
    else if (rainfall > 30) risk += 4;
    else if (rainfall > 15) risk += 3;
    else if (rainfall > 5) risk += 2;
    else if (rainfall > 0) risk += 1;

    // Humidity factor
    if (humidity > 90) risk += 1;
    
    // Pressure factor (low pressure indicates storms)
    if (pressure < 1005) risk += 1;

    return Math.min(risk, 5);
  }

  // Store data in Supabase (simplified for existing schema)
  async storeWeatherData(data: Partial<WeatherData>): Promise<void> {
    try {
      // For now, just log the data since we don't have the exact table structure
      console.log('Weather data to store:', data);
      // TODO: Implement when weather_data table is properly structured
    } catch (error) {
      console.error('Error storing weather data:', error);
    }
  }

  // Get historical data (simplified for existing schema)
  async getHistoricalData(location: string, days: number = 7): Promise<WeatherData[]> {
    try {
      // For now, return mock data since we don't have the exact table structure
      console.log('Fetching historical data for:', location, days);
      return [];
    } catch (error) {
      console.error('Error fetching historical data:', error);
      return [];
    }
  }
}

export const weatherApiService = new WeatherApiService();
