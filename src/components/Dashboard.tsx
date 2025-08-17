
import { useState, useEffect } from 'react';
import { Bell, MapPin, Users, AlertTriangle, TrendingUp, Droplets, Wind, Thermometer, Clock } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Header from './Header';
import MapView from './MapView';
import MapViewOpenStreet from './MapViewOpenStreet';
import MapViewOpenStreetSimple from './MapViewOpenStreetSimple';
import MapViewTest from './MapViewTest';
import MapViewTestNew from './MapViewTestNew';
import MapViewBasic from './MapViewBasic';
import LeafletMapContainer from './LeafletMapContainer';
import LeafletMapContainerSimple from './LeafletMapContainerSimple';
import BasicLeafletMap from './BasicLeafletMap';
import BasicLeafletMapWithFloodData from './BasicLeafletMapWithFloodData';
import RiskPanel from './RiskPanel';
import EmergencyContacts from './EmergencyContacts';
import FloodReporting from './FloodReporting';
import AlertsPanel from './AlertsPanel';
import LiveDevicePanel from './LiveDevicePanel';
import { geolocationService, type FloodRiskArea } from '@/services/geolocation';

interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  rainfall: number;
  condition: string;
}

const Dashboard = () => {
  const [userRole, setUserRole] = useState<'citizen' | 'responder'>('citizen');
  const [selectedLocation, setSelectedLocation] = useState<FloodRiskArea | null>(null);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showEmergencyContacts, setShowEmergencyContacts] = useState(false);
  const [showReporting, setShowReporting] = useState(false);
  const [activeTab, setActiveTab] = useState('map');
  const [mapType, setMapType] = useState<'svg' | 'openstreet'>('svg');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [totalAlerts, setTotalAlerts] = useState(0);
  const [affectedAreas, setAffectedAreas] = useState(0);
  const [totalReports, setTotalReports] = useState(0);

  useEffect(() => {
    // Load initial data
    const areas = geolocationService.getFloodRiskAreas();
    const alertCount = areas.reduce((sum, area) => sum + area.alerts.length, 0);
    const affectedCount = areas.filter(area => area.riskLevel >= 3).length;
    
    setTotalAlerts(alertCount);
    setAffectedAreas(affectedCount);
    setTotalReports(23); // Mock data

    // Load weather data
    loadWeatherData();
  }, []);

  const loadWeatherData = async () => {
    try {
      // Mock weather data - in real app, this would come from weatherApiService
      const mockWeather: WeatherData = {
        temperature: 28,
        humidity: 85,
        windSpeed: 15,
        rainfall: 45,
        condition: 'Heavy Rain'
      };
      setWeatherData(mockWeather);
    } catch (error) {
      console.error('Error loading weather data:', error);
    }
  };

  const handleLocationSelect = (location: FloodRiskArea) => {
    setSelectedLocation(location);
  };

  const stats = [
    {
      title: 'Active Alerts',
      value: totalAlerts,
      icon: <AlertTriangle className="w-5 h-5" />,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    },
    {
      title: 'Affected Areas',  
      value: affectedAreas,
      icon: <MapPin className="w-5 h-5" />,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      title: 'Citizen Reports',
      value: totalReports,
      icon: <Users className="w-5 h-5" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Risk Trend',
      value: '+12%',
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 animate-fade-in">
      <Header userRole={userRole} onRoleChange={setUserRole} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Enhanced Header with Quick Actions */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
            <p className="text-gray-600">Real-time flood monitoring across India</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowAlerts(true)}
              className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              <Bell className="w-5 h-5" />
              {totalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                  {totalAlerts}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setShowEmergencyContacts(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium"
            >
              Emergency
            </button>
            
            <button
              onClick={() => setShowReporting(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
            >
              Report Flood
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {stats.map((stat, index) => (
            <Card key={index} className={`p-6 ${stat.bgColor} ${stat.borderColor} border transition-all duration-300 hover:shadow-lg animate-fade-in`} style={{ animationDelay: `${index * 100}ms` }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.color} mt-1`}>{stat.value}</p>
                </div>
                <div className={`${stat.color} ${stat.bgColor} p-3 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Weather Panel */}
        {weatherData && (
          <Card className="p-6 mb-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white animate-slide-in-right">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Thermometer className="w-5 h-5 mr-2" />
              Current Weather Conditions
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <Thermometer className="w-6 h-6 mx-auto mb-2 opacity-80" />
                <p className="text-sm opacity-80">Temperature</p>
                <p className="text-xl font-bold">{weatherData.temperature}°C</p>
              </div>
              <div className="text-center">
                <Droplets className="w-6 h-6 mx-auto mb-2 opacity-80" />
                <p className="text-sm opacity-80">Humidity</p>
                <p className="text-xl font-bold">{weatherData.humidity}%</p>
              </div>
              <div className="text-center">
                <Wind className="w-6 h-6 mx-auto mb-2 opacity-80" />
                <p className="text-sm opacity-80">Wind Speed</p>
                <p className="text-xl font-bold">{weatherData.windSpeed} km/h</p>
              </div>
              <div className="text-center">
                <Droplets className="w-6 h-6 mx-auto mb-2 opacity-80" />
                <p className="text-sm opacity-80">Rainfall</p>
                <p className="text-xl font-bold">{weatherData.rainfall} mm</p>
              </div>
            </div>
            <div className="mt-4 text-center">
              <Badge className="bg-white/20 text-white border-white/30">
                {weatherData.condition}
              </Badge>
            </div>
          </Card>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-col space-y-4 mb-6">
          {/* Map Type Selector */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Map View Options</h3>
            <div className="flex space-x-2">
              <Button
                variant={mapType === 'svg' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapType('svg')}
              >
                SVG India Map
              </Button>
              <Button
                variant={mapType === 'openstreet' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setMapType('openstreet')}
              >
                OpenStreetMap + Topography
              </Button>
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { id: 'map', label: 'Interactive Map', icon: <MapPin className="w-4 h-4" /> },
              { id: 'risk', label: 'Risk Analysis', icon: <AlertTriangle className="w-4 h-4" /> },
              { id: 'devices', label: 'Live Devices', icon: <TrendingUp className="w-4 h-4" /> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map/Risk Panel */}
          <div className="lg:col-span-3">
            <Card className="h-[700px] overflow-hidden">
              {activeTab === 'map' ? (
                mapType === 'openstreet' ? (
                  <BasicLeafletMapWithFloodData 
                    onError={(error) => console.error('Map error:', error)}
                  />
                ) : (
                  <MapView
                    selectedLocation={selectedLocation}
                    onLocationSelect={handleLocationSelect}
                  />
                )
              ) : activeTab === 'risk' ? (
                <div className="p-6 h-full">
                  <RiskPanel 
                    userRole={userRole} 
                    selectedLocation={selectedLocation?.name || "Mumbai, Maharashtra"}
                    floodRiskArea={selectedLocation}
                  />
                </div>
              ) : (
                <div className="p-6 h-full overflow-y-auto">
                  <LiveDevicePanel />
                </div>
              )}
            </Card>
          </div>

          {/* Side Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Current Selection */}
            {selectedLocation && (
              <Card className="p-6 animate-fade-in">
                <h3 className="font-semibold mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                  Selected Area
                </h3>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium">{selectedLocation.name}</p>
                    <p className="text-sm text-gray-600">{selectedLocation.type}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Risk Level</span>
                    <Badge className={`${
                      selectedLocation.riskLevel >= 4 ? 'bg-red-100 text-red-800' :
                      selectedLocation.riskLevel >= 3 ? 'bg-orange-100 text-orange-800' :
                      selectedLocation.riskLevel >= 2 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {selectedLocation.riskLevel}/5
                    </Badge>
                  </div>
                  {selectedLocation.alerts.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Active Alerts</p>
                      <div className="space-y-1">
                        {selectedLocation.alerts.map((alert, index) => (
                          <p key={index} className="text-sm bg-red-50 text-red-700 p-2 rounded">
                            {typeof alert === 'string' ? alert : alert.message}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowReporting(true)}
                  className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-blue-900">Report Flooding</p>
                      <p className="text-sm text-blue-700">Submit a flood report</p>
                    </div>
                  </div>
                </button>
                
                <button
                  onClick={() => setShowEmergencyContacts(true)}
                  className="w-full text-left p-3 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-red-600" />
                    <div>
                      <p className="font-medium text-red-900">Emergency Contacts</p>
                      <p className="text-sm text-red-700">Get help immediately</p>
                    </div>
                  </div>
                </button>
              </div>
            </Card>

            {/* Last Updated */}
            <Card className="p-4 bg-gray-50">
              <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4" />
                <span>Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 animate-fade-in" style={{ animationDelay: '600ms' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span className="transition-colors duration-300 hover:text-blue-600">© 2025 FloodWatch India</span>
              <span>•</span>
              <a href="#" className="hover:text-blue-600 transition-colors duration-300 transform hover:scale-105">About</a>
              <span>•</span>
              <a href="#" className="hover:text-blue-600 transition-colors duration-300 transform hover:scale-105">Privacy Policy</a>
              <span>•</span>
              <a href="#" className="hover:text-blue-600 transition-colors duration-300 transform hover:scale-105">Contact</a>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>System Status: Operational</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      {showAlerts && <AlertsPanel isOpen={showAlerts} onClose={() => setShowAlerts(false)} />}
      {showEmergencyContacts && <EmergencyContacts />}
      {showReporting && <FloodReporting />}
    </div>
  );
};

export default Dashboard;
