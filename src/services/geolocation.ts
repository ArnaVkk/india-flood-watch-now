// Geolocation service for location-based flood risk assessment
export interface Location {
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  country?: string;
}

export interface FloodRiskArea {
  id: string;
  name: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  riskLevel: number;
  type: 'river' | 'coastal' | 'urban' | 'dam';
  lastUpdated: string;
  alerts: Array<{
    type: 'warning' | 'danger' | 'info';
    message: string;
    timestamp: string;
  }>;
}

class GeolocationService {
  // Major flood-prone areas in India with coordinates
  private floodRiskAreas: FloodRiskArea[] = [
    {
      id: 'mumbai',
      name: 'Mumbai, Maharashtra',
      coordinates: { lat: 19.0760, lng: 72.8777 },
      riskLevel: 5,
      type: 'coastal',
      lastUpdated: new Date().toISOString(),
      alerts: [
        {
          type: 'danger',
          message: 'Heavy rainfall warning - avoid low-lying areas',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'chennai',
      name: 'Chennai, Tamil Nadu',
      coordinates: { lat: 13.0827, lng: 80.2707 },
      riskLevel: 4,
      type: 'coastal',
      lastUpdated: new Date().toISOString(),
      alerts: [
        {
          type: 'warning',
          message: 'Cyclone approaching - coastal areas on alert',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'kolkata',
      name: 'Kolkata, West Bengal',
      coordinates: { lat: 22.5726, lng: 88.3639 },
      riskLevel: 3,
      type: 'river',
      lastUpdated: new Date().toISOString(),
      alerts: [
        {
          type: 'info',
          message: 'River levels monitored - no immediate threat',
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'kerala',
      name: 'Kochi, Kerala',
      coordinates: { lat: 9.9312, lng: 76.2673 },
      riskLevel: 4,
      type: 'river',
      lastUpdated: new Date().toISOString(),
      alerts: [
        {
          type: 'warning',
          message: 'Monsoon season - landslide risk in hilly areas',
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'delhi',
      name: 'Delhi',
      coordinates: { lat: 28.7041, lng: 77.1025 },
      riskLevel: 2,
      type: 'river',
      lastUpdated: new Date().toISOString(),
      alerts: [
        {
          type: 'info',
          message: 'Yamuna river levels normal',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'hyderabad',
      name: 'Hyderabad, Telangana',
      coordinates: { lat: 17.3850, lng: 78.4867 },
      riskLevel: 2,
      type: 'urban',
      lastUpdated: new Date().toISOString(),
      alerts: []
    },
    {
      id: 'ahmedabad',
      name: 'Ahmedabad, Gujarat',
      coordinates: { lat: 23.0225, lng: 72.5714 },
      riskLevel: 1,
      type: 'urban',
      lastUpdated: new Date().toISOString(),
      alerts: []
    },
    {
      id: 'pune',
      name: 'Pune, Maharashtra',
      coordinates: { lat: 18.5204, lng: 73.8567 },
      riskLevel: 3,
      type: 'urban',
      lastUpdated: new Date().toISOString(),
      alerts: [
        {
          type: 'warning',
          message: 'Dam release scheduled - downstream areas alert',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
        }
      ]
    }
  ];

  // Get user's current location
  async getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const location: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };

          // Reverse geocoding to get city/state info
          try {
            const cityInfo = await this.reverseGeocode(location.latitude, location.longitude);
            resolve({ ...location, ...cityInfo });
          } catch (error) {
            resolve(location);
          }
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  // Reverse geocoding to get location details
  private async reverseGeocode(lat: number, lng: number) {
    try {
      // Using a free geocoding service (in production, use a proper API)
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      );
      const data = await response.json();
      
      return {
        city: data.city || data.locality,
        state: data.principalSubdivision,
        country: data.countryName
      };
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
      return {};
    }
  }

  // Get all flood risk areas
  getFloodRiskAreas(): FloodRiskArea[] {
    return this.floodRiskAreas;
  }

  // Find nearest flood risk area
  findNearestRiskArea(userLat: number, userLng: number): FloodRiskArea | null {
    let nearestArea: FloodRiskArea | null = null;
    let minDistance = Infinity;

    for (const area of this.floodRiskAreas) {
      const distance = this.calculateDistance(
        userLat,
        userLng,
        area.coordinates.lat,
        area.coordinates.lng
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestArea = area;
      }
    }

    return nearestArea;
  }

  // Calculate distance between two coordinates (Haversine formula)
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Get evacuation routes for a location
  getEvacuationRoutes(location: Location): Array<{
    id: string;
    name: string;
    description: string;
    coordinates: Array<{ lat: number; lng: number }>;
    type: 'highway' | 'local' | 'emergency';
    estimatedTime: string;
  }> {
    // Mock evacuation routes based on location
    return [
      {
        id: 'route1',
        name: 'Eastern Express Highway',
        description: 'Primary evacuation route to higher ground',
        coordinates: [
          { lat: location.latitude, lng: location.longitude },
          { lat: location.latitude + 0.01, lng: location.longitude + 0.01 },
          { lat: location.latitude + 0.02, lng: location.longitude + 0.02 }
        ],
        type: 'highway',
        estimatedTime: '45 minutes'
      },
      {
        id: 'route2',
        name: 'Local Relief Center',
        description: 'Nearest community relief center',
        coordinates: [
          { lat: location.latitude, lng: location.longitude },
          { lat: location.latitude - 0.005, lng: location.longitude + 0.01 }
        ],
        type: 'local',
        estimatedTime: '15 minutes'
      },
      {
        id: 'route3',
        name: 'Emergency Helipad',
        description: 'Emergency helicopter evacuation point',
        coordinates: [
          { lat: location.latitude, lng: location.longitude },
          { lat: location.latitude + 0.008, lng: location.longitude - 0.005 }
        ],
        type: 'emergency',
        estimatedTime: '30 minutes'
      }
    ];
  }

  // Get nearby emergency services
  getNearbyEmergencyServices(location: Location): Array<{
    id: string;
    name: string;
    type: 'hospital' | 'police' | 'fire' | 'rescue';
    phone: string;
    address: string;
    coordinates: { lat: number; lng: number };
    distance: string;
  }> {
    return [
      {
        id: 'hospital1',
        name: 'City General Hospital',
        type: 'hospital',
        phone: '+91-22-2673-4567',
        address: 'MG Road, Mumbai',
        coordinates: { lat: location.latitude + 0.005, lng: location.longitude + 0.003 },
        distance: '2.3 km'
      },
      {
        id: 'police1',
        name: 'Local Police Station',
        type: 'police',
        phone: '100',
        address: 'Main Street',
        coordinates: { lat: location.latitude - 0.002, lng: location.longitude + 0.001 },
        distance: '800 m'
      },
      {
        id: 'fire1',
        name: 'Fire Brigade Station',
        type: 'fire',
        phone: '101',
        address: 'Industrial Area',
        coordinates: { lat: location.latitude + 0.003, lng: location.longitude - 0.004 },
        distance: '1.5 km'
      },
      {
        id: 'rescue1',
        name: 'National Disaster Response Force',
        type: 'rescue',
        phone: '1078',
        address: 'Emergency Response Center',
        coordinates: { lat: location.latitude - 0.008, lng: location.longitude + 0.006 },
        distance: '3.2 km'
      }
    ];
  }
}

export const geolocationService = new GeolocationService();
