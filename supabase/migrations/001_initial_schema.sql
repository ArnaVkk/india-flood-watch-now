-- FloodWatch India - Comprehensive Database Schema
-- Created: 2025-07-16
-- Version: 1.0.0

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- States table
CREATE TABLE IF NOT EXISTS states (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) NOT NULL UNIQUE,
    capital VARCHAR(100),
    population BIGINT,
    area_sq_km DECIMAL(10,2),
    coordinates POINT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cities table
CREATE TABLE IF NOT EXISTS cities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    state_id UUID REFERENCES states(id),
    population BIGINT,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    elevation_meters INTEGER,
    is_major_city BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Rivers table
CREATE TABLE IF NOT EXISTS rivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    length_km DECIMAL(10,2),
    origin VARCHAR(200),
    mouth VARCHAR(200),
    major_tributaries TEXT[],
    states_covered UUID[],
    flood_prone_level DECIMAL(3,1) CHECK (flood_prone_level >= 1 AND flood_prone_level <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Flood risk areas table
CREATE TABLE IF NOT EXISTS flood_risk_areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    city_id UUID REFERENCES cities(id),
    state_id UUID REFERENCES states(id),
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    risk_level DECIMAL(3,1) CHECK (risk_level >= 1 AND risk_level <= 5),
    area_type VARCHAR(50) CHECK (area_type IN ('urban', 'rural', 'coastal', 'riverine', 'industrial')),
    population_affected INTEGER,
    last_flood_date DATE,
    flood_frequency_per_year DECIMAL(3,1),
    elevation_meters INTEGER,
    drainage_capacity VARCHAR(50),
    early_warning_systems BOOLEAN DEFAULT FALSE,
    evacuation_plan_exists BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Weather stations table
CREATE TABLE IF NOT EXISTS weather_stations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_name VARCHAR(100) NOT NULL,
    station_code VARCHAR(20) UNIQUE,
    city_id UUID REFERENCES cities(id),
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    elevation_meters INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    installation_date DATE,
    last_maintenance_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Weather data table
CREATE TABLE IF NOT EXISTS weather_data (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID REFERENCES weather_stations(id),
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    temperature_celsius DECIMAL(5,2),
    humidity_percent DECIMAL(5,2),
    pressure_hpa DECIMAL(7,2),
    rainfall_mm DECIMAL(8,2),
    wind_speed_kmh DECIMAL(6,2),
    wind_direction_degrees INTEGER CHECK (wind_direction_degrees >= 0 AND wind_direction_degrees <= 360),
    visibility_km DECIMAL(5,2),
    cloud_cover_percent DECIMAL(5,2),
    weather_condition VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Flood alerts table
CREATE TABLE IF NOT EXISTS flood_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical', 'extreme')),
    alert_type VARCHAR(50) CHECK (alert_type IN ('warning', 'watch', 'advisory', 'emergency')),
    risk_area_id UUID REFERENCES flood_risk_areas(id),
    city_id UUID REFERENCES cities(id),
    state_id UUID REFERENCES states(id),
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    affected_population INTEGER,
    evacuation_required BOOLEAN DEFAULT FALSE,
    emergency_contact TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'cancelled', 'expired')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_name VARCHAR(200) NOT NULL,
    contact_type VARCHAR(50) CHECK (contact_type IN ('police', 'fire', 'medical', 'disaster_management', 'rescue', 'relief')),
    phone_numbers TEXT[] NOT NULL,
    email VARCHAR(200),
    address TEXT,
    city_id UUID REFERENCES cities(id),
    state_id UUID REFERENCES states(id),
    is_24x7 BOOLEAN DEFAULT TRUE,
    specialization TEXT[],
    coverage_area TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Flood reports table (user submitted)
CREATE TABLE IF NOT EXISTS flood_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_name VARCHAR(100),
    reporter_phone VARCHAR(20),
    reporter_email VARCHAR(200),
    location_description TEXT NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    city_id UUID REFERENCES cities(id),
    water_level VARCHAR(50) CHECK (water_level IN ('ankle_deep', 'knee_deep', 'waist_deep', 'chest_deep', 'above_head')),
    severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    people_affected INTEGER,
    vehicles_stranded INTEGER,
    buildings_affected INTEGER,
    rescue_needed BOOLEAN DEFAULT FALSE,
    additional_notes TEXT,
    images TEXT[], -- Store image URLs
    verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected', 'investigating')),
    verified_by VARCHAR(100),
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Historical flood events table
CREATE TABLE IF NOT EXISTS historical_flood_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_name VARCHAR(200) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    affected_states UUID[],
    affected_cities UUID[],
    total_rainfall_mm DECIMAL(8,2),
    peak_water_level_meters DECIMAL(6,2),
    casualties INTEGER DEFAULT 0,
    people_affected INTEGER DEFAULT 0,
    people_displaced INTEGER DEFAULT 0,
    economic_loss_inr BIGINT,
    cause TEXT,
    recovery_time_days INTEGER,
    lessons_learned TEXT,
    preventive_measures TEXT,
    data_sources TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Evacuation centers table
CREATE TABLE IF NOT EXISTS evacuation_centers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    city_id UUID REFERENCES cities(id),
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    capacity INTEGER NOT NULL,
    current_occupancy INTEGER DEFAULT 0,
    facility_type VARCHAR(50) CHECK (facility_type IN ('school', 'community_hall', 'sports_complex', 'government_building', 'temple', 'other')),
    facilities TEXT[], -- ['food', 'medical', 'sanitation', 'power', 'communication']
    contact_person VARCHAR(100),
    contact_phone VARCHAR(20),
    is_accessible_disabled BOOLEAN DEFAULT FALSE,
    is_pet_friendly BOOLEAN DEFAULT FALSE,
    operating_status VARCHAR(20) DEFAULT 'available' CHECK (operating_status IN ('available', 'full', 'closed', 'maintenance')),
    last_inspection_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cities_state_id ON cities(state_id);
CREATE INDEX IF NOT EXISTS idx_cities_coordinates ON cities(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_flood_risk_areas_city_id ON flood_risk_areas(city_id);
CREATE INDEX IF NOT EXISTS idx_flood_risk_areas_coordinates ON flood_risk_areas(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_flood_risk_areas_risk_level ON flood_risk_areas(risk_level);
CREATE INDEX IF NOT EXISTS idx_weather_data_station_id ON weather_data(station_id);
CREATE INDEX IF NOT EXISTS idx_weather_data_recorded_at ON weather_data(recorded_at);
CREATE INDEX IF NOT EXISTS idx_flood_alerts_severity ON flood_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_flood_alerts_is_active ON flood_alerts(is_active);
CREATE INDEX IF NOT EXISTS idx_flood_alerts_issued_at ON flood_alerts(issued_at);
CREATE INDEX IF NOT EXISTS idx_flood_reports_created_at ON flood_reports(created_at);
CREATE INDEX IF NOT EXISTS idx_flood_reports_verification_status ON flood_reports(verification_status);
CREATE INDEX IF NOT EXISTS idx_historical_flood_events_start_date ON historical_flood_events(start_date);

-- Row Level Security (RLS) policies
ALTER TABLE states ENABLE ROW LEVEL SECURITY;
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE rivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE flood_risk_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE flood_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE flood_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_flood_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE evacuation_centers ENABLE ROW LEVEL SECURITY;

-- Public read access for most tables
CREATE POLICY "Public read access" ON states FOR SELECT USING (true);
CREATE POLICY "Public read access" ON cities FOR SELECT USING (true);
CREATE POLICY "Public read access" ON rivers FOR SELECT USING (true);
CREATE POLICY "Public read access" ON flood_risk_areas FOR SELECT USING (true);
CREATE POLICY "Public read access" ON weather_stations FOR SELECT USING (true);
CREATE POLICY "Public read access" ON weather_data FOR SELECT USING (true);
CREATE POLICY "Public read access" ON flood_alerts FOR SELECT USING (true);
CREATE POLICY "Public read access" ON emergency_contacts FOR SELECT USING (true);
CREATE POLICY "Public read access" ON historical_flood_events FOR SELECT USING (true);
CREATE POLICY "Public read access" ON evacuation_centers FOR SELECT USING (true);

-- Allow public to insert flood reports
CREATE POLICY "Public can insert flood reports" ON flood_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read access" ON flood_reports FOR SELECT USING (true);
