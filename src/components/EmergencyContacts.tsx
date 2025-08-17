import React, { useState } from 'react';
import { Phone, MapPin, Clock, Users, AlertTriangle, Navigation } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { geolocationService, type Location } from '@/services/geolocation';

interface EmergencyContactsProps {
  userLocation?: Location | null;
  onClose?: () => void;
}

const EmergencyContacts = ({ userLocation, onClose }: EmergencyContactsProps) => {
  const [isLocating, setIsLocating] = useState(false);

  // National Emergency Numbers
  const nationalEmergency = [
    { name: 'Police', number: '100', icon: '🚔', description: 'General police emergency' },
    { name: 'Fire Brigade', number: '101', icon: '🚒', description: 'Fire and rescue services' },
    { name: 'Ambulance', number: '108', icon: '🚑', description: 'Medical emergency services' },
    { name: 'NDRF', number: '1078', icon: '🛟', description: 'National Disaster Response Force' },
    { name: 'Women Helpline', number: '1091', icon: '👩‍⚕️', description: 'Women safety helpline' },
    { name: 'Child Helpline', number: '1098', icon: '👶', description: 'Child safety and support' },
  ];

  // Flood-specific emergency contacts
  const floodSpecific = [
    { name: 'NDMA Control Room', number: '+91-11-26701700', icon: '🌊', description: 'National Disaster Management Authority' },
    { name: 'IMD Chennai', number: '+91-44-25361721', icon: '🌦️', description: 'Indian Meteorological Department' },
    { name: 'Flood Forecast Center', number: '+91-11-24611793', icon: '📊', description: 'Central Water Commission' },
    { name: 'Coast Guard Rescue', number: '1554', icon: '⛵', description: 'Indian Coast Guard emergency' },
  ];

  const nearbyServices = userLocation ? geolocationService.getNearbyEmergencyServices(userLocation) : [];

  const makeCall = (number: string) => {
    window.open(`tel:${number}`, '_self');
  };

  const getCurrentLocation = async () => {
    setIsLocating(true);
    try {
      await geolocationService.getCurrentLocation();
    } catch (error) {
      console.error('Location error:', error);
    } finally {
      setIsLocating(false);
    }
  };

  return (
    <div className="space-y-6 p-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-red-600 flex items-center justify-center gap-2">
          <AlertTriangle className="w-6 h-6 animate-pulse" />
          Emergency Contacts
        </h1>
        <p className="text-gray-600">Quick access to emergency services and flood response teams</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {nationalEmergency.slice(0, 4).map((contact) => (
          <Button
            key={contact.number}
            onClick={() => makeCall(contact.number)}
            className="h-auto p-4 flex flex-col items-center gap-2 bg-red-600 hover:bg-red-700 text-white"
          >
            <span className="text-2xl">{contact.icon}</span>
            <span className="font-bold text-lg">{contact.number}</span>
            <span className="text-xs opacity-90">{contact.name}</span>
          </Button>
        ))}
      </div>

      {/* National Emergency Numbers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-red-600" />
            National Emergency Numbers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nationalEmergency.map((contact) => (
              <div key={contact.number} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{contact.icon}</span>
                  <div>
                    <div className="font-semibold">{contact.name}</div>
                    <div className="text-sm text-gray-600">{contact.description}</div>
                  </div>
                </div>
                <Button
                  onClick={() => makeCall(contact.number)}
                  size="sm"
                  className="bg-red-600 hover:bg-red-700"
                >
                  Call {contact.number}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Flood-Specific Contacts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-blue-600" />
            Flood Emergency Contacts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {floodSpecific.map((contact) => (
              <div key={contact.number} className="flex items-center justify-between p-3 border rounded-lg hover:bg-blue-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{contact.icon}</span>
                  <div>
                    <div className="font-semibold">{contact.name}</div>
                    <div className="text-sm text-gray-600">{contact.description}</div>
                  </div>
                </div>
                <Button
                  onClick={() => makeCall(contact.number)}
                  size="sm"
                  variant="outline"
                  className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                >
                  Call
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Nearby Emergency Services */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-600" />
            Nearby Emergency Services
            {!userLocation && (
              <Button
                onClick={getCurrentLocation}
                disabled={isLocating}
                size="sm"
                variant="outline"
                className="ml-auto"
              >
                {isLocating ? (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Navigation className="w-4 h-4" />
                )}
                Get Location
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {userLocation ? (
            <div className="space-y-3">
              {nearbyServices.map((service) => (
                <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-green-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      service.type === 'hospital' ? 'bg-red-100 text-red-600' :
                      service.type === 'police' ? 'bg-blue-100 text-blue-600' :
                      service.type === 'fire' ? 'bg-orange-100 text-orange-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {service.type === 'hospital' ? '🏥' :
                       service.type === 'police' ? '👮' :
                       service.type === 'fire' ? '🚒' : '🛟'}
                    </div>
                    <div>
                      <div className="font-semibold">{service.name}</div>
                      <div className="text-sm text-gray-600">{service.address}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {service.distance}
                        </Badge>
                        <Badge variant={service.type === 'hospital' ? 'destructive' : 'default'} className="text-xs">
                          {service.type.charAt(0).toUpperCase() + service.type.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    onClick={() => makeCall(service.phone)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Call
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Enable location access to find nearby emergency services</p>
              <Button
                onClick={getCurrentLocation}
                disabled={isLocating}
                className="mt-3"
                variant="outline"
              >
                {isLocating ? 'Getting Location...' : 'Get My Location'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Important Notes */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-semibold text-amber-800">Important Notes:</h3>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>• For immediate life-threatening emergencies, call 112 (Emergency Response Support Service)</li>
                <li>• Keep your phone charged and carry a power bank during flood situations</li>
                <li>• Share your location with family members before moving to evacuation centers</li>
                <li>• Follow official evacuation orders from local authorities</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {onClose && (
        <div className="text-center">
          <Button onClick={onClose} variant="outline">
            Close Emergency Contacts
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmergencyContacts;
