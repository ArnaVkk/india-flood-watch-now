import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface LeafletMapContainerSimpleProps {
  onError: (error: string) => void;
}

const LeafletMapContainerSimple: React.FC<LeafletMapContainerSimpleProps> = ({ onError }) => {
  const [mapLoaded, setMapLoaded] = useState(false);

  // India bounds
  const indiaBounds: [[number, number], [number, number]] = [[6.4, 68.1], [35.5, 97.4]];
  const mapCenter: [number, number] = [20.5937, 78.9629];
  const mapZoom = 5;

  const handleMapReady = () => {
    console.log('Simple Leaflet map loaded successfully!');
    setMapLoaded(true);
  };

  try {
    return (
      <div className="h-full w-full relative">
        {!mapLoaded && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center space-y-2">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-muted-foreground">Loading Simple India map...</p>
            </div>
          </div>
        )}
        
        {/* Simple Test Info */}
        <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-3">
          <h3 className="font-bold text-sm mb-2">🔧 Simple Map Test</h3>
          <p className="text-xs text-gray-600">
            This is a simplified Leaflet map to test basic functionality.
          </p>
          <div className="text-xs mt-2">
            <div>Status: {mapLoaded ? '✅ Loaded' : '⏳ Loading...'}</div>
          </div>
        </div>
        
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
          </LayersControl>
          
          {/* Test marker for Mumbai */}
          <Marker position={[19.0760, 72.8777]}>
            <Popup>
              <div>
                <h3 className="font-bold text-red-600">Mumbai</h3>
                <p>🌊 Test Flood Risk Marker</p>
                <p>👥 Population: 12.4M</p>
                <p>📍 This is a test marker</p>
              </div>
            </Popup>
          </Marker>
          
          {/* Test marker for Delhi */}
          <Marker position={[28.6139, 77.2090]}>
            <Popup>
              <div>
                <h3 className="font-bold text-yellow-600">Delhi</h3>
                <p>🌊 Test Flood Risk Marker</p>
                <p>👥 Population: 30M+</p>
                <p>📍 This is a test marker</p>
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    );
  } catch (error) {
    console.error('Error rendering simple map:', error);
    onError(`Simple map rendering error: ${error}`);
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-bold text-red-600 mb-2">Map Error</h3>
          <p className="text-gray-600">Failed to load the map component.</p>
          <p className="text-sm text-gray-500 mt-2">Error: {String(error)}</p>
        </div>
      </div>
    );
  }
};

export default LeafletMapContainerSimple;
