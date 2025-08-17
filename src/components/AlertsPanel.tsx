import { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Clock, MapPin, X, Phone, Navigation2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Alert {
  id: string;
  type: 'flood' | 'warning' | 'evacuation' | 'weather';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  location: string;
  timestamp: Date;
  isRead: boolean;
  actionRequired?: boolean;
  emergencyContact?: string;
}

interface AlertsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const AlertsPanel = ({ isOpen, onClose }: AlertsPanelProps) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Simulate real-time alerts
    const mockAlerts: Alert[] = [
      {
        id: '1',
        type: 'flood',
        severity: 'critical',
        title: 'Flash Flood Warning',
        message: 'Severe flooding detected in your area. Evacuate immediately to higher ground.',
        location: 'Mumbai, Maharashtra',
        timestamp: new Date(Date.now() - 5 * 60000), // 5 minutes ago
        isRead: false,
        actionRequired: true,
        emergencyContact: '108'
      },
      {
        id: '2',
        type: 'warning',
        severity: 'high',
        title: 'Heavy Rainfall Alert',
        message: 'Heavy to very heavy rainfall expected in the next 6 hours. Avoid low-lying areas.',
        location: 'Kolkata, West Bengal',
        timestamp: new Date(Date.now() - 15 * 60000), // 15 minutes ago
        isRead: false,
      },
      {
        id: '3',
        type: 'evacuation',
        severity: 'critical',
        title: 'Evacuation Notice',
        message: 'Mandatory evacuation order issued. Report to nearest relief center.',
        location: 'Chennai, Tamil Nadu',
        timestamp: new Date(Date.now() - 30 * 60000), // 30 minutes ago
        isRead: true,
        actionRequired: true,
        emergencyContact: '1070'
      },
      {
        id: '4',
        type: 'weather',
        severity: 'medium',
        title: 'Weather Update',
        message: 'Monsoon intensity expected to increase. Stay alert for further updates.',
        location: 'Delhi NCR',
        timestamp: new Date(Date.now() - 60 * 60000), // 1 hour ago
        isRead: true,
      }
    ];

    setAlerts(mockAlerts);
    setUnreadCount(mockAlerts.filter(alert => !alert.isRead).length);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500 text-white border-red-600';
      case 'high': return 'bg-orange-500 text-white border-orange-600';
      case 'medium': return 'bg-yellow-500 text-white border-yellow-600';
      case 'low': return 'bg-green-500 text-white border-green-600';
      default: return 'bg-gray-500 text-white border-gray-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'flood': return <AlertTriangle className="w-5 h-5" />;
      case 'warning': return <Bell className="w-5 h-5" />;
      case 'evacuation': return <Navigation2 className="w-5 h-5" />;
      case 'weather': return <Clock className="w-5 h-5" />;
      default: return <Bell className="w-5 h-5" />;
    }
  };

  const markAsRead = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-600 to-blue-700">
          <div className="flex items-center space-x-3">
            <Bell className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">Active Alerts</h2>
            {unreadCount > 0 && (
              <Badge className="bg-red-500 text-white px-2 py-1 text-xs">
                {unreadCount} new
              </Badge>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors duration-200"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Alerts List */}
        <div className="overflow-y-auto max-h-[calc(80vh-120px)]">
          {alerts.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No active alerts</p>
            </div>
          ) : (
            <div className="space-y-4 p-6">
              {alerts.map((alert) => (
                <Card
                  key={alert.id}
                  className={`p-4 transition-all duration-300 hover:shadow-lg cursor-pointer border-l-4 ${
                    !alert.isRead ? 'bg-blue-50 border-l-blue-500' : 'bg-white border-l-gray-300'
                  }`}
                  onClick={() => markAsRead(alert.id)}
                >
                  <div className="flex items-start space-x-4">
                    {/* Alert Icon */}
                    <div className={`p-2 rounded-full ${getSeverityColor(alert.severity)} flex-shrink-0`}>
                      {getTypeIcon(alert.type)}
                    </div>

                    {/* Alert Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`font-semibold ${!alert.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                          {alert.title}
                        </h3>
                        <Badge className={`text-xs ${getSeverityColor(alert.severity)}`}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                      </div>

                      <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                        {alert.message}
                      </p>

                      {/* Location and Time */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{alert.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{getTimeAgo(alert.timestamp)}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {alert.actionRequired && (
                        <div className="mt-3 flex space-x-2">
                          {alert.emergencyContact && (
                            <button className="flex items-center space-x-1 bg-red-600 text-white px-3 py-1 rounded text-xs font-medium hover:bg-red-700 transition-colors duration-200">
                              <Phone className="w-3 h-3" />
                              <span>Call {alert.emergencyContact}</span>
                            </button>
                          )}
                          <button className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1 rounded text-xs font-medium hover:bg-blue-700 transition-colors duration-200">
                            <Navigation2 className="w-3 h-3" />
                            <span>View Route</span>
                          </button>
                        </div>
                      )}

                      {/* Unread indicator */}
                      {!alert.isRead && (
                        <div className="absolute top-2 right-2 w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              Mark all as read
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPanel;
