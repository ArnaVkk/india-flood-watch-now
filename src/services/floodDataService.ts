import { supabase } from '@/integrations/supabase/client';

export interface FloodRiskLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  risk_level: number;
  area_type: 'urban' | 'rural' | 'coastal' | 'riverine' | 'industrial';
  population_affected: number;
  last_flood_date: string | null;
  flood_frequency_per_year: number;
  elevation_meters: number;
  drainage_capacity: string;
  early_warning_systems: boolean;
  evacuation_plan_exists: boolean;
  city_name?: string;
  state_name?: string;
}

export interface WeatherStation {
  id: string;
  station_name: string;
  station_code: string;
  latitude: number;
  longitude: number;
  elevation_meters: number;
  is_active: boolean;
  city_name?: string;
}

export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  population: number;
  is_major_city: boolean;
  state_name?: string;
}

class FloodDataService {
  /**
   * Fetch all flood zones from the flood_zones table
   */
  async getFloodRiskAreas(): Promise<FloodRiskLocation[]> {
    try {
      console.log('🔍 Fetching flood zones from Supabase...');
      
      // Direct table access using any type to bypass TypeScript restrictions
      const response = await (supabase as any)
        .from('flood_zones')
        .select('*')
        .order('Date', { ascending: false });
        
      const { data, error } = response;
          
      if (error) {
        console.error('❌ Supabase error fetching flood zones:', error);
        throw new Error(`Database error: ${error.message}`);
      }
      
      if (!data || data.length === 0) {
        console.warn('⚠️ No flood zones found in database');
        return [];
      }

      console.log('✅ Raw flood zones data:', data.slice(0, 2));
      
      const mappedData = this.mapFloodZonesData(data || []);
      console.log('🎯 Processed flood zones:', mappedData.length);
      return mappedData;
    } catch (error) {
      console.error('💥 Unexpected error fetching flood zones:', error);
      // Return empty array instead of throwing to prevent app crash
      return [];
    }
  }

  /**
   * Map flood zones data from database to FloodRiskLocation format
   */
  private mapFloodZonesData(data: any[]): FloodRiskLocation[] {
    return data
      .filter(zone => zone.Latitude && zone.Longitude) // Filter out invalid coordinates
      .map(zone => {
        // Map risk level from text to number
        let riskLevel = 3; // Default to medium risk
        if (zone['Risk Level']) {
          const riskText = zone['Risk Level'].toLowerCase();
          if (riskText.includes('critical') || riskText.includes('extreme')) riskLevel = 5;
          else if (riskText.includes('high')) riskLevel = 4;
          else if (riskText.includes('moderate') || riskText.includes('medium')) riskLevel = 3;
          else if (riskText.includes('low')) riskLevel = 2;
          else if (riskText.includes('very low')) riskLevel = 1;
        }

        // Determine area type based on available info
        let areaType: 'urban' | 'rural' | 'coastal' | 'riverine' | 'industrial' = 'urban';
        if (zone.District) {
          const district = zone.District.toLowerCase();
          if (district.includes('coastal') || district.includes('port') || district.includes('kochi') || district.includes('mumbai')) areaType = 'coastal';
          else if (district.includes('river') || district.includes('ganga') || district.includes('yamuna')) areaType = 'riverine';
          else if (district.includes('rural') || district.includes('village')) areaType = 'rural';
          else if (district.includes('industrial')) areaType = 'industrial';
        }

        // Estimate population affected based on city size and risk level
        let populationAffected = 0;
        if (zone.District) {
          const district = zone.District.toLowerCase();
          if (district.includes('mumbai')) populationAffected = 2000000 * (riskLevel / 5);
          else if (district.includes('delhi') || district.includes('yamuna')) populationAffected = 1500000 * (riskLevel / 5);
          else if (district.includes('kochi')) populationAffected = 300000 * (riskLevel / 5);
          else populationAffected = 100000 * (riskLevel / 5);
        }

        return {
          id: `flood_zone_${zone.District?.replace(/\s+/g, '_').toLowerCase() || Math.random().toString(36).substring(7)}`,
          name: zone.District || `${zone.State} Flood Zone`,
          latitude: zone.Latitude,
          longitude: zone.Longitude,
          risk_level: riskLevel,
          area_type: areaType,
          population_affected: Math.round(populationAffected),
          last_flood_date: zone.Date || null,
          flood_frequency_per_year: riskLevel >= 4 ? 2 : 1, // Higher risk areas flood more frequently
          elevation_meters: 0, // Not available
          drainage_capacity: zone.Status || 'Unknown',
          early_warning_systems: zone.Status === 'danger',
          evacuation_plan_exists: zone.Status === 'danger', // Assume danger zones have evacuation plans
          city_name: zone.District || 'Unknown',
          state_name: zone.State || 'Unknown State'
        };
      });
  }

  /**
   * Fetch major cities with their coordinates
   */
  async getMajorCities(): Promise<City[]> {
    try {
      console.log('🔍 Cities table not yet available, returning empty array');
      return [];
    } catch (error) {
      console.error('💥 Unexpected error fetching major cities:', error);
      return [];
    }
  }

  /**
   * Fetch active weather stations
   */
  async getWeatherStations(): Promise<WeatherStation[]> {
    try {
      console.log('🔍 Weather stations table not yet available, returning empty array');
      return [];
    } catch (error) {
      console.error('💥 Unexpected error fetching weather stations:', error);
      return [];
    }
  }

  /**
   * Get risk level color for markers
   */
  getRiskLevelColor(riskLevel: number): string {
    if (riskLevel >= 4.5) return '#dc2626'; // Red - Very High Risk
    if (riskLevel >= 3.5) return '#ea580c'; // Orange - High Risk  
    if (riskLevel >= 2.5) return '#facc15'; // Yellow - Medium Risk
    if (riskLevel >= 1.5) return '#65a30d'; // Light Green - Low Risk
    return '#16a34a'; // Green - Very Low Risk
  }

  /**
   * Get risk level description
   */
  getRiskLevelDescription(riskLevel: number): string {
    if (riskLevel >= 4.5) return 'Very High Risk';
    if (riskLevel >= 3.5) return 'High Risk';
    if (riskLevel >= 2.5) return 'Medium Risk';
    if (riskLevel >= 1.5) return 'Low Risk';
    return 'Very Low Risk';
  }

  /**
   * Get area type icon
   */
  getAreaTypeIcon(areaType: string): string {
    switch (areaType) {
      case 'urban': return '🏙️';
      case 'rural': return '🌾';
      case 'coastal': return '🌊';
      case 'riverine': return '🏞️';
      case 'industrial': return '🏭';
      default: return '📍';
    }
  }
}

export const floodDataService = new FloodDataService();
