# 🗄️ FloodWatch India Database Setup

This directory contains comprehensive database migrations to set up your Supabase database with realistic Indian flood monitoring data.

## 📋 What's Included

### 🏛️ **Database Schema (11 Tables)**
- **states** - 15 Indian states with geographical data
- **cities** - 25+ major cities with coordinates
- **rivers** - 7 major rivers with flood risk levels
- **flood_risk_areas** - Real flood-prone areas with risk assessments
- **weather_stations** - Weather monitoring stations
- **weather_data** - Historical and real-time weather data
- **flood_alerts** - Active flood warnings and alerts
- **emergency_contacts** - Emergency services by city
- **flood_reports** - User-submitted flood reports
- **historical_flood_events** - Major historical floods (2005-2020)
- **evacuation_centers** - Emergency evacuation facilities

### 📊 **Sample Data Included**
- ✅ **15 States**: Maharashtra, Tamil Nadu, West Bengal, Gujarat, Karnataka, Delhi, etc.
- ✅ **25+ Cities**: Mumbai, Chennai, Kolkata, Delhi, Bangalore, Ahmedabad, etc.
- ✅ **7 Rivers**: Ganges, Brahmaputra, Yamuna, Narmada, Godavari, Krishna, Kaveri
- ✅ **15+ Risk Areas**: Actual flood-prone locations with real coordinates
- ✅ **15 Weather Stations**: Active monitoring stations across India
- ✅ **5 Active Alerts**: Current flood warnings with severity levels
- ✅ **25+ Emergency Contacts**: Police, Fire, Medical, Disaster Management
- ✅ **5 User Reports**: Community-submitted flood reports
- ✅ **10 Historical Events**: Major floods from 2005-2020 with detailed data
- ✅ **7 Evacuation Centers**: Emergency shelters with capacity info
- ✅ **50+ Weather Records**: Recent weather data for trend analysis

### 🔍 **Database Views**
- **current_flood_risk_summary** - Active risk areas with alerts
- **recent_weather_summary** - Latest weather data by station
- **emergency_contacts_by_city** - Emergency services organized by city

## 🚀 Setup Instructions

### Option 1: Automated Setup (Requires Service Key)
1. Get your Supabase service role key from dashboard
2. Update `scripts/setup-database.mjs` with your key
3. Run: `node scripts/setup-database.mjs`

### Option 2: Manual Setup (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste each migration file in order:

```sql
-- 1. First run this to create tables
-- Copy content from: supabase/migrations/001_initial_schema.sql

-- 2. Then add basic data (states, cities, rivers)  
-- Copy content from: supabase/migrations/002_sample_data.sql

-- 3. Add alerts and emergency contacts
-- Copy content from: supabase/migrations/003_alerts_emergency_data.sql

-- 4. Add historical data and views
-- Copy content from: supabase/migrations/004_historical_views.sql
```

4. Execute each script in the SQL Editor
5. Verify tables are created in the **Table Editor**

## 📊 Sample Queries

### Get Active Flood Alerts
```sql
SELECT * FROM current_flood_risk_summary 
WHERE active_alerts > 0 
ORDER BY risk_level DESC;
```

### Latest Weather Data
```sql
SELECT * FROM recent_weather_summary 
WHERE rn = 1 
ORDER BY rainfall_mm DESC;
```

### Emergency Contacts for Mumbai
```sql
SELECT * FROM emergency_contacts_by_city 
WHERE city_name = 'Mumbai';
```

### High Risk Areas
```sql
SELECT name, city_name, risk_level, population_affected 
FROM current_flood_risk_summary 
WHERE risk_level >= 4.0;
```

## 🔐 Security Features

- **Row Level Security (RLS)** enabled on all tables
- **Public read access** for essential data
- **Controlled write access** for user reports
- **Proper indexing** for performance
- **Data validation** with check constraints

## 🌍 Geographic Coverage

### **Major States Covered**
- Maharashtra (Mumbai, Pune, Nagpur)
- Tamil Nadu (Chennai, Coimbatore, Madurai)  
- West Bengal (Kolkata, Howrah)
- Gujarat (Ahmedabad, Surat)
- Karnataka (Bangalore, Mysore)
- Delhi (New Delhi)
- Uttar Pradesh (Lucknow, Kanpur, Varanasi)
- Bihar (Patna, Gaya)
- And 6 more states...

### **River Systems**
- **Ganges Basin**: Main river + tributaries
- **Brahmaputra**: Northeast India coverage
- **Western Rivers**: Narmada, Krishna, Godavari
- **Southern Rivers**: Kaveri system

## 📈 Data Sources Simulated

- India Meteorological Department
- Central Water Commission  
- State Disaster Management Authorities
- Municipal Corporations
- National Disaster Response Force
- Historical flood records (2005-2020)

## 🔄 Regular Updates

The database is designed to support:
- Real-time weather data updates
- Dynamic flood alert management
- User-generated flood reports
- Historical event tracking
- Emergency contact maintenance

## ⚡ Performance Optimized

- Strategic indexes on high-query columns
- Efficient foreign key relationships
- Optimized views for common queries
- Proper data types for storage efficiency

---

🎯 **Result**: A production-ready flood monitoring database with comprehensive Indian geographic and emergency data!
