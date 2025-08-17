import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MapViewOpenStreetSimple: React.FC = () => {
  const [mapLoaded, setMapLoaded] = useState(false);

  // Center of India
  const mapCenter: [number, number] = [20.5937, 78.9629];
  const mapZoom = 5;

  // India geographic bounds
  const indiaBounds: [[number, number], [number, number]] = [
    [6.5, 68],   // Southwest corner
    [37, 97.5]   // Northeast corner
  ];

  return (
    <div className="h-full w-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🗺️ Simple OpenStreetMap Test
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px] w-full relative">
            {!mapLoaded && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-muted-foreground">Loading map...</p>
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
              whenReady={() => {
                console.log('Map loaded successfully!');
                setMapLoaded(true);
              }}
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
              
              {/* Test markers */}
              <Marker position={[19.0760, 72.8777]}>
                <Popup>
                  <div>
                    <h3 className="font-bold">Mumbai</h3>
                    <p>High flood risk area</p>
                    <p>Population: 12M+</p>
                  </div>
                </Popup>
              </Marker>
              
              <Marker position={[28.6139, 77.2090]}>
                <Popup>
                  <div>
                    <h3 className="font-bold">Delhi</h3>
                    <p>Moderate flood risk</p>
                    <p>Population: 30M+</p>
                  </div>
                </Popup>
              </Marker>
              
              <Marker position={[22.5726, 88.3639]}>
                <Popup>
                  <div>
                    <h3 className="font-bold">Kolkata</h3>
                    <p>Very high flood risk</p>
                    <p>Population: 14M+</p>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MapViewOpenStreetSimple;
