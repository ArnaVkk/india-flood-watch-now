
import React from 'react';
import { AlertTriangle, MapPin, Camera, Phone, Navigation, Shield, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { type FloodRiskArea } from '@/services/geolocation';

interface RiskPanelProps {
  userRole: 'citizen' | 'responder';
  selectedLocation?: string;
  floodRiskArea?: FloodRiskArea | null;
}

const RiskPanel = ({ userRole, selectedLocation = "Mumbai, Maharashtra", floodRiskArea }: RiskPanelProps) => {
  const riskLevel = floodRiskArea?.riskLevel || 4;
  const riskColor = riskLevel >= 4 ? 'bg-red-500' : riskLevel >= 2 ? 'bg-amber-500' : 'bg-green-500';
  const locationName = floodRiskArea?.name || selectedLocation;
  const alerts = floodRiskArea?.alerts || [];
  
  const renderStars = (level: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`text-lg transition-all duration-300 transform hover:scale-125 cursor-pointer ${
          i < level ? 'text-yellow-400 hover:text-yellow-500' : 'text-gray-300 hover:text-gray-400'
        }`}
        style={{ animationDelay: `${i * 100}ms` }}
      >
        ★
      </span>
    ));
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Current Risk */}
      <Card className="transition-all duration-300 hover:shadow-lg hover:scale-[1.02] animate-scale-in">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2 text-lg group">
            <MapPin className="w-5 h-5 text-blue-600 transition-all duration-300 group-hover:text-blue-700 group-hover:scale-110" />
            <span className="transition-colors duration-300 group-hover:text-blue-700">Current Location</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <p className="text-sm text-gray-600 transition-colors duration-300 hover:text-gray-800">{locationName}</p>
            
            <div className="flex items-center space-x-3">
              <div className="flex animate-fade-in" style={{ animationDelay: '200ms' }}>{renderStars(riskLevel)}</div>
              <Badge 
                variant={riskLevel >= 4 ? 'destructive' : riskLevel >= 2 ? 'default' : 'secondary'}
                className="transition-all duration-300 hover:scale-105 animate-fade-in"
                style={{ animationDelay: '400ms' }}
              >
                {riskLevel >= 4 ? 'Critical' : riskLevel >= 2 ? 'Moderate' : 'Low'} Risk
              </Badge>
            </div>

            {/* Risk Type Badge */}
            {floodRiskArea && (
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">
                  {floodRiskArea.type.charAt(0).toUpperCase() + floodRiskArea.type.slice(1)} Area
                </Badge>
                <span className="text-xs text-gray-500">
                  Updated: {new Date(floodRiskArea.lastUpdated).toLocaleTimeString()}
                </span>
              </div>
            )}

            <div className={`w-full h-2 rounded-full bg-gray-200 overflow-hidden animate-fade-in`} style={{ animationDelay: '600ms' }}>
              <div
                className={`h-full rounded-full ${riskColor} transition-all duration-1000 ease-out transform origin-left`}
                style={{ 
                  width: `${(riskLevel / 5) * 100}%`,
                  animation: 'slide-in-right 1s ease-out 0.6s both'
                }}
              ></div>
            </div>

            {riskLevel >= 3 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 transition-all duration-300 hover:bg-red-100 hover:border-red-300 animate-fade-in" style={{ animationDelay: '800ms' }}>
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 animate-pulse" />
                  <div className="text-sm text-red-800">
                    <p className="font-medium transition-colors duration-300 hover:text-red-900">Flood Warning Active</p>
                    <p className="transition-colors duration-300 hover:text-red-900">Heavy rainfall expected. Avoid low-lying areas.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions based on user role */}
      {userRole === 'citizen' ? (
        <Card className="transition-all duration-300 hover:shadow-lg hover:scale-[1.02] animate-scale-in" style={{ animationDelay: '200ms' }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg transition-colors duration-300 hover:text-blue-700">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start transition-all duration-300 transform hover:scale-105 hover:shadow-md animate-fade-in" variant="outline" style={{ animationDelay: '300ms' }}>
              <MapPin className="w-4 h-4 mr-2 transition-transform duration-300 hover:scale-110" />
              Find Evacuation Routes
            </Button>
            <Button className="w-full justify-start transition-all duration-300 transform hover:scale-105 hover:shadow-md animate-fade-in" variant="outline" style={{ animationDelay: '400ms' }}>
              <Camera className="w-4 h-4 mr-2 transition-transform duration-300 hover:scale-110" />
              Report Flood (Upload Photo)
            </Button>
            <Button className="w-full justify-start bg-red-600 hover:bg-red-700 text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg animate-fade-in" style={{ animationDelay: '500ms' }}>
              <Phone className="w-4 h-4 mr-2 transition-transform duration-300 hover:scale-110 animate-pulse" />
              Emergency Contacts
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="transition-all duration-300 hover:shadow-lg hover:scale-[1.02] animate-scale-in" style={{ animationDelay: '200ms' }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg transition-colors duration-300 hover:text-blue-700">Response Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-start transition-all duration-300 transform hover:scale-105 hover:shadow-md animate-fade-in" variant="outline" style={{ animationDelay: '300ms' }}>
              Resource Allocation
            </Button>
            <Button className="w-full justify-start transition-all duration-300 transform hover:scale-105 hover:shadow-md animate-fade-in" variant="outline" style={{ animationDelay: '400ms' }}>
              Send Alerts
            </Button>
            <Button className="w-full justify-start transition-all duration-300 transform hover:scale-105 hover:shadow-md animate-fade-in" variant="outline" style={{ animationDelay: '500ms' }}>
              Historical Comparison
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Recent Alerts */}
      <Card className="transition-all duration-300 hover:shadow-lg hover:scale-[1.02] animate-scale-in" style={{ animationDelay: '400ms' }}>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg transition-colors duration-300 hover:text-blue-700">Recent Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="border-l-4 border-red-500 pl-3 py-2 transition-all duration-300 hover:border-red-600 hover:bg-red-50 hover:scale-[1.02] cursor-pointer animate-fade-in" style={{ animationDelay: '500ms' }}>
              <p className="text-sm font-medium text-red-800 transition-colors duration-300 hover:text-red-900">Heavy Rainfall Warning</p>
              <p className="text-xs text-gray-600 transition-colors duration-300 hover:text-gray-800">Mumbai, Maharashtra • 2 hours ago</p>
            </div>
            <div className="border-l-4 border-amber-500 pl-3 py-2 transition-all duration-300 hover:border-amber-600 hover:bg-amber-50 hover:scale-[1.02] cursor-pointer animate-fade-in" style={{ animationDelay: '600ms' }}>
              <p className="text-sm font-medium text-amber-800 transition-colors duration-300 hover:text-amber-900">River Level Rising</p>
              <p className="text-xs text-gray-600 transition-colors duration-300 hover:text-gray-800">Yamuna River, Delhi • 4 hours ago</p>
            </div>
            <div className="border-l-4 border-blue-500 pl-3 py-2 transition-all duration-300 hover:border-blue-600 hover:bg-blue-50 hover:scale-[1.02] cursor-pointer animate-fade-in" style={{ animationDelay: '700ms' }}>
              <p className="text-sm font-medium text-blue-800 transition-colors duration-300 hover:text-blue-900">Evacuation Complete</p>
              <p className="text-xs text-gray-600 transition-colors duration-300 hover:text-gray-800">Kochi, Kerala • 6 hours ago</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RiskPanel;
