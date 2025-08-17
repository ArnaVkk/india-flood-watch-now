#!/usr/bin/env node

/**
 * Production Health Check Script
 * Monitors API health and system performance
 */

import axios from 'axios';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001';
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

class HealthChecker {
  constructor() {
    this.results = {
      timestamp: new Date().toISOString(),
      overall: 'unknown',
      services: {},
      metrics: {},
      alerts: []
    };
  }

  async checkAPI() {
    try {
      console.log('🔍 Checking API health...');
      const response = await axios.get(`${API_BASE_URL}/health`, {
        timeout: 10000
      });
      
      this.results.services.api = {
        status: response.status === 200 ? 'healthy' : 'unhealthy',
        responseTime: response.headers['x-response-time'] || 'unknown',
        version: response.data.version
      };
      
      console.log('✅ API is healthy');
    } catch (error) {
      this.results.services.api = {
        status: 'unhealthy',
        error: error.message
      };
      this.results.alerts.push(`API health check failed: ${error.message}`);
      console.log('❌ API health check failed');
    }
  }

  async checkDatabase() {
    try {
      console.log('🔍 Checking database connectivity...');
      const start = Date.now();
      
      const { data, error } = await supabase
        .from('states')
        .select('count')
        .limit(1);
      
      const responseTime = Date.now() - start;
      
      if (error) {
        throw new Error(error.message);
      }
      
      this.results.services.database = {
        status: 'healthy',
        responseTime: `${responseTime}ms`
      };
      
      console.log('✅ Database is healthy');
    } catch (error) {
      this.results.services.database = {
        status: 'unhealthy',
        error: error.message
      };
      this.results.alerts.push(`Database check failed: ${error.message}`);
      console.log('❌ Database check failed');
    }
  }

  async checkWeatherAPI() {
    try {
      console.log('🔍 Checking weather API...');
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=28.6139&lon=77.2090&appid=${process.env.OPENWEATHER_API_KEY}`,
        { timeout: 5000 }
      );
      
      this.results.services.weatherAPI = {
        status: response.status === 200 ? 'healthy' : 'unhealthy',
        responseTime: response.headers['x-response-time'] || 'unknown'
      };
      
      console.log('✅ Weather API is healthy');
    } catch (error) {
      this.results.services.weatherAPI = {
        status: 'unhealthy',
        error: error.message
      };
      this.results.alerts.push(`Weather API check failed: ${error.message}`);
      console.log('❌ Weather API check failed');
    }
  }

  async checkSystemMetrics() {
    try {
      console.log('📊 Collecting system metrics...');
      
      // Check recent data freshness
      const { data: recentWeather } = await supabase
        .from('weather_data')
        .select('recorded_at')
        .order('recorded_at', { ascending: false })
        .limit(1);
      
      const { data: recentAlerts } = await supabase
        .from('alerts')
        .select('issued_at')
        .eq('is_active', true)
        .order('issued_at', { ascending: false })
        .limit(1);
      
      const lastWeatherUpdate = recentWeather?.[0]?.recorded_at;
      const lastAlert = recentAlerts?.[0]?.issued_at;
      
      this.results.metrics = {
        lastWeatherUpdate,
        lastAlert,
        dataFreshness: lastWeatherUpdate ? 
          `${Math.round((Date.now() - new Date(lastWeatherUpdate).getTime()) / (1000 * 60))} minutes ago` : 
          'No recent data',
        alertsActive: recentAlerts?.length || 0
      };
      
      // Check if data is stale (older than 2 hours)
      if (lastWeatherUpdate) {
        const ageMinutes = (Date.now() - new Date(lastWeatherUpdate).getTime()) / (1000 * 60);
        if (ageMinutes > 120) {
          this.results.alerts.push(`Weather data is stale (${Math.round(ageMinutes)} minutes old)`);
        }
      }
      
      console.log('✅ System metrics collected');
    } catch (error) {
      this.results.alerts.push(`Metrics collection failed: ${error.message}`);
      console.log('❌ Metrics collection failed');
    }
  }

  determineOverallHealth() {
    const services = Object.values(this.results.services);
    const healthyCount = services.filter(s => s.status === 'healthy').length;
    const totalCount = services.length;
    
    if (healthyCount === totalCount) {
      this.results.overall = 'healthy';
    } else if (healthyCount > totalCount / 2) {
      this.results.overall = 'degraded';
    } else {
      this.results.overall = 'unhealthy';
    }
  }

  async generateReport() {
    console.log('\n📋 Health Check Report');
    console.log('='.repeat(50));
    console.log(`Overall Status: ${this.results.overall.toUpperCase()}`);
    console.log(`Timestamp: ${this.results.timestamp}`);
    
    console.log('\n🔧 Services:');
    Object.entries(this.results.services).forEach(([name, service]) => {
      const status = service.status === 'healthy' ? '✅' : '❌';
      console.log(`  ${status} ${name}: ${service.status}`);
      if (service.responseTime) {
        console.log(`     Response Time: ${service.responseTime}`);
      }
      if (service.error) {
        console.log(`     Error: ${service.error}`);
      }
    });
    
    console.log('\n📊 Metrics:');
    Object.entries(this.results.metrics).forEach(([key, value]) => {
      console.log(`  ${key}: ${value}`);
    });
    
    if (this.results.alerts.length > 0) {
      console.log('\n⚠️  Alerts:');
      this.results.alerts.forEach(alert => {
        console.log(`  - ${alert}`);
      });
    }
    
    // Save report to file
    const reportFile = `health-report-${Date.now()}.json`;
    fs.writeFileSync(reportFile, JSON.stringify(this.results, null, 2));
    console.log(`\n💾 Report saved to: ${reportFile}`);
    
    return this.results.overall;
  }

  async run() {
    console.log('🚀 Starting FloodWatch Health Check...\n');
    
    await Promise.all([
      this.checkAPI(),
      this.checkDatabase(),
      this.checkWeatherAPI(),
      this.checkSystemMetrics()
    ]);
    
    this.determineOverallHealth();
    const overallHealth = await this.generateReport();
    
    console.log('\n✨ Health check completed\n');
    
    // Exit with appropriate code
    process.exit(overallHealth === 'healthy' ? 0 : 1);
  }
}

// Run health check if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const checker = new HealthChecker();
  checker.run().catch(error => {
    console.error('Health check failed:', error);
    process.exit(1);
  });
}

export default HealthChecker;
