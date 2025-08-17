import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, LayersControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Layers, MapPin, AlertTriangle, Droplets, Mountain, Waves, Navigation, Maximize2 } from 'lucide-react';

// Fix for default Leaflet markers - Official Leaflet 1.9.4 approach
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface CityRisk {
  id: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
  elevation: number; // meters above sea level
  floodRisk: 'very-low' | 'low' | 'moderate' | 'high' | 'very-high' | 'extreme';
  population: number;
  riskFactors: string[];
  historicalFloods: number;
  nearbyRivers: string[];
  monsoonImpact: 'low' | 'moderate' | 'high' | 'severe';
}

interface RiverData {
  name: string;
  coordinates: [number, number][];
  floodLevel: 'normal' | 'warning' | 'danger' | 'extreme';
  currentFlow: number; // cubic meters per second
}

// Comprehensive Indian cities with real topographical data and flood risk assessment
const indianCitiesWithRisk: CityRisk[] = [
  // Mumbai - Coastal, sea level, extreme flood risk
  {
    id: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    lat: 19.0760,
    lng: 72.8777,
    elevation: 11,
    floodRisk: 'extreme',
    population: 20411274,
    riskFactors: ['coastal flooding', 'urban drainage', 'sea level rise', 'heavy monsoon'],
    historicalFloods: 15,
    nearbyRivers: ['Mithi River', 'Mahim Creek'],
    monsoonImpact: 'severe'
  },
  // Chennai - Coastal, low elevation, very high risk
  {
    id: 'chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    lat: 13.0827,
    lng: 80.2707,
    elevation: 6,
    floodRisk: 'very-high',
    population: 10971108,
    riskFactors: ['coastal flooding', 'cyclones', 'poor drainage', 'groundwater depletion'],
    historicalFloods: 12,
    nearbyRivers: ['Cooum River', 'Adyar River'],
    monsoonImpact: 'severe'
  },
  // Kolkata - River delta, low elevation, very high risk
  {
    id: 'kolkata',
    name: 'Kolkata',
    state: 'West Bengal',
    lat: 22.5726,
    lng: 88.3639,
    elevation: 9,
    floodRisk: 'very-high',
    population: 14850066,
    riskFactors: ['river flooding', 'tidal surge', 'poor drainage', 'subsidence'],
    historicalFloods: 18,
    nearbyRivers: ['Hooghly River', 'Ganges Delta'],
    monsoonImpact: 'severe'
  },
  // Delhi - River plain, moderate elevation, high risk
  {
    id: 'delhi',
    name: 'New Delhi',
    state: 'Delhi',
    lat: 28.6139,
    lng: 77.2090,
    elevation: 216,
    floodRisk: 'high',
    population: 32941308,
    riskFactors: ['river flooding', 'urban runoff', 'dam releases', 'monsoon intensity'],
    historicalFloods: 8,
    nearbyRivers: ['Yamuna River'],
    monsoonImpact: 'high'
  },
  // Bangalore - Plateau, higher elevation, moderate risk
  {
    id: 'bangalore',
    name: 'Bangalore',
    state: 'Karnataka',
    lat: 12.9716,
    lng: 77.5946,
    elevation: 920,
    floodRisk: 'moderate',
    population: 13193035,
    riskFactors: ['urban flooding', 'lake overflow', 'poor planning'],
    historicalFloods: 5,
    nearbyRivers: ['Arkavathy River', 'South Pennar'],
    monsoonImpact: 'moderate'
  },
  // Hyderabad - Plateau, moderate elevation, moderate risk
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    lat: 17.3850,
    lng: 78.4867,
    elevation: 542,
    floodRisk: 'moderate',
    population: 10004144,
    riskFactors: ['urban flooding', 'lake system overflow'],
    historicalFloods: 6,
    nearbyRivers: ['Musi River'],
    monsoonImpact: 'moderate'
  },
  // Pune - Plateau, higher elevation, low-moderate risk
  {
    id: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    lat: 18.5204,
    lng: 73.8567,
    elevation: 560,
    floodRisk: 'low',
    population: 7764046,
    riskFactors: ['river flooding', 'dam releases'],
    historicalFloods: 4,
    nearbyRivers: ['Mutha River', 'Mula River'],
    monsoonImpact: 'moderate'
  },
  // Ahmedabad - River plain, moderate elevation, moderate risk
  {
    id: 'ahmedabad',
    name: 'Ahmedabad',
    state: 'Gujarat',
    lat: 23.0225,
    lng: 72.5714,
    elevation: 53,
    floodRisk: 'moderate',
    population: 8854444,
    riskFactors: ['river flooding', 'urban drainage'],
    historicalFloods: 7,
    nearbyRivers: ['Sabarmati River'],
    monsoonImpact: 'moderate'
  },
  // Surat - Coastal plain, low elevation, high risk
  {
    id: 'surat',
    name: 'Surat',
    state: 'Gujarat',
    lat: 21.1702,
    lng: 72.8311,
    elevation: 13,
    floodRisk: 'high',
    population: 6564589,
    riskFactors: ['river flooding', 'tidal influence', 'monsoon'],
    historicalFloods: 9,
    nearbyRivers: ['Tapi River'],
    monsoonImpact: 'high'
  },
  // Jaipur - Semi-arid plateau, higher elevation, low risk
  {
    id: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    lat: 26.9124,
    lng: 75.7873,
    elevation: 431,
    floodRisk: 'low',
    population: 4200000,
    riskFactors: ['flash floods', 'urban runoff'],
    historicalFloods: 2,
    nearbyRivers: [],
    monsoonImpact: 'low'
  },
  // Lucknow - Gangetic plain, low elevation, high risk
  {
    id: 'lucknow',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    lat: 26.8467,
    lng: 80.9462,
    elevation: 123,
    floodRisk: 'high',
    population: 3382000,
    riskFactors: ['river flooding', 'monsoon', 'poor drainage'],
    historicalFloods: 11,
    nearbyRivers: ['Gomti River'],
    monsoonImpact: 'high'
  },
  // Kanpur - Gangetic plain, low elevation, very high risk
  {
    id: 'kanpur',
    name: 'Kanpur',
    state: 'Uttar Pradesh',
    lat: 26.4499,
    lng: 80.3319,
    elevation: 126,
    floodRisk: 'very-high',
    population: 3200000,
    riskFactors: ['Ganges flooding', 'industrial runoff', 'monsoon'],
    historicalFloods: 14,
    nearbyRivers: ['Ganges River'],
    monsoonImpact: 'severe'
  },
  // Nagpur - Central plateau, moderate elevation, low risk
  {
    id: 'nagpur',
    name: 'Nagpur',
    state: 'Maharashtra',
    lat: 21.1458,
    lng: 79.0882,
    elevation: 310,
    floodRisk: 'low',
    population: 2497777,
    riskFactors: ['urban flooding'],
    historicalFloods: 3,
    nearbyRivers: ['Nag River'],
    monsoonImpact: 'moderate'
  },
  // Indore - Malwa plateau, higher elevation, very low risk
  {
    id: 'indore',
    name: 'Indore',
    state: 'Madhya Pradesh',
    lat: 22.7196,
    lng: 75.8577,
    elevation: 553,
    floodRisk: 'very-low',
    population: 2170295,
    riskFactors: ['urban runoff'],
    historicalFloods: 1,
    nearbyRivers: ['Khan River'],
    monsoonImpact: 'low'
  },
  // Thane - Coastal, low elevation, very high risk
  {
    id: 'thane',
    name: 'Thane',
    state: 'Maharashtra',
    lat: 19.2183,
    lng: 72.9781,
    elevation: 7,
    floodRisk: 'very-high',
    population: 1890000,
    riskFactors: ['coastal flooding', 'tidal creeks', 'monsoon'],
    historicalFloods: 13,
    nearbyRivers: ['Thane Creek'],
    monsoonImpact: 'severe'
  },
  // Bhopal - Central plateau, moderate elevation, low risk
  {
    id: 'bhopal',
    name: 'Bhopal',
    state: 'Madhya Pradesh',
    lat: 23.2599,
    lng: 77.4126,
    elevation: 500,
    floodRisk: 'low',
    population: 1883381,
    riskFactors: ['lake overflow', 'urban flooding'],
    historicalFloods: 2,
    nearbyRivers: [],
    monsoonImpact: 'low'
  },
  // Visakhapatnam - Coastal, moderate elevation, high risk
  {
    id: 'visakhapatnam',
    name: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    lat: 17.6868,
    lng: 83.2185,
    elevation: 45,
    floodRisk: 'high',
    population: 1730320,
    riskFactors: ['coastal flooding', 'cyclones', 'river flooding'],
    historicalFloods: 8,
    nearbyRivers: ['Godavari River'],
    monsoonImpact: 'high'
  },
  // Patna - Gangetic plain, very low elevation, extreme risk
  {
    id: 'patna',
    name: 'Patna',
    state: 'Bihar',
    lat: 25.5941,
    lng: 85.1376,
    elevation: 53,
    floodRisk: 'extreme',
    population: 1684222,
    riskFactors: ['Ganges flooding', 'poor drainage', 'monsoon', 'dam releases'],
    historicalFloods: 20,
    nearbyRivers: ['Ganges River', 'Punpun River'],
    monsoonImpact: 'severe'
  },
  // Vadodara - River plain, low elevation, moderate risk
  {
    id: 'vadodara',
    name: 'Vadodara',
    state: 'Gujarat',
    lat: 22.3072,
    lng: 73.1812,
    elevation: 39,
    floodRisk: 'moderate',
    population: 1670806,
    riskFactors: ['river flooding', 'urban drainage'],
    historicalFloods: 6,
    nearbyRivers: ['Vishwamitri River'],
    monsoonImpact: 'moderate'
  },
  // Ghaziabad - Gangetic plain, low elevation, high risk
  {
    id: 'ghaziabad',
    name: 'Ghaziabad',
    state: 'Uttar Pradesh',
    lat: 28.6692,
    lng: 77.4538,
    elevation: 218,
    floodRisk: 'high',
    population: 1648643,
    riskFactors: ['river flooding', 'urban runoff', 'monsoon'],
    historicalFloods: 7,
    nearbyRivers: ['Hindon River'],
    monsoonImpact: 'high'
  }
];

// Major Indian rivers with flood monitoring data
const majorRivers: RiverData[] = [
  {
    name: 'Ganges',
    coordinates: [
      [30.0889, 78.2676], // Haridwar
      [29.9457, 78.1642], // Rishikesh
      [28.6139, 77.2090], // Delhi area
      [27.5706, 80.0982], // Kanpur area
      [25.3176, 82.9739], // Varanasi
      [25.5941, 85.1376], // Patna
      [22.5726, 88.3639]  // Kolkata
    ],
    floodLevel: 'warning',
    currentFlow: 15800
  },
  {
    name: 'Yamuna',
    coordinates: [
      [30.0889, 78.2676], // Origin
      [28.6139, 77.2090], // Delhi
      [27.2046, 78.0081], // Agra
      [25.4358, 81.8463]  // Allahabad
    ],
    floodLevel: 'danger',
    currentFlow: 2950
  },
  {
    name: 'Brahmaputra',
    coordinates: [
      [27.4728, 94.9120], // Dibrugarh
      [26.2006, 92.9376], // Guwahati
      [24.7471, 90.3914]  // Mymensingh
    ],
    floodLevel: 'extreme',
    currentFlow: 19300
  },
  {
    name: 'Godavari',
    coordinates: [
      [19.9615, 73.3074], // Nashik
      [18.7322, 79.0183], // Hyderabad area
      [17.6868, 83.2185]  // Visakhapatnam area
    ],
    floodLevel: 'normal',
    currentFlow: 3505
  },
  {
    name: 'Krishna',
    coordinates: [
      [19.0895, 73.7785], // Western Ghats
      [17.3850, 78.4867], // Hyderabad area
      [16.5062, 80.6480]  // Bay of Bengal
    ],
    floodLevel: 'warning',
    currentFlow: 2213
  }
];

// Custom icons for different risk levels
const createRiskIcon = (risk: string) => {
  const colors = {
    'very-low': '#22c55e',    // green
    'low': '#84cc16',         // lime
    'moderate': '#eab308',    // yellow
    'high': '#f97316',        // orange
    'very-high': '#ef4444',   // red
    'extreme': '#991b1b'      // dark red
  };
  
  return L.divIcon({
    html: `<div style="background-color: ${colors[risk as keyof typeof colors]}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [20, 20],
    className: 'custom-risk-icon'
  });
};

const getRiskColor = (risk: string) => {
  const colors = {
    'very-low': '#22c55e',
    'low': '#84cc16',
    'moderate': '#eab308',
    'high': '#f97316',
    'very-high': '#ef4444',
    'extreme': '#991b1b'
  };
  return colors[risk as keyof typeof colors] || '#6b7280';
};

const getRiskRadius = (risk: string, population: number) => {
  const baseRadius = Math.sqrt(population) / 100;
  const riskMultiplier = {
    'very-low': 0.5,
    'low': 0.7,
    'moderate': 1.0,
    'high': 1.3,
    'very-high': 1.6,
    'extreme': 2.0
  };
  return baseRadius * (riskMultiplier[risk as keyof typeof riskMultiplier] || 1);
};

// Map control component to fit bounds to India
const FitToIndiaControl: React.FC<{ bounds: [[number, number], [number, number]] }> = ({ bounds }) => {
  const map = useMap();
  
  useEffect(() => {
    // Fit to India on initial load with a delay to ensure map is ready
    const timer = setTimeout(() => {
      try {
        map.fitBounds(bounds, { padding: [20, 20] });
      } catch (error) {
        console.log('Map bounds setting delayed, will retry...');
        setTimeout(() => {
          try {
            map.fitBounds(bounds, { padding: [20, 20] });
          } catch (e) {
            console.log('Using fallback center view');
            map.setView([20.5937, 78.9629], 5);
          }
        }, 1000);
      }
    }, 500);
    
    return () => clearTimeout(timer);
  }, [map, bounds]);

  return null;
};

const MapViewOpenStreet: React.FC = () => {
  const [showTopography, setShowTopography] = useState(true);
  const [showRiskZones, setShowRiskZones] = useState(true);
  const [showRivers, setShowRivers] = useState(true);
  const [showPopulation, setShowPopulation] = useState(false);
  const [selectedCity, setSelectedCity] = useState<CityRisk | null>(null);
  const [mapCenter] = useState<[number, number]>([20.5937, 78.9629]); // Center of India
  const [mapZoom] = useState(5);
  const [mapLoaded, setMapLoaded] = useState(false);

  // India geographic bounds
  const indiaBounds: [[number, number], [number, number]] = [
    [6.5, 68],   // Southwest corner
    [37, 97.5]   // Northeast corner
  ];

  // Enhanced map configuration for Leaflet 1.9.4
  const mapConfig = {
    center: mapCenter,
    zoom: mapZoom,
    minZoom: 4,
    maxZoom: 18,
    maxBounds: indiaBounds,
    maxBoundsViscosity: 1.0,
    zoomControl: true,
    scrollWheelZoom: true,
    doubleClickZoom: true,
    dragging: true,
  };

  // Filter cities by risk level for statistics
  const riskStats = {
    extreme: indianCitiesWithRisk.filter(city => city.floodRisk === 'extreme').length,
    'very-high': indianCitiesWithRisk.filter(city => city.floodRisk === 'very-high').length,
    high: indianCitiesWithRisk.filter(city => city.floodRisk === 'high').length,
    moderate: indianCitiesWithRisk.filter(city => city.floodRisk === 'moderate').length,
    low: indianCitiesWithRisk.filter(city => city.floodRisk === 'low').length,
    'very-low': indianCitiesWithRisk.filter(city => city.floodRisk === 'very-low').length,
  };

  return (
    <div className="space-y-4">
      {/* Risk Statistics Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            India Flood Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-sm">
            <div className="text-center">
              <div className="font-bold text-green-600">{riskStats['very-low']}</div>
              <div className="text-xs">Very Low</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-lime-600">{riskStats.low}</div>
              <div className="text-xs">Low</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-yellow-600">{riskStats.moderate}</div>
              <div className="text-xs">Moderate</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-orange-600">{riskStats.high}</div>
              <div className="text-xs">High</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-red-600">{riskStats['very-high']}</div>
              <div className="text-xs">Very High</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-red-900">{riskStats.extreme}</div>
              <div className="text-xs">Extreme</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Map Controls */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-4 text-sm items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // This will trigger a re-center - we'll implement this functionality
                window.location.reload();
              }}
              className="flex items-center gap-1"
            >
              <Navigation className="h-4 w-4" />
              Center on India
            </Button>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="topography"
                checked={showTopography}
                onCheckedChange={setShowTopography}
              />
              <Label htmlFor="topography" className="flex items-center gap-1">
                <Mountain className="h-4 w-4" />
                Topography
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="risk-zones"
                checked={showRiskZones}
                onCheckedChange={setShowRiskZones}
              />
              <Label htmlFor="risk-zones" className="flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                Risk Zones
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="rivers"
                checked={showRivers}
                onCheckedChange={setShowRivers}
              />
              <Label htmlFor="rivers" className="flex items-center gap-1">
                <Waves className="h-4 w-4" />
                Rivers
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="population"
                checked={showPopulation}
                onCheckedChange={setShowPopulation}
              />
              <Label htmlFor="population" className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                Population
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Map */}
      <Card>
        <CardContent className="p-0">
          <div className="h-[600px] w-full relative">
            {!mapLoaded && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-muted-foreground">Loading India flood map...</p>
                </div>
              </div>
            )}
            <MapContainer
              center={mapConfig.center}
              zoom={mapConfig.zoom}
              style={{ height: '100%', width: '100%' }}
              className="rounded-lg"
              maxBounds={mapConfig.maxBounds}
              maxBoundsViscosity={mapConfig.maxBoundsViscosity}
              minZoom={mapConfig.minZoom}
              maxZoom={mapConfig.maxZoom}
              zoomControl={mapConfig.zoomControl}
              scrollWheelZoom={mapConfig.scrollWheelZoom}
              doubleClickZoom={mapConfig.doubleClickZoom}
              dragging={mapConfig.dragging}
              whenReady={() => setMapLoaded(true)}
              preferCanvas={true}
              zoomSnap={0.25}
              zoomDelta={0.25}
              wheelPxPerZoomLevel={60}
            >
              <FitToIndiaControl bounds={indiaBounds} />
              <LayersControl position="topright">
                {/* Base Maps */}
                <LayersControl.BaseLayer checked name="OpenStreetMap">
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    maxZoom={19}
                    detectRetina={true}
                  />
                </LayersControl.BaseLayer>
                
                {showTopography && (
                  <LayersControl.BaseLayer name="Topographic">
                    <TileLayer
                      url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                      attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
                      maxZoom={17}
                      detectRetina={true}
                    />
                  </LayersControl.BaseLayer>
                )}

                <LayersControl.BaseLayer name="Satellite">
                  <TileLayer
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                    maxZoom={18}
                    detectRetina={true}
                  />
                </LayersControl.BaseLayer>

                {/* Additional Terrain Layer */}
                <LayersControl.BaseLayer name="Terrain">
                  <TileLayer
                    url="https://stamen-tiles-{s}.a.ssl.fastly.net/terrain/{z}/{x}/{y}{r}.png"
                    attribution='Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    maxZoom={18}
                    detectRetina={true}
                  />
                </LayersControl.BaseLayer>

                {/* Risk Zones Overlay */}
                {showRiskZones && (
                  <LayersControl.Overlay checked name="Flood Risk Zones">
                    <>
                      {indianCitiesWithRisk.map((city) => (
                        <Circle
                          key={`risk-${city.id}`}
                          center={[city.lat, city.lng]}
                          radius={getRiskRadius(city.floodRisk, city.population) * 1000}
                          pathOptions={{
                            fillColor: getRiskColor(city.floodRisk),
                            color: getRiskColor(city.floodRisk),
                            weight: 2,
                            opacity: 0.8,
                            fillOpacity: 0.3
                          }}
                        />
                      ))}
                    </>
                  </LayersControl.Overlay>
                )}

                {/* Rivers Overlay */}
                {showRivers && (
                  <LayersControl.Overlay checked name="Major Rivers">
                    <>
                      {majorRivers.map((river, index) => (
                        <React.Fragment key={`river-${index}`}>
                          {/* River polyline would go here - simplified for this example */}
                        </React.Fragment>
                      ))}
                    </>
                  </LayersControl.Overlay>
                )}
              </LayersControl>

              {/* City Markers */}
              {indianCitiesWithRisk.map((city) => (
                <Marker
                  key={city.id}
                  position={[city.lat, city.lng]}
                  icon={createRiskIcon(city.floodRisk)}
                  eventHandlers={{
                    click: () => setSelectedCity(city)
                  }}
                >
                  <Popup>
                    <div className="p-2 min-w-[250px]">
                      <h3 className="font-bold text-lg">{city.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{city.state}</p>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Elevation:</span>
                          <span className="font-medium">{city.elevation}m</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span>Population:</span>
                          <span className="font-medium">{city.population.toLocaleString()}</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span>Flood Risk:</span>
                          <Badge 
                            variant="outline" 
                            style={{ 
                              borderColor: getRiskColor(city.floodRisk),
                              color: getRiskColor(city.floodRisk)
                            }}
                          >
                            {city.floodRisk.toUpperCase()}
                          </Badge>
                        </div>
                        
                        <div className="flex justify-between">
                          <span>Historical Floods:</span>
                          <span className="font-medium">{city.historicalFloods}</span>
                        </div>
                        
                        <div className="flex justify-between">
                          <span>Monsoon Impact:</span>
                          <span className="font-medium capitalize">{city.monsoonImpact}</span>
                        </div>
                        
                        {city.nearbyRivers.length > 0 && (
                          <div>
                            <span className="font-medium">Nearby Rivers:</span>
                            <div className="text-xs text-gray-600 mt-1">
                              {city.nearbyRivers.join(', ')}
                            </div>
                          </div>
                        )}
                        
                        <div>
                          <span className="font-medium">Risk Factors:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {city.riskFactors.map((factor, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {factor}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {/* Selected City Details */}
      {selectedCity && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{selectedCity.name} Flood Risk Profile</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedCity(null)}
              >
                ✕
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold mb-2">Geographic Profile</h4>
                  <div className="text-sm space-y-1">
                    <div>Elevation: {selectedCity.elevation}m above sea level</div>
                    <div>Population: {selectedCity.population.toLocaleString()}</div>
                    <div>State: {selectedCity.state}</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Flood History</h4>
                  <div className="text-sm space-y-1">
                    <div>Historical Floods: {selectedCity.historicalFloods} recorded events</div>
                    <div>Monsoon Impact: {selectedCity.monsoonImpact}</div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold mb-2">Risk Assessment</h4>
                  <div className="text-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span>Current Risk Level:</span>
                      <Badge 
                        style={{ 
                          backgroundColor: getRiskColor(selectedCity.floodRisk),
                          color: 'white'
                        }}
                      >
                        {selectedCity.floodRisk.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">Water Bodies</h4>
                  <div className="text-sm">
                    {selectedCity.nearbyRivers.length > 0 ? (
                      selectedCity.nearbyRivers.map((river, idx) => (
                        <div key={idx} className="flex items-center gap-1">
                          <Droplets className="h-3 w-3 text-blue-500" />
                          {river}
                        </div>
                      ))
                    ) : (
                      <span className="text-gray-500">No major rivers nearby</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <h4 className="font-semibold mb-2">Primary Risk Factors</h4>
              <div className="flex flex-wrap gap-2">
                {selectedCity.riskFactors.map((factor, idx) => (
                  <Badge key={idx} variant="outline">
                    {factor}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MapViewOpenStreet;
