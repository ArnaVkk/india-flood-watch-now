import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { supabase } from '@/integrations/supabase/client';
import { floodDataService, type FloodRiskLocation, type City, type WeatherStation } from '@/services/floodDataService';
import MapLegend from './MapLegend';
import DatabaseDebug from './DatabaseDebug';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface LeafletMapContainerProps {
  onError: (error: string) => void;
}

const LeafletMapContainer: React.FC<LeafletMapContainerProps> = ({ onError }) => {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [floodRiskAreas, setFloodRiskAreas] = useState<FloodRiskLocation[]>([]);
  const [majorCities, setMajorCities] = useState<City[]>([]);
  const [weatherStations, setWeatherStations] = useState<WeatherStation[]>([]);
  const [legendVisible, setLegendVisible] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Center of India
  const mapCenter: [number, number] = [20.5937, 78.9629];
  const mapZoom = 5;

  // India geographic bounds
  const indiaBounds: [[number, number], [number, number]] = [
    [6.5, 68],   // Southwest corner
    [37, 97.5]   // Northeast corner
  ];

  useEffect(() => {
    // Load flood data from Supabase
    const loadFloodData = async () => {
      try {
        console.log('🔄 Loading flood data from Supabase...');
        setDataLoading(true);
        setDataError(null);
        
        // Debug: Direct query to flood_zones table
        console.log('📡 Making direct query to flood_zones table...');
        const { data: floodZones, error: floodError } = await (supabase as any)
          .from('flood_zones')
          .select('*');
          
        if (floodError) {
          console.error('❌ Direct flood_zones query error:', floodError);
        } else {
          console.log('✅ Direct flood_zones data:', floodZones);
        }
        
        console.log('Fetching flood risk areas via service...');
        const riskAreas = await floodDataService.getFloodRiskAreas();
        console.log('✅ Flood risk areas loaded:', riskAreas.length);
        console.log('📋 Sample risk areas:', riskAreas.slice(0, 3));

        console.log('Fetching major cities...');
        const cities = await floodDataService.getMajorCities();
        console.log('✅ Major cities loaded:', cities.length);
        console.log('📋 Sample cities:', cities.slice(0, 2));

        console.log('Fetching weather stations...');
        const stations = await floodDataService.getWeatherStations();
        console.log('✅ Weather stations loaded:', stations.length);
        console.log('📋 Sample stations:', stations.slice(0, 2));

        setFloodRiskAreas(riskAreas);
        setMajorCities(cities);
        setWeatherStations(stations);
        
        console.log('🎯 All flood data loaded successfully!');
        console.log('📊 Final state:', { 
          floodAreas: riskAreas.length, 
          cities: cities.length, 
          stations: stations.length 
        });
      } catch (error) {
        console.error('❌ Error loading flood data:', error);
        setDataError(error instanceof Error ? error.message : 'Failed to load flood data');
        onError('Failed to load flood data from database');
      } finally {
        setDataLoading(false);
      }
    };

    loadFloodData();
  }, [onError]);

  useEffect(() => {
    // Check if Leaflet is properly loaded
    if (typeof window !== 'undefined' && !window.L) {
      onError('Leaflet library not loaded properly');
      return;
    }

    // Set a timeout to detect if map fails to load
    const timeoutId = setTimeout(() => {
      if (!mapLoaded) {
        onError('Map took too long to load');
      }
    }, 10000);

    return () => clearTimeout(timeoutId);
  }, [mapLoaded, onError]);

  const handleMapReady = () => {
    console.log('Leaflet map loaded successfully!');
    setMapLoaded(true);
  };

  // Create custom icons for different risk levels
  const createRiskIcon = (riskLevel: number, areaType: string) => {
    const color = floodDataService.getRiskLevelColor(riskLevel);
    const icon = floodDataService.getAreaTypeIcon(areaType);
    
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          background-color: ${color};
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 3px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          box-shadow: 0 3px 8px rgba(0,0,0,0.4);
          position: relative;
        ">
          <span style="filter: drop-shadow(0 1px 1px rgba(0,0,0,0.8)); color: white; font-weight: bold;">${icon}</span>
          <div style="
            position: absolute;
            top: -8px;
            right: -8px;
            background: ${color};
            color: white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            font-weight: bold;
            border: 2px solid white;
          ">${riskLevel}</div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16]
    });
  };

  // Create city marker icon
  const cityIcon = L.divIcon({
    className: 'city-marker',
    html: `
      <div style="
        background-color: #3b82f6;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      ">
        <span style="color: white; filter: drop-shadow(0 1px 1px rgba(0,0,0,0.5));">🏙️</span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });

  // Create weather station icon
  const weatherIcon = L.divIcon({
    className: 'weather-marker',
    html: `
      <div style="
        background-color: #10b981;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 8px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      ">
        <span style="color: white; filter: drop-shadow(0 1px 1px rgba(0,0,0,0.5));">🌡️</span>
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -11]
  });

  try {
    return (
      <div className="h-full w-full relative">
        {!mapLoaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center space-y-2">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-muted-foreground">Loading India map...</p>
            </div>
          </div>
        )}
        
        {/* Database Debug Panel */}
        <DatabaseDebug />
        
        {/* Map Legend */}
        <MapLegend 
          isVisible={legendVisible}
          onToggle={() => setLegendVisible(!legendVisible)}
        />
        
        {/* Data Loading Indicator */}
        {dataLoading && (
          <div className="absolute top-4 right-4 z-[1000] bg-white rounded-lg shadow-lg p-3">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-gray-700">Loading flood data...</span>
            </div>
          </div>
        )}
        
        {/* Data Error Indicator */}
        {dataError && (
          <div className="absolute top-4 right-4 z-[1000] bg-red-100 border border-red-400 text-red-700 rounded-lg shadow-lg p-3">
            <div className="flex items-center gap-2">
              <span className="text-sm">⚠️ {dataError}</span>
            </div>
          </div>
        )}
        
        {/* Data Stats */}
        {!dataLoading && !dataError && (
          <div className="absolute bottom-4 right-4 z-[1000] bg-white rounded-lg shadow-lg p-2">
            <div className="text-xs text-gray-600 space-y-1">
              <div>🌊 Risk Areas: {floodRiskAreas.length}</div>
              <div>🏙️ Cities: {majorCities.length}</div>
              <div>🌡️ Stations: {weatherStations.length}</div>
            </div>
          </div>
        )}
        
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: '100%', width: '100%' }}
          className="rounded-lg"
          maxBounds={indiaBounds}
          maxBoundsViscosity={1.0}
          minZoom={4}
          maxZoom={15}
          whenReady={handleMapReady}
          zoomControl={true}
          scrollWheelZoom={true}
          doubleClickZoom={true}
          dragging={true}
        >
          <LayersControl position="topright">
            {/* Base Layers */}
            <LayersControl.BaseLayer checked name="OpenStreetMap">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                maxZoom={19}
              />
            </LayersControl.BaseLayer>
            
            <LayersControl.BaseLayer name="Topographic">
              <TileLayer
                url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
                attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
                maxZoom={17}
              />
            </LayersControl.BaseLayer>
            
            <LayersControl.BaseLayer name="Satellite">
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                maxZoom={18}
              />
            </LayersControl.BaseLayer>
          </LayersControl>
          
          {/* Render flood risk areas from Supabase */}
          {floodRiskAreas.length > 0 && floodRiskAreas.map((area) => (
            <Marker
              key={`flood-${area.id}`}
              position={[area.latitude, area.longitude]}
              icon={createRiskIcon(area.risk_level, area.area_type)}
            >
              <Popup>
                <div className="p-2 min-w-[200px]">
                  <h3 className="font-bold text-sm mb-1">{area.name}</h3>
                  <p className="text-xs text-gray-600 mb-2">
                    {area.city_name}, {area.state_name}
                  </p>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>Risk Level:</span>
                      <span className="font-semibold" style={{ color: floodDataService.getRiskLevelColor(area.risk_level) }}>
                        {floodDataService.getRiskLevelDescription(area.risk_level)} ({area.risk_level}/5)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="capitalize">{area.area_type.replace('_', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Population Affected:</span>
                      <span>{area.population_affected?.toLocaleString() || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Flood:</span>
                      <span>{area.last_flood_date || 'Unknown'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span>{area.drainage_capacity}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Render major cities from Supabase */}
          {majorCities.map((city) => (
            <Marker
              key={`city-${city.id}`}
              position={[city.latitude, city.longitude]}
              icon={cityIcon}
            >
              <Popup>
                <div className="p-2 min-w-[150px]">
                  <h3 className="font-bold text-sm mb-1">{city.name}</h3>
                  <p className="text-xs text-gray-600 mb-2">{city.state_name}</p>
                  <div className="text-xs">
                    <div className="flex justify-between">
                      <span>Population:</span>
                      <span>{city.population?.toLocaleString() || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Render weather stations from Supabase */}
          {weatherStations.map((station) => (
            <Marker
              key={`weather-${station.id}`}
              position={[station.latitude, station.longitude]}
              icon={weatherIcon}
            >
              <Popup>
                <div className="p-2 min-w-[150px]">
                  <h3 className="font-bold text-sm mb-1">{station.station_name}</h3>
                  <p className="text-xs text-gray-600 mb-2">
                    {station.city_name}
                  </p>
                  <div className="text-xs">
                    <div className="flex justify-between">
                      <span>Station Code:</span>
                      <span className="font-mono">{station.station_code}</span>
                    </div>
                    {station.is_active !== undefined && (
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <span className={station.is_active ? 'text-green-600' : 'text-red-600'}>
                          {station.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    );
  } catch (error) {
    console.error('Error rendering map:', error);
    onError(`Map rendering error: ${error}`);
    return <div>Map Error</div>;
  }
};

export default LeafletMapContainer;
