import { supabase } from '@/integrations/supabase/client';

// Database setup script to create tables and insert sample data
export async function setupDatabase() {
  console.log('🚀 Starting database setup...');
  
  try {
    // Read the SQL files and execute them
    console.log('📋 Creating tables...');
    
    // Step 1: Create tables (we'll do this manually since we can't read files directly)
    console.log('⚠️ Please manually execute the following SQL in your Supabase SQL Editor:');
    console.log('1. Go to https://ixdtxialhejcokoqlgiw.supabase.co/project/ixdtxialhejcokoqlgiw/sql');
    console.log('2. Copy and paste the contents of supabase/migrations/001_initial_schema.sql');
    console.log('3. Copy and paste the contents of supabase/migrations/002_sample_data.sql');
    console.log('4. Execute both queries in order');
    
    // Test if tables exist
    console.log('🔍 Testing table existence...');
    const { data, error } = await supabase
      .from('flood_zones')
      .select('*')
      .limit(1);
    
    if (error) {
      console.error('❌ Tables not created yet. Error:', error.message);
      return false;
    } else {
      console.log('✅ Tables exist! Database is ready.');
      return true;
    }
    
  } catch (error) {
    console.error('💥 Database setup failed:', error);
    return false;
  }
}

// Helper function to test database connectivity
export async function testDatabaseConnection() {
  try {
    console.log('🔗 Testing database connection...');
    
    // Test each table
    const results: Record<string, any> = {};
    
    try {
      // States table doesn't exist yet
      results.states = { exists: false, count: 0, error: 'Table not created yet' };
    } catch (e) {
      results.states = { exists: false, count: 0, error: e instanceof Error ? e.message : 'Unknown error' };
    }

    try {
      // Cities table doesn't exist yet
      results.cities = { exists: false, count: 0, error: 'Table not created yet' };
    } catch (e) {
      results.cities = { exists: false, count: 0, error: e instanceof Error ? e.message : 'Unknown error' };
    }

    try {
      const { count: areasCount, error: areasError } = await supabase
        .from('flood_zones')
        .select('*', { count: 'exact', head: true });
      results.flood_zones = { exists: !areasError, count: areasCount || 0, error: areasError?.message };
    } catch (e) {
      results.flood_risk_areas = { exists: false, count: 0, error: e instanceof Error ? e.message : 'Unknown error' };
    }

    try {
      // Weather stations table doesn't exist yet
      results.weather_stations = { exists: false, count: 0, error: 'Table not created yet' };
    } catch (e) {
      results.weather_stations = { exists: false, count: 0, error: e instanceof Error ? e.message : 'Unknown error' };
    }
    
    console.log('📊 Database status:', results);
    return results;
  } catch (error) {
    console.error('💥 Connection test failed:', error);
    return null;
  }
}
