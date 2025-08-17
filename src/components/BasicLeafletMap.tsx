import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    L: any;
  }
}

interface BasicLeafletMapProps {
  onError: (error: string) => void;
}

const BasicLeafletMap: React.FC<BasicLeafletMapProps> = ({ onError }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      try {
        if (!mapRef.current) return;

        // Load Leaflet CSS and JS
        if (!window.L) {
          console.log('Loading Leaflet library...');
          
          // Load CSS
          const cssLink = document.createElement('link');
          cssLink.rel = 'stylesheet';
          cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          cssLink.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
          cssLink.crossOrigin = '';
          document.head.appendChild(cssLink);

          // Load JS
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
          script.crossOrigin = '';
          
          await new Promise((resolve, reject) => {
            script.onload = () => {
              console.log('Leaflet loaded successfully');
              resolve(true);
            };
            script.onerror = () => {
              console.error('Failed to load Leaflet');
              reject(new Error('Failed to load Leaflet'));
            };
            document.head.appendChild(script);
          });

          // Wait for Leaflet to be available
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        if (!isMounted) return;

        console.log('Creating Leaflet map...');

        // Create the map
        const map = window.L.map(mapRef.current, {
          center: [20.5937, 78.9629], // India center
          zoom: 5,
          maxBounds: [[6.4, 68.1], [35.5, 97.4]], // India bounds
          maxBoundsViscosity: 1.0,
          minZoom: 4,
          maxZoom: 15
        });

        // Add OpenStreetMap tiles
        const osmLayer = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19
        });

        // Add Topographic tiles
        const topoLayer = window.L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
          attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
          maxZoom: 17
        });

        // Add default layer
        osmLayer.addTo(map);

        // Add layer control
        const baseLayers = {
          "OpenStreetMap": osmLayer,
          "Topographic": topoLayer
        };
        
        window.L.control.layers(baseLayers).addTo(map);

        // Add test markers for major cities
        const cities = [
          { name: 'Mumbai', pos: [19.0760, 72.8777], risk: 'Very High', color: 'red' },
          { name: 'Delhi', pos: [28.6139, 77.2090], risk: 'Moderate', color: 'orange' },
          { name: 'Chennai', pos: [13.0827, 80.2707], risk: 'High', color: 'orangered' },
          { name: 'Kolkata', pos: [22.5726, 88.3639], risk: 'Very High', color: 'red' },
          { name: 'Bangalore', pos: [12.9716, 77.5946], risk: 'Low', color: 'yellow' }
        ];

        cities.forEach(city => {
          const marker = window.L.marker(city.pos).addTo(map);
          marker.bindPopup(`
            <div style="min-width: 150px;">
              <h3 style="margin: 0; color: ${city.color}; font-weight: bold;">${city.name}</h3>
              <p style="margin: 5px 0;"><strong>🌊 Flood Risk:</strong> ${city.risk}</p>
              <p style="margin: 5px 0;"><strong>📍 Location:</strong> ${city.pos[0].toFixed(2)}, ${city.pos[1].toFixed(2)}</p>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">Click to see details</p>
            </div>
          `);
        });

        mapInstanceRef.current = map;

        if (isMounted) {
          setMapReady(true);
          setIsLoading(false);
          console.log('✅ Basic Leaflet map ready!');
        }

      } catch (error) {
        console.error('❌ Failed to initialize map:', error);
        if (isMounted) {
          setIsLoading(false);
          onError(`Failed to initialize map: ${error}`);
        }
      }
    };

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          console.warn('Error cleaning up map:', e);
        }
      }
    };
  }, [onError]);

  return (
    <div className="h-full w-full relative">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90 backdrop-blur-sm">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-gray-600">Loading Leaflet map...</p>
          </div>
        </div>
      )}
      
      {/* Map Status */}
      <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-3">
        <h3 className="font-bold text-sm mb-2">🗺️ Basic Leaflet Map</h3>
        <div className="text-xs space-y-1">
          <div>Status: {mapReady ? '✅ Ready' : '⏳ Loading...'}</div>
          <div>Library: Vanilla Leaflet 1.9.4</div>
          <div>Test Markers: 5 major cities</div>
        </div>
      </div>
      
      <div
        ref={mapRef}
        className="h-full w-full rounded-lg"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
};

export default BasicLeafletMap;
