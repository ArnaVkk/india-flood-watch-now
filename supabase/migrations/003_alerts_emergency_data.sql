-- FloodWatch India - Additional Sample Data (Alerts, Emergency Contacts, Reports)
-- Created: 2025-07-16

-- Insert Active Flood Alerts
INSERT INTO flood_alerts (title, description, severity, alert_type, risk_area_id, city_id, state_id, issued_at, expires_at, affected_population, evacuation_required, emergency_contact, status) VALUES
('Heavy Rainfall Warning - Mumbai', 'Heavy to very heavy rainfall expected in Mumbai and surrounding areas. Citizens advised to avoid unnecessary travel.', 'high', 'warning', 
 (SELECT id FROM flood_risk_areas WHERE name = 'Sion-Koliwada'), 
 (SELECT id FROM cities WHERE name = 'Mumbai'), 
 (SELECT id FROM states WHERE code = 'MH'), 
 NOW() - INTERVAL '2 hours', NOW() + INTERVAL '24 hours', 150000, false, 'Mumbai NDRF: +91-22-2672-3435', 'active'),

('Flood Alert - Chennai Velachery', 'Water logging reported in Velachery area due to continuous rainfall. Emergency teams deployed.', 'critical', 'emergency', 
 (SELECT id FROM flood_risk_areas WHERE name = 'Velachery'), 
 (SELECT id FROM cities WHERE name = 'Chennai'), 
 (SELECT id FROM states WHERE code = 'TN'), 
 NOW() - INTERVAL '1 hour', NOW() + INTERVAL '12 hours', 120000, true, 'Chennai Disaster Management: +91-44-2854-1075', 'active'),

('River Water Level Rising - Delhi', 'Yamuna river water level rising. Low-lying areas near Yamuna Khadar advised to stay alert.', 'medium', 'watch', 
 (SELECT id FROM flood_risk_areas WHERE name = 'Yamuna Khadar'), 
 (SELECT id FROM cities WHERE name = 'Delhi'), 
 (SELECT id FROM states WHERE code = 'DL'), 
 NOW() - INTERVAL '3 hours', NOW() + INTERVAL '18 hours', 75000, false, 'Delhi Emergency: 1077', 'active'),

('Urban Flooding Advisory - Kolkata', 'Moderate rainfall causing water accumulation in Salt Lake City area. Motorists advised caution.', 'medium', 'advisory', 
 (SELECT id FROM flood_risk_areas WHERE name = 'Salt Lake City'), 
 (SELECT id FROM cities WHERE name = 'Kolkata'), 
 (SELECT id FROM states WHERE code = 'WB'), 
 NOW() - INTERVAL '4 hours', NOW() + INTERVAL '8 hours', 95000, false, 'Kolkata Disaster Management: +91-33-2214-5555', 'active'),

('Pre-monsoon Preparation - Patna', 'Pre-monsoon preparations underway in flood-prone areas. Citizens advised to stay prepared.', 'low', 'advisory', 
 (SELECT id FROM flood_risk_areas WHERE name = 'Kankarbagh'), 
 (SELECT id FROM cities WHERE name = 'Patna'), 
 (SELECT id FROM states WHERE code = 'BR'), 
 NOW() - INTERVAL '6 hours', NOW() + INTERVAL '72 hours', 90000, false, 'Patna Emergency: 112', 'active');

-- Insert Emergency Contacts
INSERT INTO emergency_contacts (organization_name, contact_type, phone_numbers, email, address, city_id, state_id, is_24x7, specialization, coverage_area) VALUES
-- Mumbai Emergency Contacts
('Mumbai Fire Brigade', 'fire', ARRAY['+91-22-101', '+91-22-2307-6666'], 'control@mumbaifire.gov.in', 'Mumbai Fire Brigade HQ, Fort, Mumbai', 
 (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), true, ARRAY['fire_rescue', 'emergency_evacuation'], 'Greater Mumbai Area'),

('Mumbai Police Control Room', 'police', ARRAY['+91-22-100', '+91-22-2262-0111'], 'control@mumbaipolice.org', 'Mumbai Police HQ, Crawford Market, Mumbai', 
 (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), true, ARRAY['law_enforcement', 'traffic_management'], 'Mumbai Metropolitan Area'),

('King Edward Memorial Hospital', 'medical', ARRAY['+91-22-2410-7000', '+91-22-2413-6051'], 'emergency@kemhospital.org', 'Acharya Donde Marg, Parel, Mumbai', 
 (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), true, ARRAY['emergency_medical', 'trauma_care'], 'Mumbai Central'),

('Mumbai NDRF Unit', 'disaster_management', ARRAY['+91-22-2672-3435', '+91-22-2672-3436'], 'ndrf.mumbai@gov.in', 'NDRF Bn HQ, Ghansoli, Navi Mumbai', 
 (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), true, ARRAY['flood_rescue', 'disaster_response'], 'Mumbai and Surrounding Areas'),

-- Chennai Emergency Contacts
('Chennai Fire and Rescue Services', 'fire', ARRAY['+91-44-101', '+91-44-2854-1999'], 'chennaifire@tn.gov.in', 'Fire Station, Egmore, Chennai', 
 (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), true, ARRAY['fire_rescue', 'water_rescue'], 'Chennai Metropolitan Area'),

('Tamil Nadu Police Emergency', 'police', ARRAY['+91-44-100', '+91-44-2844-0793'], 'emergency@tnpolice.gov.in', 'Police HQ, Egmore, Chennai', 
 (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), true, ARRAY['law_enforcement', 'emergency_response'], 'Chennai City'),

('Government General Hospital', 'medical', ARRAY['+91-44-2819-2000', '+91-44-2819-3000'], 'emergency@ggh.tn.gov.in', 'EVR Periyar Salai, Park Town, Chennai', 
 (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), true, ARRAY['emergency_medical', 'critical_care'], 'Chennai Central'),

('Chennai Disaster Management', 'disaster_management', ARRAY['+91-44-2854-1075', '+91-44-2854-1076'], 'disaster@chennai.gov.in', 'Ripon Building, Chennai', 
 (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), true, ARRAY['flood_management', 'evacuation_coordination'], 'Greater Chennai'),

-- Delhi Emergency Contacts
('Delhi Fire Service', 'fire', ARRAY['+91-11-101', '+91-11-2338-1113'], 'dfs@delhi.gov.in', 'Fire HQ, ITO, New Delhi', 
 (SELECT id FROM cities WHERE name = 'Delhi'), (SELECT id FROM states WHERE code = 'DL'), true, ARRAY['fire_rescue', 'emergency_response'], 'National Capital Territory'),

('Delhi Police Control Room', 'police', ARRAY['+91-11-100', '+91-11-2334-4444'], 'control@delhipolice.gov.in', 'Police HQ, ITO, New Delhi', 
 (SELECT id FROM cities WHERE name = 'Delhi'), (SELECT id FROM states WHERE code = 'DL'), true, ARRAY['law_enforcement', 'traffic_control'], 'Delhi NCR'),

('All India Institute of Medical Sciences', 'medical', ARRAY['+91-11-2658-8500', '+91-11-2658-8700'], 'emergency@aiims.edu', 'AIIMS, Ansari Nagar, New Delhi', 
 (SELECT id FROM cities WHERE name = 'Delhi'), (SELECT id FROM states WHERE code = 'DL'), true, ARRAY['emergency_medical', 'trauma_surgery'], 'Delhi and NCR'),

('Delhi Disaster Management Authority', 'disaster_management', ARRAY['+91-11-1077', '+91-11-2335-6011'], 'ddma@delhi.gov.in', 'Disaster Management Bhawan, IP Estate, New Delhi', 
 (SELECT id FROM cities WHERE name = 'Delhi'), (SELECT id FROM states WHERE code = 'DL'), true, ARRAY['disaster_coordination', 'flood_management'], 'Delhi NCR'),

-- Kolkata Emergency Contacts
('Kolkata Fire Brigade', 'fire', ARRAY['+91-33-101', '+91-33-2214-3030'], 'fire@kmcgov.in', 'Fire Brigade HQ, BBD Bagh, Kolkata', 
 (SELECT id FROM cities WHERE name = 'Kolkata'), (SELECT id FROM states WHERE code = 'WB'), true, ARRAY['fire_rescue', 'flood_rescue'], 'Kolkata Metropolitan Area'),

('Kolkata Police Control Room', 'police', ARRAY['+91-33-100', '+91-33-2214-5555'], 'control@kolkatapolice.gov.in', 'Lalbazar, Kolkata', 
 (SELECT id FROM cities WHERE name = 'Kolkata'), (SELECT id FROM states WHERE code = 'WB'), true, ARRAY['law_enforcement', 'emergency_coordination'], 'Kolkata City'),

('Medical College Hospital', 'medical', ARRAY['+91-33-2241-3115', '+91-33-2241-5577'], 'emergency@mch.gov.in', '88, College Street, Kolkata', 
 (SELECT id FROM cities WHERE name = 'Kolkata'), (SELECT id FROM states WHERE code = 'WB'), true, ARRAY['emergency_medical', 'flood_related_health'], 'Central Kolkata'),

-- Bangalore Emergency Contacts
('Karnataka Fire and Emergency Services', 'fire', ARRAY['+91-80-101', '+91-80-2286-2444'], 'fire@karnataka.gov.in', 'Fire Station, Cunningham Road, Bangalore', 
 (SELECT id FROM cities WHERE name = 'Bangalore'), (SELECT id FROM states WHERE code = 'KA'), true, ARRAY['fire_rescue', 'technical_rescue'], 'Bangalore Urban'),

('Bangalore Police Control Room', 'police', ARRAY['+91-80-100', '+91-80-2294-2444'], 'control@bangalorepolice.gov.in', 'Police HQ, Infantry Road, Bangalore', 
 (SELECT id FROM cities WHERE name = 'Bangalore'), (SELECT id FROM states WHERE code = 'KA'), true, ARRAY['law_enforcement', 'traffic_management'], 'Bangalore Metropolitan'),

('Victoria Hospital', 'medical', ARRAY['+91-80-2670-1150', '+91-80-2670-1151'], 'emergency@victoria.gov.in', 'Fort Area, Bangalore', 
 (SELECT id FROM cities WHERE name = 'Bangalore'), (SELECT id FROM states WHERE code = 'KA'), true, ARRAY['emergency_medical', 'critical_care'], 'Bangalore Central');

-- Insert Recent Weather Data (last 24 hours)
INSERT INTO weather_data (station_id, recorded_at, temperature_celsius, humidity_percent, pressure_hpa, rainfall_mm, wind_speed_kmh, wind_direction_degrees, visibility_km, cloud_cover_percent, weather_condition) VALUES
-- Mumbai Colaba Station (last 24 hours - 6 readings)
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '1 hour', 28.5, 82.0, 1008.2, 5.2, 15.0, 270, 8.0, 85.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '4 hours', 29.2, 79.0, 1009.1, 12.8, 18.0, 285, 6.0, 90.0, 'Moderate Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '8 hours', 30.1, 76.0, 1010.5, 3.1, 12.0, 260, 10.0, 70.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '12 hours', 31.8, 71.0, 1011.2, 0.0, 8.0, 240, 15.0, 40.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '18 hours', 32.5, 68.0, 1012.0, 0.0, 6.0, 230, 18.0, 30.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'MUM-COL-01'), NOW() - INTERVAL '24 hours', 33.2, 65.0, 1013.1, 0.0, 10.0, 250, 20.0, 25.0, 'Sunny'),

-- Chennai Nungambakkam Station (last 24 hours)
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '1 hour', 26.8, 88.0, 1006.5, 18.5, 22.0, 120, 4.0, 95.0, 'Heavy Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '4 hours', 27.5, 85.0, 1007.2, 25.3, 28.0, 135, 3.0, 98.0, 'Heavy Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '8 hours', 28.9, 82.0, 1008.8, 8.7, 20.0, 145, 7.0, 80.0, 'Moderate Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '12 hours', 30.2, 78.0, 1009.5, 2.1, 15.0, 160, 12.0, 60.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '18 hours', 31.8, 74.0, 1010.8, 0.0, 12.0, 180, 15.0, 45.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'CHE-NUN-01'), NOW() - INTERVAL '24 hours', 33.1, 69.0, 1012.2, 0.0, 8.0, 190, 18.0, 35.0, 'Clear'),

-- Delhi Safdarjung Station (last 24 hours)
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '1 hour', 24.2, 75.0, 1015.8, 2.3, 8.0, 320, 12.0, 65.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '4 hours', 25.8, 72.0, 1016.5, 0.8, 10.0, 340, 15.0, 50.0, 'Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '8 hours', 27.5, 68.0, 1017.2, 0.0, 12.0, 350, 18.0, 35.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '12 hours', 29.8, 62.0, 1018.1, 0.0, 15.0, 10, 22.0, 20.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '18 hours', 31.2, 58.0, 1019.0, 0.0, 18.0, 25, 25.0, 15.0, 'Sunny'),
((SELECT id FROM weather_stations WHERE station_code = 'DEL-SAF-01'), NOW() - INTERVAL '24 hours', 32.8, 55.0, 1020.2, 0.0, 20.0, 35, 28.0, 10.0, 'Sunny'),

-- Kolkata Alipore Station (last 24 hours)
((SELECT id FROM weather_stations WHERE station_code = 'KOL-ALI-01'), NOW() - INTERVAL '1 hour', 27.1, 84.0, 1009.8, 8.2, 14.0, 160, 6.0, 85.0, 'Moderate Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'KOL-ALI-01'), NOW() - INTERVAL '4 hours', 28.5, 81.0, 1010.5, 4.6, 16.0, 175, 8.0, 75.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'KOL-ALI-01'), NOW() - INTERVAL '8 hours', 30.2, 77.0, 1011.8, 1.2, 12.0, 190, 12.0, 60.0, 'Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'KOL-ALI-01'), NOW() - INTERVAL '12 hours', 32.1, 72.0, 1012.5, 0.0, 8.0, 210, 16.0, 40.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'KOL-ALI-01'), NOW() - INTERVAL '18 hours', 33.8, 68.0, 1013.2, 0.0, 6.0, 220, 20.0, 25.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'KOL-ALI-01'), NOW() - INTERVAL '24 hours', 35.2, 64.0, 1014.1, 0.0, 10.0, 235, 22.0, 20.0, 'Sunny'),

-- Bangalore HAL Station (last 24 hours)
((SELECT id FROM weather_stations WHERE station_code = 'BAN-HAL-01'), NOW() - INTERVAL '1 hour', 22.8, 78.0, 1012.5, 1.5, 6.0, 270, 14.0, 70.0, 'Light Rain'),
((SELECT id FROM weather_stations WHERE station_code = 'BAN-HAL-01'), NOW() - INTERVAL '4 hours', 24.2, 75.0, 1013.2, 0.3, 8.0, 285, 16.0, 55.0, 'Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'BAN-HAL-01'), NOW() - INTERVAL '8 hours', 26.5, 70.0, 1014.0, 0.0, 10.0, 300, 20.0, 40.0, 'Partly Cloudy'),
((SELECT id FROM weather_stations WHERE station_code = 'BAN-HAL-01'), NOW() - INTERVAL '12 hours', 28.8, 65.0, 1014.8, 0.0, 12.0, 315, 25.0, 25.0, 'Clear'),
((SELECT id FROM weather_stations WHERE station_code = 'BAN-HAL-01'), NOW() - INTERVAL '18 hours', 30.2, 60.0, 1015.5, 0.0, 15.0, 330, 28.0, 15.0, 'Sunny'),
((SELECT id FROM weather_stations WHERE station_code = 'BAN-HAL-01'), NOW() - INTERVAL '24 hours', 31.5, 58.0, 1016.2, 0.0, 18.0, 345, 30.0, 10.0, 'Sunny');

-- Insert Sample Flood Reports (User Submitted)
INSERT INTO flood_reports (reporter_name, reporter_phone, reporter_email, location_description, latitude, longitude, city_id, water_level, severity, people_affected, vehicles_stranded, buildings_affected, rescue_needed, additional_notes, verification_status, created_at) VALUES
('Rajesh Sharma', '+91-98765-43210', 'rajesh.sharma@email.com', 'Near Sion Hospital, heavy water logging on main road', 19.0433, 72.8636, 
 (SELECT id FROM cities WHERE name = 'Mumbai'), 'knee_deep', 'high', 50, 15, 3, true, 'Elderly people stuck in ground floor apartments. Urgent help needed.', 'verified', NOW() - INTERVAL '45 minutes'),

('Priya Menon', '+91-98123-45678', 'priya.menon@email.com', 'Velachery Main Road completely flooded', 12.9815, 80.2209, 
 (SELECT id FROM cities WHERE name = 'Chennai'), 'waist_deep', 'critical', 120, 25, 8, true, 'Bus stop area completely submerged. Many people waiting for rescue.', 'verified', NOW() - INTERVAL '2 hours'),

('Amit Kumar', '+91-97654-32109', 'amit.kumar@email.com', 'Yamuna Khadar area, water level rising slowly', 28.6833, 77.2500, 
 (SELECT id FROM cities WHERE name = 'Delhi'), 'ankle_deep', 'medium', 30, 5, 2, false, 'Water level seems to be stabilizing now. Local authorities present.', 'verified', NOW() - INTERVAL '3 hours'),

('Suchitra Das', '+91-96543-21098', 'suchitra.das@email.com', 'Salt Lake Sector V, office area flooded', 22.5840, 88.4054, 
 (SELECT id FROM cities WHERE name = 'Kolkata'), 'ankle_deep', 'medium', 20, 8, 1, false, 'IT office parking area flooded. Traffic movement slow but manageable.', 'pending', NOW() - INTERVAL '1 hour'),

('Arjun Reddy', '+91-95432-10987', 'arjun.reddy@email.com', 'Marathahalli Signal, water accumulation', 12.9591, 77.6974, 
 (SELECT id FROM cities WHERE name = 'Bangalore'), 'ankle_deep', 'low', 10, 3, 0, false, 'Minor water logging due to blocked drain. BBMP team arrived.', 'verified', NOW() - INTERVAL '30 minutes');

-- Insert Evacuation Centers
INSERT INTO evacuation_centers (name, address, city_id, latitude, longitude, capacity, current_occupancy, facility_type, facilities, contact_person, contact_phone, is_accessible_disabled, is_pet_friendly, operating_status, last_inspection_date) VALUES
('Shivaji Park Community Center', 'Shivaji Park, Dadar, Mumbai', 
 (SELECT id FROM cities WHERE name = 'Mumbai'), 19.0176, 72.8562, 500, 45, 'community_hall', 
 ARRAY['food', 'medical', 'sanitation', 'power', 'communication'], 'Mr. Suresh Patil', '+91-98765-11111', true, false, 'available', '2024-01-15'),

('Don Bosco High School', 'Matunga, Mumbai', 
 (SELECT id FROM cities WHERE name = 'Mumbai'), 19.0330, 72.8570, 800, 120, 'school', 
 ARRAY['food', 'sanitation', 'power', 'communication'], 'Sister Maria', '+91-98765-22222', true, false, 'available', '2024-01-10'),

('Anna Stadium', 'Island Grounds, Chennai', 
 (SELECT id FROM cities WHERE name = 'Chennai'), 13.0389, 80.2619, 2000, 380, 'sports_complex', 
 ARRAY['food', 'medical', 'sanitation', 'power'], 'Mr. Ramesh Kumar', '+91-98123-33333', true, true, 'available', '2024-01-20'),

('Corporation Higher Secondary School', 'Velachery, Chennai', 
 (SELECT id FROM cities WHERE name = 'Chennai'), 12.9815, 80.2209, 600, 95, 'school', 
 ARRAY['food', 'sanitation', 'power'], 'Mrs. Lakshmi Devi', '+91-98123-44444', false, false, 'available', '2024-01-12'),

('Thyagraj Stadium', 'INA, New Delhi', 
 (SELECT id FROM cities WHERE name = 'Delhi'), 28.5678, 77.2410, 1500, 0, 'sports_complex', 
 ARRAY['food', 'medical', 'sanitation', 'power', 'communication'], 'Mr. Ravi Singh', '+91-97654-55555', true, true, 'available', '2024-01-18'),

('Netaji Indoor Stadium', 'Salt Lake, Kolkata', 
 (SELECT id FROM cities WHERE name = 'Kolkata'), 22.5726, 88.4054, 1200, 0, 'sports_complex', 
 ARRAY['food', 'medical', 'sanitation', 'power'], 'Mr. Subrata Ghosh', '+91-96543-66666', true, false, 'available', '2024-01-08'),

('Kanteerava Stadium', 'Cubbon Park, Bangalore', 
 (SELECT id FROM cities WHERE name = 'Bangalore'), 12.9716, 77.5946, 1000, 0, 'sports_complex', 
 ARRAY['food', 'medical', 'sanitation', 'power', 'communication'], 'Mr. Venkatesh Rao', '+91-95432-77777', true, true, 'available', '2024-01-25');
