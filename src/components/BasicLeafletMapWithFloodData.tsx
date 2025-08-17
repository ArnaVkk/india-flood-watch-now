import React, { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

declare global {
  interface Window {
    L: any;
  }
}

interface FloodRiskLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  risk_level: number;
  area_type: string;
  population_affected: number;
  city_name?: string;
  state_name?: string;
  date?: string;
  status?: string;
}

interface BasicLeafletMapWithFloodDataProps {
  onError: (error: string) => void;
}

const BasicLeafletMapWithFloodData: React.FC<BasicLeafletMapWithFloodDataProps> = ({ onError }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [floodData, setFloodData] = useState<FloodRiskLocation[]>([]);
  const [dataStats, setDataStats] = useState({ areas: 0, cities: 0, stations: 0 });

  // Helper function to convert text risk level to number
  const getRiskLevelFromText = (riskText: string): number => {
    switch (riskText?.toLowerCase()) {
      case 'critical': return 5;
      case 'high': return 4;
      case 'moderate': return 3;
      case 'low': return 2;
      default: return 1;
    }
  };

  // Helper function to get risk level color
  const getRiskLevelColor = (riskLevel: number): string => {
    if (riskLevel >= 4.5) return '#dc2626'; // Red - Critical Risk
    if (riskLevel >= 3.5) return '#ea580c'; // Orange - High Risk  
    if (riskLevel >= 2.5) return '#facc15'; // Yellow - Medium Risk
    if (riskLevel >= 1.5) return '#65a30d'; // Light Green - Low Risk
    return '#16a34a'; // Green - Very Low Risk
  };

  // Helper function to get status icon
  const getStatusIcon = (status: string): string => {
    switch (status?.toLowerCase()) {
      case 'danger': return '🚨';
      case 'critical': return '⚠️';
      case 'affected': return '💧';
      case 'historical': return '📊';
      default: return '📍';
    }
  };

  // Load flood data from Supabase
  const loadFloodData = async () => {
    try {
      setDataLoading(true);
      console.log('🔍 Loading flood data from Supabase...');

      console.log('✅ Loading flood zones from database...');

      // Load flood zones data directly using the hardcoded URL
      const SUPABASE_URL = "https://ixdtxialhejcokoqlgiw.supabase.co";
      const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml4ZHR4aWFsaGVqY29rb3FsZ2l3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyMjQ4ODMsImV4cCI6MjA2NTgwMDg4M30.S1PK5vqidiUUnWpVvZRsxwUviQCIKfVPNDkUrQNM9v0";
      
      const response = await fetch(`${SUPABASE_URL}/rest/v1/flood_zones?select=*&order=Date.desc`, {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      const floodZones = await response.json();

      if (!response.ok) {
        console.error('❌ Error loading flood data:', response.statusText);
        return;
      }

      if (floodZones && floodZones.length > 0) {
        const processedData = floodZones.map((zone: any) => ({
          id: zone.Date + zone.District, // Create unique ID
          name: zone.District,
          latitude: zone.Latitude,
          longitude: zone.Longitude,
          risk_level: getRiskLevelFromText(zone['Risk Level']),
          area_type: zone.Status || 'affected',
          population_affected: 0, // Not available in current schema
          city_name: zone.District,
          state_name: zone.State,
          date: zone.Date,
          status: zone.Status
        }));

        setFloodData(processedData);
        setDataStats({ areas: processedData.length, cities: 0, stations: 0 });
        console.log('🎯 Loaded', processedData.length, 'flood zones');
      }

    } catch (error) {
      console.error('💥 Error loading flood data:', error);
    } finally {
      setDataLoading(false);
    }
  };

  // Add flood markers to map
  const addFloodMarkersToMap = (map: any) => {
    if (!floodData.length) return;

    console.log('📍 Adding flood markers to map...');
    
    floodData.forEach(area => {
      const color = getRiskLevelColor(area.risk_level);
      const icon = getStatusIcon(area.status || 'affected');
      
      // Create custom marker icon
      const customIcon = window.L.divIcon({
        className: 'custom-flood-marker',
        html: `
          <div style="
            background-color: ${color};
            width: 26px;
            height: 26px;
            border-radius: 50%;
            border: 3px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            box-shadow: 0 3px 6px rgba(0,0,0,0.4);
            cursor: pointer;
          ">
            <span style="filter: drop-shadow(0 1px 1px rgba(0,0,0,0.7));">${icon}</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = window.L.marker([area.latitude, area.longitude], {
        icon: customIcon
      }).addTo(map);

      // Add popup with detailed info
      marker.bindPopup(`
        <div style="min-width: 220px; font-family: system-ui;">
          <h3 style="margin: 0 0 8px 0; color: ${color}; font-weight: bold;">${area.name}</h3>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            📍 ${area.state_name}
          </p>
          <div style="margin: 8px 0; font-size: 12px;">
            <div style="display: flex; justify-content: space-between; margin: 4px 0;">
              <span>Risk Level:</span>
              <span style="font-weight: bold; color: ${color};">${area.risk_level === 5 ? 'Critical' : area.risk_level === 4 ? 'High' : area.risk_level === 3 ? 'Moderate' : area.risk_level === 2 ? 'Low' : 'Minimal'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 4px 0;">
              <span>Status:</span>
              <span style="text-transform: capitalize; color: ${color};">${area.status || 'affected'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin: 4px 0;">
              <span>Date:</span>
              <span>${area.date || 'N/A'}</span>
            </div>
          </div>
        </div>
      `);
    });

    console.log('✅ Added', floodData.length, 'flood risk markers');
  };

  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      try {
        if (!mapRef.current) return;

        // Load Leaflet CSS and JS
        if (!window.L) {
          console.log('Loading Leaflet library...');
          
          const cssLink = document.createElement('link');
          cssLink.rel = 'stylesheet';
          cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          cssLink.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
          cssLink.crossOrigin = '';
          document.head.appendChild(cssLink);

          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
          script.crossOrigin = '';
          
          await new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });

          await new Promise(resolve => setTimeout(resolve, 500));
        }

        if (!isMounted) return;

        console.log('Creating Leaflet map with flood data...');

        const map = window.L.map(mapRef.current, {
          center: [20.5937, 78.9629],
          zoom: 5,
          maxBounds: [[6.4, 68.1], [35.5, 97.4]],
          maxBoundsViscosity: 1.0,
          minZoom: 4,
          maxZoom: 15
        });

        // Add tile layers
        const osmLayer = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19
        });

        const topoLayer = window.L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
          attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
          maxZoom: 17
        });

        osmLayer.addTo(map);

        const baseLayers = {
          "OpenStreetMap": osmLayer,
          "Topographic": topoLayer
        };
        
        window.L.control.layers(baseLayers).addTo(map);

        mapInstanceRef.current = map;

        if (isMounted) {
          setMapReady(true);
          setIsLoading(false);
          console.log('✅ Map ready! Loading flood data...');
          
          // Load flood data
          await loadFloodData();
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

  // Add markers when flood data is loaded
  useEffect(() => {
    if (mapInstanceRef.current && floodData.length > 0 && !dataLoading) {
      addFloodMarkersToMap(mapInstanceRef.current);
    }
  }, [floodData, dataLoading]);

  return (
    <div className="h-full w-full relative">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90 backdrop-blur-sm">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-gray-600">Loading FloodWatch India map...</p>
          </div>
        </div>
      )}
      
      {/* Map Status & Controls */}
      <div className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-3 max-w-xs">
        <h3 className="font-bold text-sm mb-2">🌊 FloodWatch India</h3>
        <div className="text-xs space-y-1">
          <div>Status: {mapReady ? '✅ Ready' : '⏳ Loading...'}</div>
          <div>Data: {dataLoading ? '⏳ Loading...' : `✅ ${dataStats.areas} areas`}</div>
          {dataStats.areas === 0 && !dataLoading && (
            <div className="text-yellow-600 text-xs mt-2 p-2 bg-yellow-50 rounded">
              ⚠️ No flood data found. Database may need setup.
            </div>
          )}
        </div>
      </div>

      {/* Data Statistics */}
      {dataStats.areas > 0 && (
        <div className="absolute bottom-4 right-4 z-[1000] bg-white rounded-lg shadow-lg p-2">
          <div className="text-xs text-gray-600 space-y-1">
            <div>🌊 Risk Areas: {dataStats.areas}</div>
            <div>🔴 High Risk: {floodData.filter(a => a.risk_level >= 4).length}</div>
            <div>🟡 Medium Risk: {floodData.filter(a => a.risk_level >= 2.5 && a.risk_level < 4).length}</div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute top-4 right-4 z-[1000] bg-white rounded-lg shadow-lg p-3">
        <h4 className="font-bold text-xs mb-2">Risk Levels</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-600"></div>
            <span>Very High (4.5+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-600"></div>
            <span>High (3.5+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Medium (2.5+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-600"></div>
            <span>Low (1.5+)</span>
          </div>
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

export default BasicLeafletMapWithFloodData;
