import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

declare global {
  interface Window {
    L: any;
  }
}

const MapViewBasic: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = async () => {
      try {
        // Load Leaflet dynamically
        if (!window.L) {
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
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }

        // Wait a bit for everything to load
        await new Promise(resolve => setTimeout(resolve, 500));

        if (!window.L) {
          throw new Error('Leaflet failed to load');
        }

        // Create map
        const map = window.L.map(mapRef.current).setView([20.5937, 78.9629], 5);
        mapInstanceRef.current = map;

        // Add OpenStreetMap tiles
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19
        }).addTo(map);

        // Set bounds for India
        const indiaBounds = [[6.5, 68], [37, 97.5]];
        map.setMaxBounds(indiaBounds);
        map.options.minZoom = 4;
        map.options.maxZoom = 15;

        // Add some markers
        window.L.marker([19.0760, 72.8777]).addTo(map)
          .bindPopup('<b>Mumbai</b><br>High Flood Risk Area');
        
        window.L.marker([28.6139, 77.2090]).addTo(map)
          .bindPopup('<b>Delhi</b><br>Moderate Flood Risk');
        
        window.L.marker([22.5726, 88.3639]).addTo(map)
          .bindPopup('<b>Kolkata</b><br>Very High Flood Risk');

        setIsLoading(false);
        console.log('Basic Leaflet map loaded successfully!');

      } catch (err) {
        console.error('Error loading map:', err);
        setError(`Failed to load map: ${err}`);
        setIsLoading(false);
      }
    };

    initMap();

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  if (error) {
    return (
      <div className="h-full w-full">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>🗺️ Map Error</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <p className="text-red-500">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-primary text-white rounded"
              >
                Retry
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>🗺️ Basic India Map (Direct Leaflet)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px] w-full relative">
            {isLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-muted-foreground">Loading basic map...</p>
                </div>
              </div>
            )}
            <div ref={mapRef} className="h-full w-full rounded-lg" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MapViewBasic;
