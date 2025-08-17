import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const LazyMapContainer = lazy(() => import('./LeafletMapContainer'));

const MapViewTest: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    // Ensure we're on the client side
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="h-full w-full">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>🗺️ Loading Map...</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[600px] w-full flex items-center justify-center">
              <div className="flex flex-col items-center space-y-2">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-sm text-muted-foreground">Initializing map...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (mapError) {
    return (
      <div className="h-full w-full">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>🗺️ Map Error</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="text-center space-y-4">
              <p className="text-red-500">{mapError}</p>
              <button 
                onClick={() => {
                  setMapError(null);
                  window.location.reload();
                }}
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
          <CardTitle>🗺️ India Flood Risk Map</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[600px] w-full">
            <Suspense fallback={
              <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-muted-foreground">Loading map components...</p>
                </div>
              </div>
            }>
              <LazyMapContainer onError={setMapError} />
            </Suspense>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MapViewTest;
