import { useState, useEffect, useRef } from 'react';
import { Layers, Map, MapPin, Navigation, AlertTriangle, Eye, EyeOff, Zap, Waves, CloudRain, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { geolocationService, type FloodRiskArea, type Location } from '@/services/geolocation';
import { weatherApiService } from '@/services/weatherApi';

interface MapViewProps {
  selectedLocation?: FloodRiskArea | null;
  onLocationSelect?: (location: FloodRiskArea) => void;
}

const MapView = ({ selectedLocation, onLocationSelect }: MapViewProps) => {
  const [activeLayer, setActiveLayer] = useState('all');
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [floodRiskAreas, setFloodRiskAreas] = useState<FloodRiskArea[]>([]);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [showWeatherOverlay, setShowWeatherOverlay] = useState(true);
  const [isRealTimeMode, setIsRealTimeMode] = useState(true);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [recentAlerts, setRecentAlerts] = useState<Array<{
    id: string;
    title: string;
    description: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    location: string;
    timestamp: string;
  }>>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const layers = [
    { id: 'all', name: 'All Layers', color: 'bg-gray-500', icon: <Eye className="w-3 h-3" /> },
    { id: 'danger', name: 'Critical Zones', color: 'bg-red-500', icon: <AlertTriangle className="w-3 h-3" /> },
    { id: 'affected', name: 'Affected Areas', color: 'bg-blue-500', icon: <Waves className="w-3 h-3" /> },
    { id: 'historical', name: 'Historical Data', color: 'bg-purple-500', icon: <Map className="w-3 h-3" /> },
    { id: 'evacuation', name: 'Evacuation Routes', color: 'bg-green-500', icon: <Navigation className="w-3 h-3" /> },
    { id: 'weather', name: 'Weather Layer', color: 'bg-cyan-500', icon: <CloudRain className="w-3 h-3" /> },
  ];

  useEffect(() => {
    // Load flood risk areas
    const areas = geolocationService.getFloodRiskAreas();
    setFloodRiskAreas(areas);

    // Set up real-time updates
    if (isRealTimeMode) {
      intervalRef.current = setInterval(() => {
        // Simulate real-time data updates
        setFloodRiskAreas(prev => {
          const updatedAreas = prev.map(area => ({
            ...area,
            riskLevel: Math.max(1, Math.min(5, area.riskLevel + (Math.random() - 0.5) * 0.5)),
            alerts: Math.random() > 0.8 ? [
              ...area.alerts, 
              { 
                type: 'warning' as const, 
                message: 'Real-time alert detected', 
                timestamp: new Date().toISOString() 
              }
            ] : area.alerts
          }));

          // Generate random recent alerts
          if (Math.random() > 0.7) {
            const alertTitles = [
              'Flood Warning Issued',
              'Water Level Rising',
              'Heavy Rainfall Alert',
              'Evacuation Advisory',
              'Emergency Response Activated'
            ];
            const alertDescriptions = [
              'Water levels are rising rapidly in the area',
              'Heavy rainfall expected in next 2 hours',
              'Residents advised to move to higher ground',
              'Emergency services are on standby',
              'Monitor local conditions closely'
            ];
            const severities: Array<'critical' | 'high' | 'medium' | 'low'> = ['critical', 'high', 'medium', 'low'];
            const locations = ['Mumbai Central', 'Bandra West', 'Andheri East', 'Worli', 'Colaba', 'Powai'];

            const newAlert = {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
              title: alertTitles[Math.floor(Math.random() * alertTitles.length)],
              description: alertDescriptions[Math.floor(Math.random() * alertDescriptions.length)],
              severity: severities[Math.floor(Math.random() * severities.length)],
              location: locations[Math.floor(Math.random() * locations.length)],
              timestamp: new Date().toISOString()
            };

            setRecentAlerts(prev => [newAlert, ...prev.slice(0, 4)]); // Keep only last 5 alerts
          }

          return updatedAreas;
        });
        setLastUpdateTime(new Date());
      }, 5000); // Update every 5 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRealTimeMode]);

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
    if (activeLayer === 'weather') return area.type === 'coastal' || area.type === 'river';
    if (activeLayer === 'evacuation') return area.riskLevel >= 3;
    return true;
  });

  const toggleRealTimeMode = () => {
    setIsRealTimeMode(!isRealTimeMode);
  };

  const getWeatherPattern = () => {
    const patterns = [
      'animate-pulse opacity-30',
      'animate-bounce opacity-20',
      'animate-ping opacity-25'
    ];
    return patterns[Math.floor(Math.random() * patterns.length)];
  };

  // Add keyboard shortcuts for power users
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.ctrlKey) {
        switch (event.key) {
          case 'r':
            event.preventDefault();
            setIsRealTimeMode(!isRealTimeMode);
            break;
          case 'w':
            event.preventDefault();
            setShowWeatherOverlay(!showWeatherOverlay);
            break;
          case 'l':
            event.preventDefault();
            getCurrentLocation();
            break;
          case '1':
          case '2':
          case '3':
          case '4':
          case '5':
          case '6':
            event.preventDefault();
            const layerIndex = parseInt(event.key) - 1;
            if (layers[layerIndex]) {
              setActiveLayer(layers[layerIndex].id);
            }
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isRealTimeMode, showWeatherOverlay, layers]);

  return (
    <div className="relative h-full animate-scale-in">
      {/* Map Container */}
      <div className="relative w-full h-full bg-gradient-to-br from-blue-50 to-green-50 rounded-lg overflow-hidden transition-all duration-500 hover:shadow-2xl">
        {/* India Map Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-blue-50 to-blue-100 transition-all duration-1000">
          {/* SVG Map of India */}
          <svg
            viewBox="0 0 800 600"
            className="absolute inset-0 w-full h-full"
            style={{ filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.1))' }}
          >
            {/* India Map Outline */}
            <g fill="#e5f3ff" stroke="#0ea5e9" strokeWidth="2" opacity="0.8">
              {/* Main India outline - simplified but recognizable shape */}
              <path d="M200 100 L250 80 L300 90 L350 85 L400 95 L450 100 L500 110 L540 130 L560 150 L580 180 L590 220 L585 260 L575 300 L560 340 L540 380 L510 420 L480 450 L440 470 L400 480 L360 485 L320 480 L280 470 L240 450 L210 420 L190 380 L180 340 L175 300 L180 260 L190 220 L195 180 L200 140 Z" />
              
              {/* Kashmir region */}
              <path d="M300 90 L320 75 L340 80 L350 85 L340 95 L320 100 L300 95 Z" />
              
              {/* Northeast states */}
              <path d="M500 110 L520 105 L530 115 L525 125 L510 130 L500 125 Z" />
              
              {/* Southern peninsula detail */}
              <path d="M360 485 L380 500 L390 520 L385 540 L370 550 L350 545 L340 525 L345 505 L360 485 Z" />
              
              {/* Western coast detail */}
              <path d="M210 420 L200 440 L195 460 L200 480 L210 470 L220 450 L210 420 Z" />
              
              {/* Eastern coast detail */}
              <path d="M540 380 L550 400 L545 420 L535 430 L525 420 L530 400 L540 380 Z" />
            </g>
            
            {/* State boundaries - major ones */}
            <g stroke="#0ea5e9" strokeWidth="1" fill="none" opacity="0.4">
              {/* Maharashtra */}
              <path d="M240 300 L300 295 L310 320 L300 350 L270 360 L240 350 Z" />
              
              {/* Karnataka */}
              <path d="M270 360 L320 355 L330 380 L320 410 L290 420 L270 410 Z" />
              
              {/* Tamil Nadu */}
              <path d="M320 410 L360 405 L370 430 L360 460 L330 470 L320 450 Z" />
              
              {/* Andhra Pradesh */}
              <path d="M330 380 L380 375 L390 400 L380 430 L350 435 L330 425 Z" />
              
              {/* Kerala */}
              <path d="M290 420 L320 450 L315 480 L300 490 L285 480 L290 450 Z" />
              
              {/* West Bengal */}
              <path d="M480 250 L520 245 L525 270 L520 290 L490 295 L480 275 Z" />
              
              {/* Odisha */}
              <path d="M450 300 L490 295 L495 320 L485 340 L455 345 L450 325 Z" />
              
              {/* Gujarat */}
              <path d="M200 250 L240 245 L250 270 L240 290 L210 295 L200 275 Z" />
              
              {/* Rajasthan */}
              <path d="M200 180 L250 175 L260 200 L250 230 L220 235 L200 215 Z" />
              
              {/* Uttar Pradesh */}
              <path d="M300 180 L380 175 L385 200 L375 220 L345 225 L300 205 Z" />
              
              {/* Madhya Pradesh */}
              <path d="M280 220 L360 215 L365 240 L355 265 L325 270 L280 245 Z" />
              
              {/* Bihar */}
              <path d="M420 200 L470 195 L475 215 L465 235 L435 240 L420 220 Z" />
            </g>
            
            {/* Major rivers */}
            <g stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.6">
              {/* Ganges River */}
              <path d="M320 190 Q380 200 420 210 Q460 220 500 240 Q520 250 540 270" strokeDasharray="5,5" />
              
              {/* Yamuna River */}
              <path d="M320 190 Q340 210 360 230 Q380 250 400 270" strokeDasharray="3,3" />
              
              {/* Brahmaputra River */}
              <path d="M520 140 Q530 160 540 180 Q550 200 560 220" strokeDasharray="4,4" />
              
              {/* Narmada River */}
              <path d="M280 250 Q320 260 360 270 Q400 280 440 290" strokeDasharray="3,3" />
              
              {/* Godavari River */}
              <path d="M350 300 Q380 320 410 340 Q440 360 470 380" strokeDasharray="4,4" />
              
              {/* Krishna River */}
              <path d="M320 350 Q350 370 380 390 Q410 410 440 430" strokeDasharray="3,3" />
              
              {/* Kaveri River */}
              <path d="M300 400 Q320 420 340 440 Q360 460 380 480" strokeDasharray="2,2" />
            </g>
            
            {/* Major cities markers */}
            <g>
              {/* Mumbai */}
              <circle cx="250" cy="320" r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
              <text x="255" y="315" fontSize="10" fill="#374151" fontWeight="bold">Mumbai</text>
              
              {/* Delhi */}
              <circle cx="320" cy="190" r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
              <text x="325" y="185" fontSize="10" fill="#374151" fontWeight="bold">Delhi</text>
              
              {/* Bangalore */}
              <circle cx="300" cy="400" r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
              <text x="305" y="395" fontSize="10" fill="#374151" fontWeight="bold">Bangalore</text>
              
              {/* Chennai */}
              <circle cx="350" cy="440" r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
              <text x="355" y="435" fontSize="10" fill="#374151" fontWeight="bold">Chennai</text>
              
              {/* Kolkata */}
              <circle cx="500" cy="270" r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
              <text x="505" y="265" fontSize="10" fill="#374151" fontWeight="bold">Kolkata</text>
              
              {/* Hyderabad */}
              <circle cx="350" cy="370" r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
              <text x="355" y="365" fontSize="10" fill="#374151" fontWeight="bold">Hyderabad</text>
              
              {/* Pune */}
              <circle cx="280" cy="330" r="3" fill="#f59e0b" stroke="white" strokeWidth="1" />
              <text x="285" y="325" fontSize="9" fill="#374151">Pune</text>
              
              {/* Ahmedabad */}
              <circle cx="220" cy="260" r="3" fill="#f59e0b" stroke="white" strokeWidth="1" />
              <text x="225" y="255" fontSize="9" fill="#374151">Ahmedabad</text>
            </g>
          </svg>
          
          {/* Weather Overlay */}
          {showWeatherOverlay && (
            <div className="absolute inset-0 pointer-events-none">
              {/* Rain Animation */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-200/10 to-blue-300/20 animate-pulse"></div>
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className={`absolute w-1 h-8 bg-blue-400/30 rounded-full ${getWeatherPattern()}`}
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${1 + Math.random() * 2}s`
                  }}
                />
              ))}
            </div>
          )}
          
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

          {/* Enhanced User Location Marker */}
          {userLocation && (
            <div
              className="absolute z-30 transition-all duration-500"
              style={{
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)'
              }}
              title={`Your Location: ${userLocation.city || 'Current Position'}`}
            >
              {/* Main marker */}
              <div className="relative">
                <div className="w-6 h-6 bg-blue-600 rounded-full border-3 border-white shadow-xl animate-pulse relative z-10">
                  <div className="absolute inset-0 bg-blue-600 rounded-full animate-ping opacity-40"></div>
                  <div className="absolute inset-1 bg-blue-400 rounded-full"></div>
                  <MapPin className="w-4 h-4 text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                </div>
                
                {/* Accuracy circle */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 border-2 border-blue-300 rounded-full opacity-50 animate-pulse"></div>
                
                {/* Location label */}
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg whitespace-nowrap">
                  📍 You are here
                  {userLocation.city && (
                    <div className="text-blue-100 text-xs">{userLocation.city}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Flood Risk Areas positioned on India map */}
          {filteredAreas.map((area, index) => {
            // Map coordinates based on actual Indian geography
            const getMapPosition = (city: string) => {
              const positions: Record<string, { x: number; y: number }> = {
                'Mumbai': { x: 250, y: 320 },
                'Delhi': { x: 320, y: 190 },
                'Bangalore': { x: 300, y: 400 },
                'Kolkata': { x: 500, y: 270 },
                'Chennai': { x: 350, y: 440 },
                'Hyderabad': { x: 350, y: 370 },
                'Pune': { x: 280, y: 330 },
                'Ahmedabad': { x: 220, y: 260 }
              };
              return positions[city] || { x: 300 + Math.random() * 200, y: 200 + Math.random() * 200 };
            };

            const position = getMapPosition(area.name);
            const riskSize = 20 + (area.riskLevel * 8); // Size based on risk level
            
            return (
              <div
                key={area.id}
                className={`absolute transition-all duration-500 transform hover:scale-125 cursor-pointer animate-fade-in group ${
                  selectedLocation?.id === area.id ? 'z-20 scale-110' : 'z-10'
                }`}
                style={{
                  left: `${(position.x / 800) * 100}%`,
                  top: `${(position.y / 600) * 100}%`,
                  transform: 'translate(-50%, -50%)',
                  animationDelay: `${index * 150}ms`
                }}
                onClick={() => onLocationSelect?.(area)}
                title={`${area.name} - Risk Level: ${area.riskLevel}/5`}
              >
                {/* Risk Area Circle */}
                <div
                  className={`rounded-full ${getRiskColor(area.riskLevel)} opacity-70 transition-all duration-300 hover:opacity-90 border-2 border-white shadow-lg group-hover:shadow-xl`}
                  style={{ 
                    width: `${riskSize}px`, 
                    height: `${riskSize}px`,
                    animation: area.riskLevel >= 4 ? 'pulse 2s infinite' : 'none'
                  }}
                >
                  {/* Inner pulse effect for high risk areas */}
                  {area.riskLevel >= 4 && (
                    <div 
                      className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-40"
                      style={{ animationDuration: '1.5s' }}
                    ></div>
                  )}
                </div>
                
                {/* Location Label */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-medium shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap border">
                  <div className="text-gray-800">{area.name}</div>
                  <div className={`text-xs font-bold ${
                    area.riskLevel >= 4 ? 'text-red-600' :
                    area.riskLevel >= 3 ? 'text-orange-600' :
                    area.riskLevel >= 2 ? 'text-yellow-600' :
                    'text-green-600'
                  }`}>
                    Risk: {area.riskLevel}/5
                  </div>
                  {area.alerts.length > 0 && (
                    <div className="text-red-500 text-xs font-semibold">
                      {area.alerts.length} Alert{area.alerts.length > 1 ? 's' : ''}
                    </div>
                  )}
                </div>

                {/* Alert indicator */}
                {area.alerts.length > 0 && (
                  <div className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold animate-bounce shadow-lg">
                    {area.alerts.length}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Enhanced Controls */}
        <div className="absolute top-4 left-4 space-y-2 z-10">
          {/* Current Location Button */}
          <button
            onClick={getCurrentLocation}
            disabled={isLoadingLocation}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg transition-all duration-300 hover:shadow-xl px-3 py-2 rounded text-sm font-medium disabled:opacity-50 flex items-center space-x-2"
          >
            {isLoadingLocation ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Navigation className="w-4 h-4" />
            )}
            {!isLoadingLocation && <span>Find Me</span>}
          </button>

          {/* Real-time Toggle */}
          <button
            onClick={toggleRealTimeMode}
            className={`px-3 py-2 rounded text-sm font-medium shadow-lg transition-all duration-300 flex items-center space-x-2 ${
              isRealTimeMode 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gray-600 hover:bg-gray-700 text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>{isRealTimeMode ? 'Live' : 'Static'}</span>
            {isRealTimeMode && <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></div>}
          </button>

          {/* Weather Toggle */}
          <button
            onClick={() => setShowWeatherOverlay(!showWeatherOverlay)}
            className={`px-3 py-2 rounded text-sm font-medium shadow-lg transition-all duration-300 flex items-center space-x-2 ${
              showWeatherOverlay 
                ? 'bg-cyan-600 hover:bg-cyan-700 text-white' 
                : 'bg-gray-600 hover:bg-gray-700 text-white'
            }`}
          >
            {showWeatherOverlay ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>Weather</span>
          </button>
        </div>

        {/* Enhanced Layer Controls */}
        <Card className="absolute top-4 right-4 p-4 bg-white/95 backdrop-blur-sm transition-all duration-300 hover:bg-white hover:shadow-xl animate-slide-in-right z-10 min-w-[200px]">
          <div className="flex items-center space-x-2 mb-3">
            <Layers className="w-5 h-5 text-blue-600 transition-transform duration-300 hover:rotate-180" />
            <span className="text-sm font-semibold text-gray-800">Map Layers</span>
            {isRealTimeMode && (
              <Badge className="bg-green-100 text-green-800 text-xs px-2 py-1">
                LIVE
              </Badge>
            )}
          </div>
          <div className="space-y-2">
            {layers.map((layer, index) => (
              <button
                key={layer.id}
                onClick={() => setActiveLayer(layer.id)}
                className={`w-full justify-start text-xs transition-all duration-300 transform hover:scale-102 hover:shadow-md animate-fade-in px-3 py-2.5 rounded-md font-medium flex items-center space-x-3 ${
                  activeLayer === layer.id 
                    ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300' 
                    : 'bg-transparent text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-4 h-4 rounded-full ${layer.color} transition-transform duration-300 hover:scale-110 flex items-center justify-center`}>
                  <div className="text-white text-xs">
                    {layer.icon}
                  </div>
                </div>
                <span className="flex-1 text-left">{layer.name}</span>
                {activeLayer === layer.id && (
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                )}
              </button>
            ))}
          </div>
          
          {/* Layer Stats */}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="text-xs text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Visible Areas:</span>
                <span className="font-medium">{filteredAreas.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Last Update:</span>
                <span className="font-medium">{lastUpdateTime.toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Map Legend */}
        <Card className="absolute bottom-4 right-4 p-3 bg-white/95 backdrop-blur-sm z-20 transition-all duration-300 hover:bg-white">
          <div className="text-xs text-gray-700">
            <div className="font-semibold mb-2 flex items-center">
              <Map className="w-4 h-4 mr-1" />
              Map Legend
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Major Cities</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span>Secondary Cities</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-1 bg-blue-500 rounded" style={{ background: 'repeating-linear-gradient(to right, #3b82f6 0, #3b82f6 3px, transparent 3px, transparent 6px)' }}></div>
                <span>Rivers</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-red-500 rounded-full"></div>
                <span>Flood Risk Areas</span>
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-gray-200">
              <div className="text-xs text-gray-500">
                Risk Levels: Green (Low) → Red (Critical)
              </div>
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

      {/* Keyboard Shortcuts Help */}
      <Card className="absolute bottom-4 left-4 p-3 bg-white/95 backdrop-blur-sm z-20 transition-all duration-300 hover:bg-white">
        <div className="text-xs text-gray-600">
          <div className="font-semibold mb-2">Keyboard Shortcuts:</div>
          <div className="space-y-1">
            <div><kbd className="bg-gray-100 px-1 rounded">Ctrl+R</kbd> Toggle Real-time</div>
            <div><kbd className="bg-gray-100 px-1 rounded">Ctrl+W</kbd> Toggle Weather</div>
            <div><kbd className="bg-gray-100 px-1 rounded">Ctrl+L</kbd> Get Location</div>
            <div><kbd className="bg-gray-100 px-1 rounded">Ctrl+1-6</kbd> Switch Layers</div>
          </div>
        </div>
      </Card>

      {/* Real-time Connection Status */}
      {isRealTimeMode && (
        <Card className="absolute top-4 left-4 p-2 bg-white/95 backdrop-blur-sm z-20 transition-all duration-300">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-green-700">Live Connection</span>
            <Badge className="bg-green-100 text-green-800 text-xs px-2 py-1">
              {filteredAreas.reduce((total, area) => total + area.alerts.length, 0)} Active
            </Badge>
          </div>
        </Card>
      )}

      {/* Enhanced Real-time Alert Notifications */}
      {isRealTimeMode && recentAlerts.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
          {recentAlerts.slice(0, 3).map((alert, index) => (
            <div
              key={alert.id}
              className={`transform transition-all duration-500 animate-bounce-in bg-white rounded-lg shadow-xl border-l-4 p-4 ${
                alert.severity === 'critical' ? 'border-red-500 bg-red-50' :
                alert.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                alert.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                'border-blue-500 bg-blue-50'
              }`}
              style={{ 
                animationDelay: `${index * 200}ms`,
                animation: `slideInRight 0.5s ease-out ${index * 200}ms both, pulse 2s infinite ${index * 200}ms`
              }}
            >
              <div className="flex items-start space-x-3">
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  alert.severity === 'critical' ? 'bg-red-500' :
                  alert.severity === 'high' ? 'bg-orange-500' :
                  alert.severity === 'medium' ? 'bg-yellow-500' :
                  'bg-blue-500'
                }`}>
                  {alert.severity === 'critical' ? (
                    <Zap className="w-4 h-4 text-white animate-bounce" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-white" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-bold text-gray-900">{alert.title}</h4>
                    <Badge className={`text-xs px-2 py-1 ${
                      alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                      alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-700 mt-1">{alert.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">{alert.location}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setRecentAlerts(prev => prev.filter(a => a.id !== alert.id))}
                  className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MapView;
