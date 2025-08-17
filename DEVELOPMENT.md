# 🌊 FloodWatch India - Development Guide

## 🚀 **Enhanced Features Implemented**

### **Current Status:**
✅ **Core Infrastructure**: React + TypeScript + Tailwind CSS + Supabase  
✅ **Real-time Geolocation**: User location detection and nearest risk area finding  
✅ **Advanced Weather API**: Integration with OpenWeatherMap + mock Indian flood data  
✅ **Interactive Map**: Enhanced map with multiple layers, alerts, and real-time data  
✅ **Dual User Roles**: Citizen and Emergency Responder interfaces  
✅ **Dynamic Risk Assessment**: 5-level risk calculation based on multiple factors  

---

## 🔧 **Setup Instructions**

### **Prerequisites:**
1. **Node.js**: Install Node.js (v18+) and npm
2. **Git**: For version control
3. **VS Code**: Recommended IDE with extensions

### **Quick Start:**
```bash
# 1. Install dependencies (once Node.js is available)
npm install
# OR
bun install

# 2. Set up environment variables
cp .env.example .env
# Add your API keys to .env file

# 3. Start development server
npm run dev
# OR
bun dev
```

---

## 🌟 **New Features Added**

### **1. Enhanced Geolocation Service** (`src/services/geolocation.ts`)
- **Real-time location tracking**
- **8 major Indian flood-prone cities** with real coordinates
- **Distance calculation** between user and risk areas
- **Evacuation route planning**
- **Emergency services locator**

### **2. Advanced Weather API** (`src/services/weatherApi.ts`)
- **OpenWeatherMap integration**
- **Flood risk calculation** based on rainfall, humidity, pressure
- **Historical data storage** in Supabase
- **Mock Indian Meteorological Department data**

### **3. Interactive Map Component** (`src/components/MapViewNew.tsx`)
- **Layer filtering**: All, Critical, Affected, Historical, Evacuation
- **Real-time user location** with "Find Me" button
- **Risk area visualization** with color-coded markers
- **Interactive tooltips** with detailed information
- **Alert indicators** and summary cards

### **4. Enhanced Risk Panel** (`src/components/RiskPanel.tsx`)
- **Dynamic risk assessment** based on selected location
- **Real-time alert display**
- **Role-based actions** (Citizen vs Responder)
- **Emergency contact integration**

---

## 📱 **User Interface Enhancements**

### **Citizen Features:**
- 🗺️ **Find Evacuation Routes**: GPS-based route planning
- 📸 **Report Flooding**: Photo upload with geolocation
- 📞 **Emergency Contacts**: One-click emergency calling
- 🔔 **Real-time Alerts**: Push notifications for risk changes

### **Emergency Responder Features:**
- 🚁 **Resource Allocation**: Deploy rescue teams and equipment
- 📡 **Send Mass Alerts**: Broadcast warnings to affected areas
- 📊 **Historical Analysis**: Compare current with past flood data
- 📋 **Incident Management**: Track and coordinate response efforts

---

## 🌐 **API Integrations**

### **Weather Data Sources:**
1. **OpenWeatherMap API**: Real-time weather data
2. **Mock IMD API**: Indian Meteorological Department simulation
3. **Reverse Geocoding**: Location name resolution

### **Database Schema (Supabase):**
```sql
-- Weather data table
CREATE TABLE weather_data (
  id UUID PRIMARY KEY,
  location TEXT NOT NULL,
  latitude DECIMAL,
  longitude DECIMAL,
  rainfall DECIMAL,
  risk_level INTEGER,
  last_updated TIMESTAMP,
  alerts JSONB
);

-- User reports table
CREATE TABLE flood_reports (
  id UUID PRIMARY KEY,
  user_id UUID,
  location TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  description TEXT,
  photo_url TEXT,
  severity INTEGER,
  created_at TIMESTAMP
);
```

---

## 🚨 **Next Development Priorities**

### **Phase 1: Core Functionality** (Ready to implement)
1. **Real-time notifications** using WebSocket/Server-Sent Events
2. **Photo upload for flood reports** with image compression
3. **Offline functionality** with service workers
4. **Multi-language support** (Hindi, English, regional languages)

### **Phase 2: Advanced Features**
1. **Machine Learning flood prediction** using historical data
2. **Drone integration** for real-time aerial monitoring
3. **SMS/WhatsApp alerts** for areas with poor internet
4. **Integration with NDRF and local authorities**

### **Phase 3: Scale & Performance**
1. **Real map integration** (Google Maps/Mapbox)
2. **Load balancing** for high traffic
3. **Mobile app development** (React Native)
4. **IoT sensor integration** for real-time water level monitoring

---

## 🛠️ **Development Commands**

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run type checking
npm run lint

# Run tests (when implemented)
npm test

# Deploy to production
npm run preview
```

---

## 🔐 **Security & Privacy**

- **Data encryption** for sensitive location information
- **Privacy-first design** with optional location sharing
- **Secure API key management** with environment variables
- **User consent** for location tracking and data usage

---

## 📞 **Emergency Integration**

### **Indian Emergency Numbers:**
- **Police**: 100
- **Fire Brigade**: 101
- **Ambulance**: 108
- **NDRF**: 1078
- **Women Helpline**: 1091

### **Flood-Specific Helplines:**
- **NDMA**: +91-11-26701700
- **State Disaster Management**: Varies by state
- **Local Administration**: Dynamic based on user location

---

## 📈 **Performance Metrics**

### **Target Metrics:**
- **Page Load Time**: < 3 seconds
- **Location Detection**: < 5 seconds
- **Risk Assessment**: < 2 seconds
- **Mobile Responsiveness**: 100% score
- **Accessibility**: WCAG 2.1 AA compliance

---

## 🤝 **Contributing**

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 **Acknowledgments**

- **Indian Meteorological Department** for weather data reference
- **National Disaster Management Authority** for emergency protocols
- **OpenWeatherMap** for API services
- **Supabase** for backend infrastructure
- **Shadcn/UI** for component library

---

**Built with ❤️ for the safety of India** 🇮🇳
