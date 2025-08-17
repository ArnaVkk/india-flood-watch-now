#!/usr/bin/env node

/**
 * FloodWatch India - Database Setup Script
 * Run this script to set up your Supabase database with comprehensive flood monitoring data
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Your Supabase configuration
const SUPABASE_URL = "https://ixdtxialhejcokoqlgiw.supabase.co";
const SUPABASE_SERVICE_KEY = "YOUR_SERVICE_ROLE_KEY_HERE"; // You need to get this from Supabase dashboard

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function runMigration(filename) {
  try {
    console.log(`\n🔄 Running migration: ${filename}`);
    
    const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', filename);
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    const { error } = await supabase.rpc('exec_sql', { sql });
    
    if (error) {
      console.error(`❌ Error in ${filename}:`, error.message);
      return false;
    }
    
    console.log(`✅ Successfully completed: ${filename}`);
    return true;
  } catch (err) {
    console.error(`❌ Failed to run ${filename}:`, err.message);
    return false;
  }
}

async function setupDatabase() {
  console.log('🚀 Starting FloodWatch India Database Setup...\n');
  
  const migrations = [
    '001_initial_schema.sql',
    '002_sample_data.sql', 
    '003_alerts_emergency_data.sql',
    '004_historical_views.sql'
  ];
  
  let successCount = 0;
  
  for (const migration of migrations) {
    const success = await runMigration(migration);
    if (success) {
      successCount++;
    } else {
      console.log('\n❌ Migration failed. Stopping execution.');
      break;
    }
  }
  
  console.log(`\n📊 Setup Complete: ${successCount}/${migrations.length} migrations successful`);
  
  if (successCount === migrations.length) {
    console.log('\n🎉 FloodWatch India database is ready!');
    console.log('\n📋 Database contains:');
    console.log('  • 15 Indian states with major cities');
    console.log('  • 25+ major cities with geographical data');
    console.log('  • 7 major rivers with flood risk levels');
    console.log('  • 15+ flood risk areas with real coordinates');
    console.log('  • 15 weather stations with recent data');
    console.log('  • 5 active flood alerts');
    console.log('  • 25+ emergency contacts across cities');
    console.log('  • 5 user-submitted flood reports');
    console.log('  • 10 major historical flood events');
    console.log('  • 7 evacuation centers');
    console.log('  • 50+ weather data records');
    console.log('\n🔍 Available views:');
    console.log('  • current_flood_risk_summary');
    console.log('  • recent_weather_summary');
    console.log('  • emergency_contacts_by_city');
  } else {
    console.log('\n⚠️  Some migrations failed. Please check the errors above.');
  }
}

// Alternative: Manual SQL execution instructions
function printManualInstructions() {
  console.log('\n📝 MANUAL SETUP INSTRUCTIONS:');
  console.log('Since the automated script requires service role key, you can also:');
  console.log('\n1. Go to your Supabase project dashboard');
  console.log('2. Navigate to SQL Editor');
  console.log('3. Copy and paste the content of each migration file in order:');
  console.log('   → supabase/migrations/001_initial_schema.sql');
  console.log('   → supabase/migrations/002_sample_data.sql');
  console.log('   → supabase/migrations/003_alerts_emergency_data.sql');
  console.log('   → supabase/migrations/004_historical_views.sql');
  console.log('4. Execute each script in the SQL Editor');
  console.log('\n💡 This will give you the same comprehensive database!');
}

// Run setup or show manual instructions
if (SUPABASE_SERVICE_KEY === 'YOUR_SERVICE_ROLE_KEY_HERE') {
  console.log('⚙️  Service key not configured.');
  printManualInstructions();
} else {
  setupDatabase().catch(console.error);
}
