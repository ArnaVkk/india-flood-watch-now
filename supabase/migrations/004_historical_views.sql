-- FloodWatch India - Historical Flood Events Data
-- Created: 2025-07-16

-- Insert Historical Flood Events
INSERT INTO historical_flood_events (event_name, start_date, end_date, affected_states, affected_cities, total_rainfall_mm, peak_water_level_meters, casualties, people_affected, people_displaced, economic_loss_inr, cause, recovery_time_days, lessons_learned, preventive_measures, data_sources) VALUES

('Mumbai Floods 2005', '2005-07-26', '2005-07-27', 
 ARRAY[(SELECT id FROM states WHERE code = 'MH')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Mumbai')],
 944.0, 3.5, 419, 20000000, 150000, 55000000000,
 'Unprecedented rainfall of 944mm in 24 hours, poor drainage system, high tide coinciding with heavy rain',
 45,
 'Need for better urban planning, improved drainage systems, early warning systems',
 'Upgraded drainage system, flood forecasting system, emergency response protocols',
 ARRAY['India Meteorological Department', 'Municipal Corporation of Greater Mumbai', 'Disaster Management Authority']),

('Chennai Floods 2015', '2015-11-08', '2015-12-14', 
 ARRAY[(SELECT id FROM states WHERE code = 'TN')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Chennai')],
 1049.0, 4.2, 347, 18000000, 200000, 80000000000,
 'Heavy northeast monsoon, encroachment of water bodies, inadequate storm water drains',
 60,
 'Importance of preserving water bodies, need for integrated water management',
 'Restoration of water bodies, improved drainage network, flood warning systems',
 ARRAY['Tamil Nadu State Disaster Management Authority', 'India Meteorological Department']),

('Bihar Floods 2017', '2017-07-13', '2017-08-31', 
 ARRAY[(SELECT id FROM states WHERE code = 'BR')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Patna')],
 1202.0, 5.8, 1287, 17000000, 800000, 120000000000,
 'Heavy monsoon rainfall, Ganges and tributaries overflow, poor flood management',
 75,
 'Need for better flood forecasting, evacuation planning, and relief distribution',
 'Improved early warning systems, flood protection infrastructure, better coordination',
 ARRAY['Central Water Commission', 'Bihar State Disaster Management Authority']),

('Kerala Floods 2018', '2018-08-08', '2018-08-23', 
 ARRAY[(SELECT id FROM states WHERE code = 'KL')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Kochi'), (SELECT id FROM cities WHERE name = 'Thiruvananthapuram')],
 758.0, 6.1, 433, 5400000, 1300000, 200000000000,
 'Extremely heavy rainfall, dam water release, landslides in Western Ghats',
 90,
 'Importance of dam management, landslide vulnerability assessment, community preparedness',
 'Dam safety protocols, landslide early warning, community-based disaster management',
 ARRAY['Kerala State Disaster Management Authority', 'Indian Space Research Organisation']),

('Assam Floods 2020', '2020-05-22', '2020-07-31', 
 ARRAY[(SELECT id FROM states WHERE code = 'AS')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Guwahati')],
 1680.0, 7.2, 189, 5500000, 450000, 70000000000,
 'Heavy pre-monsoon and monsoon rainfall, Brahmaputra river overflow, poor drainage',
 70,
 'Need for river management, better flood forecasting, wildlife conservation during floods',
 'River bank protection, improved forecasting, integrated flood management',
 ARRAY['Assam State Disaster Management Authority', 'Central Water Commission']),

('West Bengal Cyclone Amphan Floods 2020', '2020-05-18', '2020-05-22', 
 ARRAY[(SELECT id FROM states WHERE code = 'WB')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Kolkata')],
 312.0, 2.8, 128, 13000000, 300000, 130000000000,
 'Super cyclone Amphan, storm surge, heavy rainfall, infrastructure damage',
 35,
 'Coastal vulnerability, need for cyclone-resistant infrastructure, evacuation effectiveness',
 'Coastal protection, strengthened infrastructure, improved early warning',
 ARRAY['India Meteorological Department', 'West Bengal State Disaster Management']),

('Maharashtra Floods 2019', '2019-07-23', '2019-08-10', 
 ARRAY[(SELECT id FROM states WHERE code = 'MH')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM cities WHERE name = 'Pune')],
 1895.0, 4.1, 291, 12000000, 220000, 95000000000,
 'Heavy monsoon rainfall, river overflow, urban flooding, dam water release',
 55,
 'Coordination between dam management and flood forecasting, urban drainage planning',
 'Integrated water management, improved urban planning, real-time monitoring',
 ARRAY['Maharashtra Emergency Management', 'Central Water Commission']),

('Gujarat Floods 2017', '2017-07-24', '2017-07-30', 
 ARRAY[(SELECT id FROM states WHERE code = 'GJ')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Ahmedabad')],
 465.0, 3.2, 224, 6000000, 150000, 45000000000,
 'Heavy rainfall, river Sabarmati overflow, inadequate drainage in urban areas',
 40,
 'Urban flood management, river training works, community awareness',
 'River channel improvement, urban drainage upgrade, flood warning systems',
 ARRAY['Gujarat State Disaster Management Authority', 'Sabarmati River Development Corporation']),

('Uttarakhand Flash Floods 2013', '2013-06-14', '2013-06-17', 
 ARRAY[(SELECT id FROM states WHERE code = 'UP')], -- Using UP as proxy for Uttarakhand
 ARRAY[(SELECT id FROM cities WHERE name = 'Delhi')], -- Affected areas near Delhi
 375.0, 8.5, 5700, 4200000, 100000, 125000000000,
 'Cloudbursts, glacial lake outburst, heavy rainfall in Himalayan region',
 180,
 'Himalayan vulnerability, need for disaster-resilient infrastructure, early warning for hill areas',
 'Slope stabilization, improved weather monitoring, restricted construction in vulnerable areas',
 ARRAY['National Disaster Management Authority', 'India Meteorological Department']),

('Odisha Cyclone Fani 2019', '2019-05-02', '2019-05-04', 
 ARRAY[(SELECT id FROM states WHERE code = 'OD')],
 ARRAY[(SELECT id FROM cities WHERE name = 'Bhubaneswar')],
 285.0, 3.8, 89, 16000000, 180000, 60000000000,
 'Extremely severe cyclonic storm, storm surge, heavy rainfall, infrastructure damage',
 30,
 'Effective evacuation can minimize casualties, importance of resilient infrastructure',
 'Cyclone shelters, improved forecasting, pre-positioned relief materials',
 ARRAY['Odisha State Disaster Management Authority', 'India Meteorological Department']);

-- Add indexes for better query performance on historical data
CREATE INDEX IF NOT EXISTS idx_historical_floods_affected_states ON historical_flood_events USING GIN (affected_states);
CREATE INDEX IF NOT EXISTS idx_historical_floods_affected_cities ON historical_flood_events USING GIN (affected_cities);
CREATE INDEX IF NOT EXISTS idx_historical_floods_casualties ON historical_flood_events(casualties);
CREATE INDEX IF NOT EXISTS idx_historical_floods_people_affected ON historical_flood_events(people_affected);
CREATE INDEX IF NOT EXISTS idx_historical_floods_economic_loss ON historical_flood_events(economic_loss_inr);

-- Add some additional recent weather data for trend analysis
INSERT INTO weather_data (station_id, recorded_at, temperature_celsius, humidity_percent, pressure_hpa, rainfall_mm, wind_speed_kmh, wind_direction_degrees, visibility_km, cloud_cover_percent, weather_condition) VALUES
-- Extended weather data for Mumbai (last week)
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '2 days', 30.5, 78.0, 1010.8, 8.5, 16.0, 275, 9.0, 80.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '3 days', 31.2, 74.0, 1012.2, 2.1, 12.0, 265, 14.0, 60.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '4 days', 32.8, 70.0, 1013.5, 0.0, 8.0, 250, 18.0, 35.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '5 days', 33.1, 68.0, 1014.1, 0.0, 10.0, 245, 20.0, 25.0, 'Sunny'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '6 days', 32.9, 72.0, 1013.8, 1.5, 14.0, 260, 16.0, 50.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '7 days', 31.5, 75.0, 1012.5, 4.8, 18.0, 270, 12.0, 70.0, 'Light Rain'),

-- Extended weather data for Chennai (last week)
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '2 days', 29.8, 80.0, 1008.5, 15.2, 25.0, 125, 5.0, 90.0, 'Moderate Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '3 days', 31.5, 76.0, 1010.2, 6.8, 18.0, 150, 8.0, 75.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '4 days', 32.8, 72.0, 1011.8, 1.2, 15.0, 170, 12.0, 55.0, 'Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '5 days', 34.2, 68.0, 1012.5, 0.0, 12.0, 185, 16.0, 40.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '6 days', 35.1, 65.0, 1013.2, 0.0, 8.0, 200, 20.0, 25.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '7 days', 34.8, 70.0, 1012.8, 2.5, 10.0, 175, 18.0, 45.0, 'Partly Cloudy'),

-- Extended weather data for Delhi (last week)
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '2 days', 26.5, 70.0, 1017.5, 1.8, 12.0, 315, 14.0, 60.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '3 days', 28.2, 65.0, 1018.8, 0.0, 15.0, 5, 20.0, 30.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '4 days', 30.5, 60.0, 1019.5, 0.0, 18.0, 20, 25.0, 15.0, 'Sunny'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '5 days', 32.1, 58.0, 1020.2, 0.0, 22.0, 35, 28.0, 10.0, 'Sunny'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '6 days', 31.8, 62.0, 1019.8, 0.0, 20.0, 25, 26.0, 20.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '7 days', 29.5, 68.0, 1018.5, 0.5, 16.0, 340, 22.0, 40.0, 'Partly Cloudy');

-- Create a view for current flood risk summary
CREATE OR REPLACE VIEW current_flood_risk_summary AS
SELECT 
    s.name as state_name,
    c.name as city_name,
    fra.name as area_name,
    fra.risk_level,
    fra.area_type,
    fra.population_affected,
    COUNT(fa.id) as active_alerts,
    MAX(fa.severity) as highest_alert_severity,
    fra.last_flood_date,
    fra.early_warning_systems,
    fra.evacuation_plan_exists,
    fra.latitude,
    fra.longitude
FROM flood_risk_areas fra
LEFT JOIN cities c ON fra.city_id = c.id
LEFT JOIN states s ON fra.state_id = s.id
LEFT JOIN flood_alerts fa ON fra.id = fa.risk_area_id AND fa.is_active = true
GROUP BY s.name, c.name, fra.name, fra.risk_level, fra.area_type, fra.population_affected, 
         fra.last_flood_date, fra.early_warning_systems, fra.evacuation_plan_exists, 
         fra.latitude, fra.longitude
ORDER BY fra.risk_level DESC, active_alerts DESC;

-- Create a view for recent weather summary
CREATE OR REPLACE VIEW recent_weather_summary AS
SELECT 
    ws.station_name,
    c.name as city_name,
    s.name as state_name,
    wd.recorded_at,
    wd.temperature_celsius,
    wd.humidity_percent,
    wd.rainfall_mm,
    wd.weather_condition,
    wd.wind_speed_kmh,
    ROW_NUMBER() OVER (PARTITION BY ws.id ORDER BY wd.recorded_at DESC) as rn
FROM weather_data wd
JOIN weather_stations ws ON wd.station_id = ws.id
JOIN cities c ON ws.city_id = c.id
JOIN states s ON c.state_id = s.id
WHERE wd.recorded_at >= NOW() - INTERVAL '24 hours';

-- Create a view for emergency contacts by city
CREATE OR REPLACE VIEW emergency_contacts_by_city AS
SELECT 
    c.name as city_name,
    s.name as state_name,
    ec.organization_name,
    ec.contact_type,
    ec.phone_numbers,
    ec.email,
    ec.is_24x7,
    ec.specialization,
    ec.coverage_area
FROM emergency_contacts ec
JOIN cities c ON ec.city_id = c.id
JOIN states s ON ec.state_id = s.id
ORDER BY c.name, ec.contact_type;
