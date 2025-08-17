import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cron from 'node-cron';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import winston from 'winston';

// Load environment variables
dotenv.config();

// Initialize logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'floodwatch-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:8081', 'http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests from this IP, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED'
  }
});

app.use(limiter);

// Parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined', {
  stream: { write: message => logger.info(message.trim()) }
}));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    const { data, error } = await supabase.from('states').select('id').limit(1);
    
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
      services: {
        database: error ? 'unhealthy' : 'healthy',
        api: 'healthy'
      }
    };

    if (error) {
      health.status = 'degraded';
      health.services.database = 'unhealthy';
      logger.error('Database health check failed:', error);
    }

    res.status(health.status === 'healthy' ? 200 : 503).json(health);
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Weather API endpoints
app.get('/api/weather/sync', async (req, res) => {
  try {
    logger.info('Manual weather sync triggered');
    const result = await syncWeatherData();
    res.json({
      success: true,
      message: 'Weather sync completed',
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Weather sync failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

app.get('/api/weather/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;
    const { limit = 24 } = req.query;

    const { data, error } = await supabase
      .from('weather_data')
      .select(`
        *,
        cities!inner(name, latitude, longitude)
      `)
      .eq('city_id', cityId)
      .order('recorded_at', { ascending: false })
      .limit(parseInt(limit));

    if (error) throw error;

    res.json({
      success: true,
      data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to fetch weather data:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Alerts API endpoints
app.get('/api/alerts', async (req, res) => {
  try {
    const { state, severity, active = 'true' } = req.query;
    
    let query = supabase
      .from('alerts')
      .select(`
        *,
        states!inner(name, code),
        cities!inner(name)
      `)
      .order('issued_at', { ascending: false });

    if (active === 'true') {
      query = query.eq('is_active', true);
    }

    if (state) {
      query = query.eq('states.code', state);
    }

    if (severity) {
      query = query.eq('severity', severity);
    }

    const { data, error } = await query.limit(50);

    if (error) throw error;

    res.json({
      success: true,
      data,
      count: data.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to fetch alerts:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/alerts/generate', async (req, res) => {
  try {
    logger.info('Manual alert generation triggered');
    const result = await generateFloodAlerts();
    res.json({
      success: true,
      message: 'Alert generation completed',
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Alert generation failed:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Reports API endpoints
app.post('/api/reports/flood', async (req, res) => {
  try {
    const {
      reporterName,
      reporterPhone,
      reporterEmail,
      locationDescription,
      latitude,
      longitude,
      cityId,
      waterLevel,
      severity,
      description,
      images
    } = req.body;

    const { data, error } = await supabase
      .from('flood_reports')
      .insert({
        reporter_name: reporterName,
        reporter_phone: reporterPhone,
        reporter_email: reporterEmail,
        location_description: locationDescription,
        latitude,
        longitude,
        city_id: cityId,
        water_level: waterLevel,
        severity,
        description,
        images_urls: images,
        verification_status: 'pending',
        is_emergency: severity === 'critical'
      })
      .select()
      .single();

    if (error) throw error;

    logger.info(`New flood report submitted: ${data.id}`);

    res.status(201).json({
      success: true,
      data,
      message: 'Flood report submitted successfully',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to submit flood report:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Analytics API endpoints
app.get('/api/analytics/summary', async (req, res) => {
  try {
    const { timeframe = '24h' } = req.query;
    
    let timeFilter;
    switch (timeframe) {
      case '1h':
        timeFilter = new Date(Date.now() - 60 * 60 * 1000);
        break;
      case '24h':
        timeFilter = new Date(Date.now() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        timeFilter = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        timeFilter = new Date(Date.now() - 24 * 60 * 60 * 1000);
    }

    const [alertsResult, reportsResult, weatherResult] = await Promise.all([
      supabase
        .from('alerts')
        .select('severity')
        .gte('issued_at', timeFilter.toISOString()),
      supabase
        .from('flood_reports')
        .select('severity, verification_status')
        .gte('created_at', timeFilter.toISOString()),
      supabase
        .from('weather_data')
        .select('temperature, precipitation')
        .gte('recorded_at', timeFilter.toISOString())
    ]);

    const summary = {
      alerts: {
        total: alertsResult.data?.length || 0,
        critical: alertsResult.data?.filter(a => a.severity === 'critical').length || 0,
        high: alertsResult.data?.filter(a => a.severity === 'high').length || 0,
        medium: alertsResult.data?.filter(a => a.severity === 'medium').length || 0,
        low: alertsResult.data?.filter(a => a.severity === 'low').length || 0
      },
      reports: {
        total: reportsResult.data?.length || 0,
        verified: reportsResult.data?.filter(r => r.verification_status === 'verified').length || 0,
        pending: reportsResult.data?.filter(r => r.verification_status === 'pending').length || 0
      },
      weather: {
        dataPoints: weatherResult.data?.length || 0,
        avgTemperature: weatherResult.data?.reduce((sum, w) => sum + w.temperature, 0) / (weatherResult.data?.length || 1) || 0,
        totalPrecipitation: weatherResult.data?.reduce((sum, w) => sum + (w.precipitation || 0), 0) || 0
      },
      timeframe,
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    logger.error('Failed to fetch analytics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Notification API endpoints
app.post('/api/notifications/send', async (req, res) => {
  try {
    const { notifications } = req.body;
    
    if (!notifications || !Array.isArray(notifications)) {
      return res.status(400).json({
        success: false,
        error: 'notifications array is required'
      });
    }

    logger.info(`Sending ${notifications.length} notifications`);
    const result = await sendNotifications(notifications);
    
    res.json({
      success: true,
      message: 'Notifications sent',
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to send notifications:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
    timestamp: new Date().toISOString()
  });
});

// Background processing functions
async function syncWeatherData() {
  logger.info('Starting weather data sync...');
  
  try {
    // Get major cities
    const { data: cities, error } = await supabase
      .from('cities')
      .select('id, name, latitude, longitude, state_id')
      .eq('is_major_city', true)
      .limit(20);

    if (error) throw error;

    const results = { processed: 0, successful: 0, failed: 0 };
    
    for (const city of cities) {
      results.processed++;
      
      try {
        const weatherResponse = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${city.latitude}&lon=${city.longitude}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric`
        );
        
        if (!weatherResponse.ok) {
          throw new Error(`Weather API error: ${weatherResponse.status}`);
        }
        
        const weatherData = await weatherResponse.json();
        
        await supabase
          .from('weather_data')
          .insert({
            city_id: city.id,
            state_id: city.state_id,
            temperature: weatherData.main.temp,
            humidity: weatherData.main.humidity,
            precipitation: weatherData.rain?.['1h'] || 0,
            wind_speed: weatherData.wind.speed,
            weather_condition: weatherData.weather[0].main,
            pressure: weatherData.main.pressure,
            recorded_at: new Date().toISOString()
          });
        
        results.successful++;
        logger.info(`Weather updated for ${city.name}`);
      } catch (error) {
        results.failed++;
        logger.error(`Failed to update weather for ${city.name}:`, error);
      }
    }
    
    return results;
  } catch (error) {
    logger.error('Weather sync failed:', error);
    throw error;
  }
}

async function generateFloodAlerts() {
  logger.info('Generating flood alerts...');
  // Implementation similar to the Edge Function
  return { alertsGenerated: 0, message: 'Alert generation not yet implemented' };
}

async function sendNotifications(notifications) {
  logger.info(`Processing ${notifications.length} notifications`);
  // Implementation similar to the Edge Function
  return { sent: 0, failed: 0, message: 'Notification sending not yet fully implemented' };
}

// Scheduled tasks (Cron Jobs)
if (process.env.ENABLE_CRON === 'true') {
  // Weather sync every hour
  cron.schedule('0 * * * *', async () => {
    try {
      logger.info('Scheduled weather sync starting...');
      await syncWeatherData();
      logger.info('Scheduled weather sync completed');
    } catch (error) {
      logger.error('Scheduled weather sync failed:', error);
    }
  });

  // Alert generation every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    try {
      logger.info('Scheduled alert generation starting...');
      await generateFloodAlerts();
      logger.info('Scheduled alert generation completed');
    } catch (error) {
      logger.error('Scheduled alert generation failed:', error);
    }
  });

  logger.info('Cron jobs scheduled and active');
}

// Start server
app.listen(PORT, () => {
  logger.info(`FloodWatch API server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Cron jobs: ${process.env.ENABLE_CRON === 'true' ? 'enabled' : 'disabled'}`);
});

export default app;
