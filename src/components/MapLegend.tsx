import React from 'react';
import { floodDataService } from '@/services/floodDataService';

interface MapLegendProps {
  isVisible: boolean;
  onToggle: () => void;
}

const MapLegend: React.FC<MapLegendProps> = ({ isVisible, onToggle }) => {
  const riskLevels = [
    { level: 5, label: 'Very High Risk' },
    { level: 4, label: 'High Risk' },
    { level: 3, label: 'Medium Risk' },
    { level: 2, label: 'Low Risk' },
    { level: 1, label: 'Very Low Risk' }
  ];

  const areaTypes = [
    { type: 'urban', label: 'Urban Areas', icon: '🏙️' },
    { type: 'rural', label: 'Rural Areas', icon: '🌾' },
    { type: 'coastal', label: 'Coastal Areas', icon: '🌊' },
    { type: 'riverine', label: 'Riverine Areas', icon: '🏞️' },
    { type: 'industrial', label: 'Industrial Areas', icon: '🏭' }
  ];

  const markerTypes = [
    { type: 'city', label: 'Major Cities', icon: '🏙️', color: '#3b82f6' },
    { type: 'weather', label: 'Weather Stations', icon: '🌡️', color: '#10b981' }
  ];

  return (
    <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg">
      <button
        onClick={onToggle}
        className="w-full px-3 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-t-lg hover:bg-primary/90 transition-colors"
      >
        Map Legend {isVisible ? '▼' : '▶'}
      </button>
      
      {isVisible && (
        <div className="p-4 max-w-xs">
          {/* Flood Risk Levels */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-800">Flood Risk Levels</h3>
            <div className="space-y-1">
              {riskLevels.map((risk) => (
                <div key={risk.level} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: floodDataService.getRiskLevelColor(risk.level) }}
                  />
                  <span className="text-xs text-gray-700">{risk.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Area Types */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-800">Area Types</h3>
            <div className="space-y-1">
              {areaTypes.map((area) => (
                <div key={area.type} className="flex items-center gap-2">
                  <span className="text-sm">{area.icon}</span>
                  <span className="text-xs text-gray-700">{area.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Other Markers */}
          <div>
            <h3 className="text-sm font-semibold mb-2 text-gray-800">Other Markers</h3>
            <div className="space-y-1">
              {markerTypes.map((marker) => (
                <div key={marker.type} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-white shadow-sm flex items-center justify-center text-xs"
                    style={{ backgroundColor: marker.color }}
                  >
                    <span style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))', fontSize: '8px' }}>
                      {marker.icon}
                    </span>
                  </div>
                  <span className="text-xs text-gray-700">{marker.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Data Source Info */}
          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Data sourced from Indian meteorological and flood monitoring databases
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapLegend;
