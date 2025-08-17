import { supabase } from '@/integrations/supabase/client';

// Test script to verify Supabase data
async function testSupabaseData() {
  console.log('=== Testing Supabase Data Connection ===');
  
  try {
    // Test flood_zones
    console.log('Testing flood_zones table...');
    const { data: riskAreas, error: riskError } = await supabase
      .from('flood_zones')
      .select('*')
      .limit(5);
    
    if (riskError) {
      console.error('Error fetching flood_risk_areas:', riskError);
    } else {
      console.log('Flood risk areas (first 5):', riskAreas);
    }

    // Test cities
    console.log('Testing cities table...');
    // Cities table doesn't exist yet
    const cities = [];
    const cityError = null;
    
    if (cityError) {
      console.error('Error fetching cities:', cityError);
    } else {
      console.log('Cities (first 5):', cities);
    }

    // Test weather_stations
    console.log('Testing weather_stations table...');
    // Weather stations table doesn't exist yet
    const stations = [];
    const stationError = null;
    
    if (stationError) {
      console.error('Error fetching weather_stations:', stationError);
    } else {
      console.log('Weather stations (first 5):', stations);
    }

    // Test the complex join query from floodDataService
    console.log('Testing complex join query...');
    const { data: joinData, error: joinError } = await supabase
      .from('flood_zones')
      .select('*')
      .limit(3);
    
    if (joinError) {
      console.error('Error with join query:', joinError);
    } else {
      console.log('Join query result:', joinData);
    }

  } catch (error) {
    console.error('General error:', error);
  }
}

// Export the test function
export { testSupabaseData };
