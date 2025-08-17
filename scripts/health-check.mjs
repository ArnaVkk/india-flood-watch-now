#!/usr/bin/env node

/**
 * 🌊 FloodWatch India - Health Check Script
 * Verifies that all dependencies and services are working correctly
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function checkFile(filePath, description) {
  if (fs.existsSync(filePath)) {
    log(`✅ ${description}`, colors.green);
    return true;
  } else {
    log(`❌ ${description} - Missing: ${filePath}`, colors.red);
    return false;
  }
}

function checkCommand(command, description) {
  try {
    execSync(command, { stdio: 'pipe' });
    log(`✅ ${description}`, colors.green);
    return true;
  } catch (error) {
    log(`❌ ${description} - Error: ${error.message}`, colors.red);
    return false;
  }
}

function checkPort(port, description) {
  try {
    const result = execSync(`netstat -an | findstr :${port}`, { encoding: 'utf8' });
    if (result.includes('LISTENING')) {
      log(`✅ ${description} - Port ${port} is active`, colors.green);
      return true;
    } else {
      log(`❌ ${description} - Port ${port} not listening`, colors.red);
      return false;
    }
  } catch (error) {
    log(`❌ ${description} - Port ${port} check failed`, colors.red);
    return false;
  }
}

async function main() {
  log('\n🌊 FloodWatch India - System Health Check\n', colors.bold + colors.blue);

  let allChecks = true;

  // Environment checks
  log('📋 Environment Checks:', colors.bold);
  allChecks &= checkCommand('node --version', 'Node.js installed');
  allChecks &= checkCommand('npm --version', 'npm installed');
  
  // Project structure checks
  log('\n📁 Project Structure:', colors.bold);
  allChecks &= checkFile('package.json', 'Package.json exists');
  allChecks &= checkFile('vite.config.ts', 'Vite config exists');
  allChecks &= checkFile('tailwind.config.ts', 'Tailwind config exists');
  allChecks &= checkFile('src/App.tsx', 'Main App component exists');

  // Enhanced components checks
  log('\n🧩 Enhanced Components:', colors.bold);
  allChecks &= checkFile('src/components/MapViewNew.tsx', 'Enhanced MapView component');
  allChecks &= checkFile('src/components/EmergencyContacts.tsx', 'Emergency Contacts component');
  allChecks &= checkFile('src/components/FloodReporting.tsx', 'Flood Reporting component');
  allChecks &= checkFile('src/services/weatherApi.ts', 'Weather API service');
  allChecks &= checkFile('src/services/geolocation.ts', 'Geolocation service');

  // Dependencies check
  log('\n📦 Dependencies:', colors.bold);
  allChecks &= checkFile('node_modules', 'Node modules installed');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const depCount = Object.keys(packageJson.dependencies || {}).length;
    const devDepCount = Object.keys(packageJson.devDependencies || {}).length;
    log(`✅ Dependencies: ${depCount} runtime, ${devDepCount} development`, colors.green);
  } catch (error) {
    log(`❌ Could not read package.json dependencies`, colors.red);
    allChecks = false;
  }

  // Development server check
  log('\n🚀 Development Server:', colors.bold);
  allChecks &= checkPort(8080, 'Vite dev server');

  // Environment variables check
  log('\n🔧 Configuration:', colors.bold);
  if (fs.existsSync('.env')) {
    log(`✅ Environment file exists`, colors.green);
  } else if (fs.existsSync('.env.example')) {
    log(`⚠️  Environment example exists - copy to .env`, colors.yellow);
  } else {
    log(`❌ No environment configuration found`, colors.red);
    allChecks = false;
  }

  // Final status
  log('\n' + '='.repeat(50), colors.blue);
  if (allChecks) {
    log('🎉 ALL SYSTEMS GO! FloodWatch India is ready for development!', colors.bold + colors.green);
    log('🌐 Access your app at: http://localhost:8080/', colors.blue);
  } else {
    log('⚠️  Some issues detected. Please check the items marked with ❌', colors.yellow);
  }
  log('='.repeat(50) + '\n', colors.blue);
}

main().catch(console.error);
