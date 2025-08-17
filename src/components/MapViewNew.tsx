import React, { useState, useEffect } from 'react';
import { Layers, Map, MapPin, Navigation, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { geolocationService, type FloodRiskArea, type Location } from '@/services/geolocation';

interface MapViewProps {
  selectedLocation?: FloodRiskArea | null;
  onLocationSelect?: (location: FloodRiskArea) => void;
}

const MapView = ({ selectedLocation, onLocationSelect }: MapViewProps) => {
  const [activeLayer, setActiveLayer] = useState('all');
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [floodRiskAreas, setFloodRiskAreas] = useState<FloodRiskArea[]>([]);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const layers = [
    { id: 'all', name: 'All Layers', color: 'bg-gray-500' },
    { id: 'danger', name: 'Critical Zones', color: 'bg-red-500' },
    { id: 'affected', name: 'Affected Areas', color: 'bg-blue-500' },
    { id: 'historical', name: 'Historical Data', color: 'bg-purple-500' },
    { id: 'evacuation', name: 'Evacuation Routes', color: 'bg-green-500' },
  ];

  useEffect(() => {
    // Load flood risk areas
    const areas = geolocationService.getFloodRiskAreas();
    setFloodRiskAreas(areas);
  }, []);

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const location = await geolocationService.getCurrentLocation();
      setUserLocation(location);
      
      // Find nearest risk area and select it
      const nearestArea = geolocationService.findNearestRiskArea(
        location.latitude,
        location.longitude
      );
      if (nearestArea && onLocationSelect) {
        onLocationSelect(nearestArea);
      }
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const getRiskColor = (riskLevel: number) => {
    if (riskLevel >= 4) return 'bg-red-500';
    if (riskLevel >= 3) return 'bg-amber-500';
    if (riskLevel >= 2) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getRiskAnimation = (riskLevel: number) => {
    if (riskLevel >= 4) return 'animate-pulse';
    if (riskLevel >= 3) return 'animate-bounce';
    return '';
  };

  const filteredAreas = floodRiskAreas.filter(area => {
    if (activeLayer === 'all') return true;
    if (activeLayer === 'danger') return area.riskLevel >= 4;
    if (activeLayer === 'affected') return area.riskLevel >= 2 && area.riskLevel < 4;
    if (activeLayer === 'historical') return area.riskLevel <= 2;
    return true;
  });

  return (
    <div className="relative h-full animate-scale-in">
      {/* Map Container */}
      <div className="relative w-full h-full bg-gradient-to-br from-blue-50 to-green-50 rounded-lg overflow-hidden transition-all duration-500 hover:shadow-2xl">
        {/* Mock Map Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-100 via-blue-100 to-blue-200 transition-all duration-1000">
          <Map className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-300 w-32 h-32 transition-all duration-700 hover:scale-110 hover:text-gray-400" />
          
          {/* Mock India Outline */}
          <svg className="absolute inset-0 w-full h-full opacity-20 transition-opacity duration-500 hover:opacity-30" viewBox="0 0 400 300">
            <path
              d="M80 50 L120 40 L180 60 L220 80 L280 70 L320 90 L340 130 L330 180 L300 220 L250 240 L200 250 L150 240 L100 220 L70 180 L60 130 Z"
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="2"
              className="transition-all duration-500 hover:fill-blue-200"
            />
          </svg>

          {/* User Location Marker */}
          {userLocation && (
            <div
              className="absolute w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg z-10 animate-pulse"
              style={{
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)'
              }}
              title={`Your Location: ${userLocation.city || 'Current Position'}`}
            >
              <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-30"></div>
            </div>
          )}

          {/* Flood Risk Areas */}
          {filteredAreas.map((area, index) => (
            <div
              key={area.id}
              onClick={() => onLocationSelect?.(area)}
              className={`absolute w-6 h-6 rounded-full ${getRiskColor(area.riskLevel)} ${getRiskAnimation(area.riskLevel)} opacity-80 border-2 border-white shadow-lg cursor-pointer transition-all duration-300 hover:scale-125 hover:shadow-xl animate-fade-in group ${
                selectedLocation?.id === area.id ? 'ring-4 ring-blue-500 ring-opacity-50' : ''
              }`}
              style={{
                top: `${20 + (area.coordinates.lat % 1) * 60}%`,
                left: `${20 + (area.coordinates.lng % 1) * 60}%`,
                animationDelay: `${index * 200}ms`
              }}
              title={`${area.name} - Risk Level: ${area.riskLevel}/5`}
            >
              <div className={`absolute inset-0 rounded-full ${getRiskColor(area.riskLevel)} animate-ping opacity-30 group-hover:opacity-50`}></div>
              
              {/* Risk Level Badge */}
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-white rounded-full border border-gray-300 flex items-center justify-center">
                <span className="text-xs font-bold text-gray-700">{area.riskLevel}</span>
              </div>
              
              {/* Alert Indicator */}
              {area.alerts.length > 0 && (
                <div className="absolute -top-1 -left-1 w-3 h-3">
                  <AlertTriangle className="w-3 h-3 text-red-600 animate-pulse" />
                </div>
              )}
              
              {/* Tooltip on hover */}
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap pointer-events-none z-50 shadow-lg">
                <div className="font-semibold">{area.name}</div>
                <div>Risk Level: {area.riskLevel}/5</div>
                <div>Type: {area.type}</div>
                {area.alerts.length > 0 && (
                  <div className="text-red-300 font-medium">
                    {area.alerts.length} active alert{area.alerts.length > 1 ? 's' : ''}
                  </div>
                )}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black"></div>
              </div>
            </div>
          ))}
        </div>

        {/* Current Location Button */}
        <Button
          onClick={getCurrentLocation}
          disabled={isLoadingLocation}
          className="absolute top-4 left-4 z-10 bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-all duration-300 hover:shadow-xl"
          size="sm"
        >
          {isLoadingLocation ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Navigation className="w-4 h-4" />
          )}
          {!isLoadingLocation && <span className="ml-2">Find Me</span>}
        </Button>

        {/* Layer Controls */}
        <Card className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-sm transition-all duration-300 hover:bg-white/95 hover:shadow-lg animate-slide-in-right z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Layers className="w-4 h-4 text-gray-600 transition-transform duration-300 hover:rotate-180" />
            <span className="text-sm font-medium text-gray-700">Layers</span>
          </div>
          <div className="space-y-2">
            {layers.map((layer, index) => (
              <Button
                key={layer.id}
                onClick={() => setActiveLayer(layer.id)}
                variant={activeLayer === layer.id ? 'default' : 'ghost'}
                size="sm"
                className="w-full justify-start text-xs transition-all duration-300 transform hover:scale-105 hover:shadow-md animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-3 h-3 rounded-full ${layer.color} mr-2 transition-transform duration-300 hover:scale-125`}></div>
                {layer.name}
              </Button>
            ))}
          </div>
        </Card>

        {/* Map Legend */}
        <Card className="absolute bottom-4 left-4 p-3 bg-white/90 backdrop-blur-sm transition-all duration-300 hover:bg-white/95 hover:shadow-lg animate-slide-in-right z-10" style={{ animationDelay: '300ms' }}>
          <h3 className="text-sm font-semibold text-gray-700 mb-2 transition-colors duration-300 hover:text-blue-700">Risk Levels</h3>
          <div className="space-y-1 text-xs">
            <div className="flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="w-3 h-3 rounded-full bg-red-500 transition-transform duration-300 hover:scale-125"></div>
              <span className="transition-colors duration-300 hover:text-red-600">Critical (4-5)</span>
            </div>
            <div className="flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="w-3 h-3 rounded-full bg-amber-500 transition-transform duration-300 hover:scale-125"></div>
              <span className="transition-colors duration-300 hover:text-amber-600">High (3)</span>
            </div>
            <div className="flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="w-3 h-3 rounded-full bg-yellow-500 transition-transform duration-300 hover:scale-125"></div>
              <span className="transition-colors duration-300 hover:text-yellow-600">Moderate (2)</span>
            </div>
            <div className="flex items-center space-x-2 transition-all duration-300 hover:scale-105 cursor-pointer">
              <div className="w-3 h-3 rounded-full bg-green-500 transition-transform duration-300 hover:scale-125"></div>
              <span className="transition-colors duration-300 hover:text-green-600">Low (0-1)</span>
            </div>
          </div>
        </Card>

        {/* Active Alerts Summary */}
        {filteredAreas.some(area => area.alerts.length > 0) && (
          <Card className="absolute bottom-4 right-4 p-3 bg-red-50 border-red-200 backdrop-blur-sm transition-all duration-300 hover:bg-red-100 hover:shadow-lg animate-slide-in-right z-10" style={{ animationDelay: '400ms' }}>
            <div className="flex items-center space-x-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
              <span className="text-sm font-medium text-red-800">Active Alerts</span>
            </div>
            <div className="text-xs text-red-700">
              {filteredAreas.reduce((total, area) => total + area.alerts.length, 0)} alerts across {filteredAreas.filter(area => area.alerts.length > 0).length} areas
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default MapView;
