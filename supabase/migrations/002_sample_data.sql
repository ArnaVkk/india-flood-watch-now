-- FloodWatch India - Sample Data Seeding
-- Created: 2025-07-16
-- This file contains realistic sample data for testing and development

-- Insert Indian States
INSERT INTO states (name, code, capital, population, area_sq_km, coordinates) VALUES
('Maharashtra', 'MH', 'Mumbai', 112374333, 307713, POINT(75.7139, 19.7515)),
('Tamil Nadu', 'TN', 'Chennai', 72147030, 130060, POINT(78.6569, 11.1271)),
('West Bengal', 'WB', 'Kolkata', 91276115, 88752, POINT(87.8550, 22.9868)),
('Gujarat', 'GJ', 'Gandhinagar', 60439692, 196244, POINT(71.1924, 23.0225)),
('Karnataka', 'KA', 'Bangalore', 61095297, 191791, POINT(75.7139, 15.3173)),
('Delhi', 'DL', 'New Delhi', 32941309, 1484, POINT(77.1025, 28.7041)),
('Uttar Pradesh', 'UP', 'Lucknow', 199812341, 240928, POINT(80.9462, 26.8467)),
('Bihar', 'BR', 'Patna', 104099452, 94163, POINT(85.3131, 25.0961)),
('Odisha', 'OD', 'Bhubaneswar', 42197393, 155707, POINT(85.0985, 20.9517)),
('Kerala', 'KL', 'Thiruvananthapuram', 33406061, 38852, POINT(76.2711, 10.8505)),
('Assam', 'AS', 'Dispur', 31205576, 78438, POINT(92.9376, 26.2006)),
('Punjab', 'PB', 'Chandigarh', 27743338, 50362, POINT(75.3412, 31.1471)),
('Haryana', 'HR', 'Chandigarh', 25351462, 44212, POINT(76.0856, 29.0588)),
('Rajasthan', 'RJ', 'Jaipur', 68548437, 342239, POINT(74.2179, 27.0238)),
('Madhya Pradesh', 'MP', 'Bhopal', 72626809, 308245, POINT(78.6569, 22.9734));

-- Insert Major Cities
INSERT INTO cities (name, state_id, population, latitude, longitude, elevation_meters, is_major_city) VALUES
-- Maharashtra cities
('Mumbai', (SELECT id FROM states WHERE code = 'MH'), 12442373, 19.0760, 72.8777, 14, true),
('Pune', (SELECT id FROM states WHERE code = 'MH'), 3124458, 18.5204, 73.8567, 560, true),
('Nagpur', (SELECT id FROM states WHERE code = 'MH'), 2405421, 21.1458, 79.0882, 310, false),
('Nashik', (SELECT id FROM states WHERE code = 'MH'), 1486973, 19.9975, 73.7898, 565, false),

-- Tamil Nadu cities
('Chennai', (SELECT id FROM states WHERE code = 'TN'), 7088000, 13.0827, 80.2707, 6, true),
('Coimbatore', (SELECT id FROM states WHERE code = 'TN'), 1061447, 11.0168, 76.9558, 411, false),
('Madurai', (SELECT id FROM states WHERE code = 'TN'), 1017865, 9.9252, 78.1198, 134, false),

-- West Bengal cities
('Kolkata', (SELECT id FROM states WHERE code = 'WB'), 4496694, 22.5726, 88.3639, 17, true),
('Howrah', (SELECT id FROM states WHERE code = 'WB'), 1072161, 22.5958, 88.2636, 11, false),

-- Gujarat cities
('Ahmedabad', (SELECT id FROM states WHERE code = 'GJ'), 5633927, 23.0225, 72.5714, 53, true),
('Surat', (SELECT id FROM states WHERE code = 'GJ'), 4467797, 21.1702, 72.8311, 13, false),

-- Karnataka cities
('Bangalore', (SELECT id FROM states WHERE code = 'KA'), 8443675, 12.9716, 77.5946, 920, true),
('Mysore', (SELECT id FROM states WHERE code = 'KA'), 887446, 12.2958, 76.6394, 763, false),

-- Delhi
('New Delhi', (SELECT id FROM states WHERE code = 'DL'), 249998, 28.6139, 77.2090, 216, true),
('Delhi', (SELECT id FROM states WHERE code = 'DL'), 32941309, 28.7041, 77.1025, 216, true),

-- Uttar Pradesh cities
('Lucknow', (SELECT id FROM states WHERE code = 'UP'), 2817105, 26.8467, 80.9462, 123, true),
('Kanpur', (SELECT id FROM states WHERE code = 'UP'), 2767031, 26.4499, 80.3319, 126, false),
('Varanasi', (SELECT id FROM states WHERE code = 'UP'), 1198491, 25.3176, 82.9739, 80, false),

-- Bihar cities
('Patna', (SELECT id FROM states WHERE code = 'BR'), 1684222, 25.5941, 85.1376, 53, true),
('Gaya', (SELECT id FROM states WHERE code = 'BR'), 470839, 24.7955, 85.0002, 111, false),

-- Odisha cities
('Bhubaneswar', (SELECT id FROM states WHERE code = 'OD'), 837737, 20.2961, 85.8245, 45, true),
('Cuttack', (SELECT id FROM states WHERE code = 'OD'), 610189, 20.4625, 85.8828, 36, false),

-- Kerala cities
('Kochi', (SELECT id FROM states WHERE code = 'KL'), 677381, 9.9312, 76.2673, 3, true),
('Thiruvananthapuram', (SELECT id FROM states WHERE code = 'KL'), 957730, 8.5241, 76.9366, 16, true),

-- Assam cities
('Guwahati', (SELECT id FROM states WHERE code = 'AS'), 962334, 26.1445, 91.7362, 55, true),

-- Punjab cities
('Amritsar', (SELECT id FROM states WHERE code = 'PB'), 1132761, 31.6340, 74.8723, 234, false),
('Ludhiana', (SELECT id FROM states WHERE code = 'PB'), 1618879, 30.9010, 75.8573, 244, false),

-- Haryana cities
('Gurgaon', (SELECT id FROM states WHERE code = 'HR'), 876824, 28.4595, 77.0266, 217, false),
('Faridabad', (SELECT id FROM states WHERE code = 'HR'), 1404653, 28.4089, 77.3178, 198, false),

-- Rajasthan cities
('Jaipur', (SELECT id FROM states WHERE code = 'RJ'), 3046163, 26.9124, 75.7873, 431, true),
('Jodhpur', (SELECT id FROM states WHERE code = 'RJ'), 1033756, 26.2389, 73.0243, 231, false),

-- Madhya Pradesh cities
('Bhopal', (SELECT id FROM states WHERE code = 'MP'), 1798218, 23.2599, 77.4126, 523, true),
('Indore', (SELECT id FROM states WHERE code = 'MP'), 1964086, 22.7196, 75.8577, 553, false);

-- Insert Major Rivers
INSERT INTO rivers (name, length_km, origin, mouth, major_tributaries, states_covered, flood_prone_level) VALUES
('Ganges', 2525, 'Gangotri Glacier, Uttarakhand', 'Bay of Bengal', 
 ARRAY['Yamuna', 'Ghaghara', 'Kosi', 'Gandak', 'Chambal'], 
 ARRAY[(SELECT id FROM states WHERE code = 'UP'), (SELECT id FROM states WHERE code = 'BR'), (SELECT id FROM states WHERE code = 'WB')], 4.5),

('Brahmaputra', 2900, 'Tibet', 'Bay of Bengal',
 ARRAY['Dibang', 'Lohit', 'Dhansiri', 'Kapili'],
 ARRAY[(SELECT id FROM states WHERE code = 'AS')], 4.8),

('Yamuna', 1376, 'Yamunotri Glacier', 'Ganges at Allahabad',
 ARRAY['Chambal', 'Betwa', 'Ken'],
 ARRAY[(SELECT id FROM states WHERE code = 'UP'), (SELECT id FROM states WHERE code = 'HR'), (SELECT id FROM states WHERE code = 'DL')], 3.8),

('Narmada', 1312, 'Amarkantak', 'Arabian Sea',
 ARRAY['Tawa', 'Hiran', 'Orsang'],
 ARRAY[(SELECT id FROM states WHERE code = 'MP'), (SELECT id FROM states WHERE code = 'GJ')], 3.2),

('Godavari', 1465, 'Trimbakeshwar', 'Bay of Bengal',
 ARRAY['Pranhita', 'Indravati', 'Manjira'],
 ARRAY[(SELECT id FROM states WHERE code = 'MH'), (SELECT id FROM states WHERE code = 'KA')], 3.9),

('Krishna', 1400, 'Mahabaleshwar', 'Bay of Bengal',
 ARRAY['Tungabhadra', 'Bhima', 'Koyna'],
 ARRAY[(SELECT id FROM states WHERE code = 'MH'), (SELECT id FROM states WHERE code = 'KA'), (SELECT id FROM states WHERE code = 'TN')], 3.5),

('Kaveri', 765, 'Brahmagiri Hills', 'Bay of Bengal',
 ARRAY['Hemavati', 'Kabini', 'Bhavani'],
 ARRAY[(SELECT id FROM states WHERE code = 'KA'), (SELECT id FROM states WHERE code = 'TN')], 3.1);

-- Insert Flood Risk Areas
INSERT INTO flood_risk_areas (name, city_id, state_id, latitude, longitude, risk_level, area_type, population_affected, last_flood_date, flood_frequency_per_year, elevation_meters, drainage_capacity, early_warning_systems, evacuation_plan_exists) VALUES
-- Mumbai flood-prone areas
('Sion-Koliwada', (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), 19.0433, 72.8636, 4.2, 'urban', 150000, '2023-07-15', 2.5, 8, 'poor', true, true),
('Kurla East', (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), 19.0728, 72.8826, 3.8, 'urban', 200000, '2023-08-22', 2.0, 12, 'moderate', true, true),
('Bandra-Kurla Complex', (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), 19.0596, 72.8656, 3.5, 'urban', 80000, '2022-09-10', 1.8, 15, 'good', true, true),
('Dharavi', (SELECT id FROM cities WHERE name = 'Mumbai'), (SELECT id FROM states WHERE code = 'MH'), 19.0378, 72.8570, 4.5, 'urban', 300000, '2023-07-20', 3.0, 6, 'very_poor', true, false),

-- Chennai flood-prone areas
('Velachery', (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), 12.9815, 80.2209, 4.1, 'urban', 120000, '2023-11-12', 2.2, 4, 'poor', true, true),
('T. Nagar', (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), 13.0418, 80.2341, 3.7, 'urban', 90000, '2023-10-05', 2.0, 8, 'moderate', true, true),
('Adyar', (SELECT id FROM cities WHERE name = 'Chennai'), (SELECT id FROM states WHERE code = 'TN'), 13.0067, 80.2206, 3.9, 'urban', 85000, '2022-12-18', 2.1, 5, 'poor', true, true),

-- Kolkata flood-prone areas
('Salt Lake City', (SELECT id FROM cities WHERE name = 'Kolkata'), (SELECT id FROM states WHERE code = 'WB'), 22.5840, 88.4054, 3.6, 'urban', 95000, '2023-06-28', 1.9, 9, 'moderate', true, true),
('Tollygunge', (SELECT id FROM cities WHERE name = 'Kolkata'), (SELECT id FROM states WHERE code = 'WB'), 22.4986, 88.3515, 4.0, 'urban', 110000, '2023-08-15', 2.3, 7, 'poor', true, false),

-- Delhi flood-prone areas
('Yamuna Khadar', (SELECT id FROM cities WHERE name = 'Delhi'), (SELECT id FROM states WHERE code = 'DL'), 28.6833, 77.2500, 4.3, 'riverine', 75000, '2023-07-30', 2.8, 195, 'poor', true, true),
('ITO Area', (SELECT id FROM cities WHERE name = 'Delhi'), (SELECT id FROM states WHERE code = 'DL'), 28.6289, 77.2421, 3.4, 'urban', 60000, '2022-08-12', 1.7, 210, 'moderate', true, true),

-- Bangalore flood-prone areas
('Marathahalli', (SELECT id FROM cities WHERE name = 'Bangalore'), (SELECT id FROM states WHERE code = 'KA'), 12.9591, 77.6974, 3.2, 'urban', 70000, '2022-10-25', 1.5, 890, 'moderate', false, true),
('Electronic City', (SELECT id FROM cities WHERE name = 'Bangalore'), (SELECT id FROM states WHERE code = 'KA'), 12.8458, 77.6603, 2.9, 'industrial', 45000, '2023-05-18', 1.2, 905, 'good', false, true),

-- Ahmedabad flood-prone areas
('Sabarmati Riverfront', (SELECT id FROM cities WHERE name = 'Ahmedabad'), (SELECT id FROM states WHERE code = 'GJ'), 23.0395, 72.5662, 3.8, 'riverine', 55000, '2023-09-03', 2.1, 50, 'moderate', true, true),

-- Pune flood-prone areas
('Sinhagad Road', (SELECT id FROM cities WHERE name = 'Pune'), (SELECT id FROM states WHERE code = 'MH'), 18.4574, 73.8194, 3.1, 'urban', 40000, '2022-07-22', 1.4, 550, 'moderate', false, true),

-- Patna flood-prone areas
('Kankarbagh', (SELECT id FROM cities WHERE name = 'Patna'), (SELECT id FROM states WHERE code = 'BR'), 25.6093, 85.1376, 4.4, 'urban', 90000, '2023-08-18', 2.7, 48, 'poor', true, false),

-- Bhubaneswar flood-prone areas
('Chandrasekharpur', (SELECT id FROM cities WHERE name = 'Bhubaneswar'), (SELECT id FROM states WHERE code = 'OD'), 20.3297, 85.8085, 3.3, 'urban', 35000, '2023-07-08', 1.8, 42, 'moderate', true, true),

-- Kochi flood-prone areas
('Kumbakonam', (SELECT id FROM cities WHERE name = 'Kochi'), (SELECT id FROM states WHERE code = 'KL'), 9.9312, 76.2673, 3.7, 'coastal', 25000, '2023-06-15', 2.0, 2, 'poor', true, true);

-- Insert Weather Stations
INSERT INTO weather_stations (station_name, station_code, city_id, latitude, longitude, elevation_meters, is_active, installation_date, last_maintenance_date) VALUES
('Mumbai Colaba', 'MUM-COL-01', (SELECT id FROM cities WHERE name = 'Mumbai'), 18.9067, 72.8147, 11, true, '2015-03-15', '2023-12-10'),
('Mumbai Santacruz', 'MUM-SAN-02', (SELECT id FROM cities WHERE name = 'Mumbai'), 19.0972, 72.8594, 32, true, '2016-05-20', '2023-11-25'),
('Chennai Nungambakkam', 'CHE-NUN-01', (SELECT id FROM cities WHERE name = 'Chennai'), 13.0825, 80.2750, 16, true, '2014-08-12', '2023-10-15'),
('Chennai Meenambakkam', 'CHE-MEE-02', (SELECT id FROM cities WHERE name = 'Chennai'), 12.9923, 80.1811, 16, true, '2015-01-10', '2023-12-05'),
('Kolkata Alipore', 'KOL-ALI-01', (SELECT id FROM cities WHERE name = 'Kolkata'), 22.5354, 88.3300, 6, true, '2013-06-25', '2023-11-20'),
('Delhi Safdarjung', 'DEL-SAF-01', (SELECT id FROM cities WHERE name = 'Delhi'), 28.5842, 77.2067, 216, true, '2012-04-18', '2023-12-01'),
('Delhi Palam', 'DEL-PAL-02', (SELECT id FROM cities WHERE name = 'Delhi'), 28.5665, 77.1031, 233, true, '2014-09-30', '2023-11-15'),
('Bangalore HAL', 'BAN-HAL-01', (SELECT id FROM cities WHERE name = 'Bangalore'), 12.9500, 77.6681, 921, true, '2015-07-22', '2023-10-28'),
('Ahmedabad', 'AHM-CEN-01', (SELECT id FROM cities WHERE name = 'Ahmedabad'), 23.0770, 72.6370, 55, true, '2016-02-14', '2023-12-08'),
('Pune Shivajinagar', 'PUN-SHI-01', (SELECT id FROM cities WHERE name = 'Pune'), 18.5314, 73.8446, 559, true, '2014-11-05', '2023-11-22'),
('Patna', 'PAT-CEN-01', (SELECT id FROM cities WHERE name = 'Patna'), 25.6138, 85.1764, 53, true, '2015-04-08', '2023-10-18'),
('Bhubaneswar', 'BHU-CEN-01', (SELECT id FROM cities WHERE name = 'Bhubaneswar'), 20.2500, 85.8333, 45, true, '2016-01-12', '2023-11-30'),
('Kochi Naval Base', 'KOC-NAV-01', (SELECT id FROM cities WHERE name = 'Kochi'), 9.9667, 76.2833, 3, true, '2015-09-18', '2023-12-03'),
('Guwahati', 'GUW-CEN-01', (SELECT id FROM cities WHERE name = 'Guwahati'), 26.1061, 91.5950, 55, true, '2016-03-25', '2023-11-12'),
('Jaipur', 'JAI-CEN-01', (SELECT id FROM cities WHERE name = 'Jaipur'), 26.8242, 75.8072, 390, true, '2014-12-20', '2023-10-25');
