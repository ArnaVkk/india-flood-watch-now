import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Zap, 
  Wifi, 
  Satellite, 
  MapPin, 
  TrendingUp, 
  Shield, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings
} from 'lucide-react';

interface LiveDeviceStatus {
  id: string;
  name: string;
  location: string;
  status: 'online' | 'offline' | 'maintenance';
  batteryLevel: number;
  signalStrength: number;
  lastUpdate: string;
  dataPoints: number;
}

const LiveDevicePanel: React.FC = () => {
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'basic' | 'pro' | 'enterprise'>('pro');

  // Mock device data - in real app this would come from API
  const mockDevices: LiveDeviceStatus[] = [
    {
      id: '1',
      name: 'Mumbai Coastal Sensor',
      location: 'Mumbai, Maharashtra',
      status: 'online',
      batteryLevel: 85,
      signalStrength: 92,
      lastUpdate: '2 minutes ago',
      dataPoints: 1247
    },
    {
      id: '2',
      name: 'Kolkata River Monitor',
      location: 'Kolkata, West Bengal',
      status: 'online',
      batteryLevel: 67,
      signalStrength: 78,
      lastUpdate: '5 minutes ago',
      dataPoints: 987
    },
    {
      id: '3',
      name: 'Chennai Weather Station',
      location: 'Chennai, Tamil Nadu',
      status: 'maintenance',
      batteryLevel: 23,
      signalStrength: 45,
      lastUpdate: '2 hours ago',
      dataPoints: 654
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'offline': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'maintenance': return <Settings className="h-4 w-4 text-yellow-500" />;
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-red-500';
      case 'maintenance': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const plans = [
    {
      id: 'basic',
      name: 'Basic Live Detection',
      price: '₹2,999/month',
      features: [
        'Up to 5 live devices',
        'Real-time water level monitoring',
        'Basic alert system',
        'Email notifications',
        '24/7 data collection'
      ],
      recommended: false
    },
    {
      id: 'pro',
      name: 'Pro Live Detection',
      price: '₹7,999/month',
      features: [
        'Up to 25 live devices',
        'Advanced flood prediction AI',
        'Multi-channel alerts (SMS, Email, WhatsApp)',
        'Weather integration',
        'Custom dashboard',
        'Priority support'
      ],
      recommended: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise Solution',
      price: 'Custom pricing',
      features: [
        'Unlimited devices',
        'State-wide coverage',
        'API access',
        'Custom integrations',
        'Dedicated support team',
        'On-premise deployment option'
      ],
      recommended: false
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Live Device Network</h2>
          <p className="text-muted-foreground">Real-time flood monitoring and detection system</p>
        </div>
        <Button 
          onClick={() => setUpgradeModalOpen(!upgradeModalOpen)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
        >
          <Zap className="h-4 w-4 mr-2" />
          Upgrade to Live
        </Button>
      </div>

      {/* Current Status */}
      <Alert>
        <Satellite className="h-4 w-4" />
        <AlertDescription>
          <strong>Demo Mode:</strong> You're currently viewing simulated data. Upgrade to Live Detection for real-time monitoring from IoT devices across India.
        </AlertDescription>
      </Alert>

      {/* Mock Devices Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mockDevices.map((device) => (
          <Card key={device.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(device.status)}
                  <CardTitle className="text-sm">{device.name}</CardTitle>
                </div>
                <Badge variant="outline" className="text-xs">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(device.status)} mr-1`} />
                  {device.status}
                </Badge>
              </div>
              <CardDescription className="text-xs flex items-center">
                <MapPin className="h-3 w-3 mr-1" />
                {device.location}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Battery Level</span>
                  <span>{device.batteryLevel}%</span>
                </div>
                <Progress value={device.batteryLevel} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Signal Strength</span>
                  <span>{device.signalStrength}%</span>
                </div>
                <Progress value={device.signalStrength} className="h-2" />
              </div>
              
              <Separator />
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Last Update:</span>
                <span>{device.lastUpdate}</span>
              </div>
              
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Data Points:</span>
                <span>{device.dataPoints.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upgrade Plans (Collapsible) */}
      {upgradeModalOpen && (
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50">
          <CardHeader>
            <CardTitle className="text-center">Upgrade to Live Detection</CardTitle>
            <CardDescription className="text-center">
              Get real-time flood monitoring with IoT devices across India
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {plans.map((plan) => (
                <Card 
                  key={plan.id} 
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedPlan === plan.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  } ${plan.recommended ? 'border-2 border-blue-300' : ''}`}
                  onClick={() => setSelectedPlan(plan.id as 'basic' | 'pro' | 'enterprise')}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{plan.name}</CardTitle>
                      {plan.recommended && (
                        <Badge className="bg-blue-600 text-white">Recommended</Badge>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-blue-600">{plan.price}</div>
                  </CardHeader>
                  
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
          
          <CardFooter className="flex justify-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setUpgradeModalOpen(false)}
            >
              Maybe Later
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <TrendingUp className="h-4 w-4 mr-2" />
              Start {selectedPlan} Plan
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Benefits Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="text-center p-4">
          <Wifi className="h-8 w-8 text-blue-500 mx-auto mb-2" />
          <h3 className="font-semibold">Real-time Data</h3>
          <p className="text-xs text-muted-foreground mt-1">Live updates every 30 seconds</p>
        </Card>
        
        <Card className="text-center p-4">
          <Shield className="h-8 w-8 text-green-500 mx-auto mb-2" />
          <h3 className="font-semibold">Early Warning</h3>
          <p className="text-xs text-muted-foreground mt-1">AI-powered flood prediction</p>
        </Card>
        
        <Card className="text-center p-4">
          <MapPin className="h-8 w-8 text-purple-500 mx-auto mb-2" />
          <h3 className="font-semibold">Wide Coverage</h3>
          <p className="text-xs text-muted-foreground mt-1">500+ sensors across India</p>
        </Card>
        
        <Card className="text-center p-4">
          <Clock className="h-8 w-8 text-orange-500 mx-auto mb-2" />
          <h3 className="font-semibold">24/7 Monitoring</h3>
          <p className="text-xs text-muted-foreground mt-1">Continuous surveillance</p>
        </Card>
      </div>
    </div>
  );
};

export default LiveDevicePanel;