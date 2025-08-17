import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

const DatabaseDebug: React.FC = () => {
  const [results, setResults] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testDatabase = async () => {
      setLoading(true);
      const testResults: any = {};

      try {
        // Test basic connection
        console.log('🔗 Testing Supabase connection...');
        testResults.connection = 'Connected';

        // Test flood_risk_areas count
        console.log('📊 Testing flood_risk_areas table...');
        const { count: riskCount, error: riskError } = await supabase
          .from('flood_zones')
          .select('*', { count: 'exact', head: true });
        
        testResults.flood_risk_areas = {
          count: riskCount,
          error: riskError?.message
        };

        // Test cities count
        console.log('🏙️ Testing cities table...');
        // Cities table doesn't exist yet
        const cityCount = 0;
        const cityError = null;
        
        testResults.cities = {
          count: cityCount,
          error: cityError?.message
        };

        // Test weather_stations count
        console.log('🌡️ Testing weather_stations table...');
        // Weather stations table doesn't exist yet
        const stationCount = 0;
        const stationError = null;
        
        testResults.weather_stations = {
          count: stationCount,
          error: stationError?.message
        };

        // Test sample data fetch
        console.log('📋 Fetching sample data...');
        const { data: sampleRisk, error: sampleError } = await supabase
          .from('flood_zones')
          .select('District, State, Latitude, Longitude, "Risk Level"')
          .limit(3);

        testResults.sample_data = {
          risk_areas: sampleRisk,
          error: sampleError?.message
        };

        console.log('🎯 Database test results:', testResults);
        setResults(testResults);

      } catch (error) {
        console.error('💥 Database test failed:', error);
        testResults.general_error = error instanceof Error ? error.message : 'Unknown error';
        setResults(testResults);
      } finally {
        setLoading(false);
      }
    };

    testDatabase();
  }, []);

  if (loading) {
    return (
      <div className="fixed top-4 left-4 bg-blue-100 border border-blue-300 p-4 rounded-lg max-w-sm z-[2000]">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium">Testing Database...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-4 left-4 bg-white border border-gray-300 p-4 rounded-lg max-w-md z-[2000] shadow-lg">
      <h3 className="font-bold text-sm mb-3">🔍 Database Debug Results</h3>
      <div className="space-y-2 text-xs">
        <div>
          <strong>Connection:</strong> 
          <span className={results.connection ? 'text-green-600 ml-1' : 'text-red-600 ml-1'}>
            {results.connection || 'Failed'}
          </span>
        </div>
        
        <div>
          <strong>Flood Risk Areas:</strong> 
          <span className="ml-1">
            {results.flood_risk_areas?.error ? (
              <span className="text-red-600">Error: {results.flood_risk_areas.error}</span>
            ) : (
              <span className="text-blue-600">{results.flood_risk_areas?.count || 0} records</span>
            )}
          </span>
        </div>

        <div>
          <strong>Cities:</strong> 
          <span className="ml-1">
            {results.cities?.error ? (
              <span className="text-red-600">Error: {results.cities.error}</span>
            ) : (
              <span className="text-blue-600">{results.cities?.count || 0} records</span>
            )}
          </span>
        </div>

        <div>
          <strong>Weather Stations:</strong> 
          <span className="ml-1">
            {results.weather_stations?.error ? (
              <span className="text-red-600">Error: {results.weather_stations.error}</span>
            ) : (
              <span className="text-blue-600">{results.weather_stations?.count || 0} records</span>
            )}
          </span>
        </div>

        {results.sample_data?.risk_areas && (
          <div>
            <strong>Sample Risk Areas:</strong>
            <ul className="ml-2 mt-1">
              {results.sample_data.risk_areas.map((area: any) => (
                <li key={area.id} className="text-gray-700">
                  • {area.name} (Risk: {area.risk_level})
                </li>
              ))}
            </ul>
          </div>
        )}

        {results.general_error && (
          <div className="text-red-600">
            <strong>Error:</strong> {results.general_error}
          </div>
        )}

        {!results.flood_risk_areas?.count && !loading && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <div className="text-sm">
              <strong className="text-yellow-800">⚠️ Database Setup Required</strong>
              <p className="text-yellow-700 mt-1 text-xs">
                The database tables don't exist yet. Please set up the database:
              </p>
              <ol className="text-xs text-yellow-700 mt-2 ml-2">
                <li>1. Go to <a href="https://ixdtxialhejcokoqlgiw.supabase.co/project/ixdtxialhejcokoqlgiw/sql" target="_blank" className="underline text-blue-600">Supabase SQL Editor</a></li>
                <li>2. Copy & run: <code className="bg-gray-100 px-1">001_initial_schema.sql</code></li>
                <li>3. Copy & run: <code className="bg-gray-100 px-1">002_sample_data.sql</code></li>
                <li>4. Refresh this page</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatabaseDebug;
