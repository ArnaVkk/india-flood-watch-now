# 🌊 FloodWatch India - Real-Time Flood Monitoring System

<div align="center">

![FloodWatch India](https://img.shields.io/badge/FloodWatch-India-blue?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)

**A comprehensive flood monitoring and early warning system for India with real-time weather data, ML-based risk assessment, and automated notifications.**

[🚀 Live Demo](https://lovable.dev/projects/93d3c375-6e65-41e8-8e90-b18487827189) | [📖 Documentation](#documentation) | [🛠️ Installation](#installation) | [🤝 Contributing](#contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

FloodWatch India is a production-ready, real-time flood monitoring system designed specifically for India's diverse geographical and climatic conditions. The system provides:

- **Real-time Weather Monitoring** across 50+ major Indian cities
- **ML-based Flood Risk Assessment** with multi-factor analysis
- **Automated Early Warning System** with multi-channel notifications
- **Interactive Maps** with OpenStreetMap integration and Indian topography
- **Emergency Response Coordination** with evacuation centers and emergency contacts
- **Historical Data Analysis** for pattern recognition and prediction

---

## ✨ Features

### 🌡️ **Weather Monitoring**
- Hourly automated weather data collection from OpenWeatherMap API
- Real-time temperature, humidity, rainfall, and pressure tracking
- Weather forecast integration with 5-day predictions
- Batch processing for optimal API usage

### 🚨 **Flood Risk Assessment**
- Machine Learning-based risk scoring algorithm
- Multi-factor analysis (rainfall, historical data, river levels, weather patterns)
- Automated alert generation every 30 minutes
- Severity classification (Low, Moderate, High, Critical)

### 📱 **Notification System**
- Multi-channel delivery (Email, SMS, Push notifications)
- Real-time alert distribution to affected areas
- Emergency contact integration
- Notification tracking and delivery confirmation

### 🗺️ **Interactive Mapping**
- Official Leaflet 1.9.4 integration with OpenStreetMap
- Indian topography and city-specific risk visualization
- Real-time weather overlays
- Emergency services and evacuation center mapping

### 🏢 **Emergency Response**
- Comprehensive database of emergency contacts
- Evacuation center locations and capacity information
- Emergency services integration (Police, Fire, Medical)
- Real-time coordination tools

---

## 🛠️ Tech Stack

### **Frontend**
- **React 18.3.1** - Modern UI framework with hooks
- **TypeScript 5.6.2** - Type-safe development
- **Vite 5.4.19** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **Shadcn/UI** - Premium component library
- **Leaflet 1.9.4** - Interactive mapping
- **React Query** - Server state management

### **Backend**
- **Node.js** - Runtime environment
- **Express.js** - Production API server
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Relational database
- **Supabase Edge Functions** - Serverless functions

### **External APIs**
- **OpenWeatherMap API** - Weather data
- **SendGrid** - Email notifications
- **Twilio** - SMS notifications
- **Supabase Auth** - Authentication system

### **DevOps & Deployment**
- **Docker** - Containerization
- **GitHub Actions** - CI/CD pipeline
- **Vercel/Netlify** - Frontend deployment
- **Supabase Hosting** - Backend deployment

---

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │───▶│  Express.js API  │───▶│   Supabase DB   │
│   React App     │    │     Server       │    │   PostgreSQL    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │ Background Jobs  │
                       │                  │
                       │ • Weather Sync   │
                       │ • Alert Gen      │
                       │ • Notifications  │
                       └──────────────────┘
                                │
                                ▼
                       ┌──────────────────┐
                       │ External APIs    │
                       │                  │
                       │ • OpenWeather    │
                       │ • SendGrid       │
                       │ • Twilio         │
                       └──────────────────┘
```

---

## 🚀 Installation

### **Prerequisites**
- Node.js 18+ and npm
- Git
- Supabase account
- API keys (OpenWeatherMap, SendGrid, Twilio)

### **Clone Repository**
```bash
git clone https://github.com/2Arnav0/india-flood-watch-now.git
cd india-flood-watch-now
```

### **Frontend Setup**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### **Backend API Setup**
```bash
# Navigate to API directory
cd api

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your actual API keys

# Start production server
npm start
```

### **Database Setup**
```bash
# Install Supabase CLI
npm install -g @supabase/cli

# Initialize Supabase
supabase init

# Run migrations
supabase db reset

# Deploy Edge Functions
supabase functions deploy weather-data-sync
supabase functions deploy alert-generator
supabase functions deploy notification-sender
```

---

## 📊 Usage

### **Development**
```bash
# Start frontend development server
npm run dev

# Start backend API server
cd api && npm start

# Run health checks
cd api && npm run health
```

### **Production Deployment**
```bash
# Build frontend
npm run build

# Deploy with Docker
docker-compose up --build -d

# Monitor health
curl http://localhost:3001/api/health
```

---

## 📡 API Documentation

### **Base URL**: `http://localhost:3001/api`

### **Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | System health status |
| GET | `/weather` | Current weather data |
| GET | `/weather/forecast` | Weather forecasts |
| GET | `/alerts` | Active flood alerts |
| POST | `/reports` | Submit flood reports |
| GET | `/analytics` | System analytics |
| GET | `/emergency-contacts` | Emergency services |

### **Authentication**
```bash
# All API requests require authentication header
Authorization: Bearer <supabase_auth_token>
```

---

## 🗃️ Database Schema

### **Core Tables**
- **states** - Indian states information
- **cities** - Major cities with coordinates
- **rivers** - River systems and monitoring points
- **weather_data** - Real-time weather information
- **flood_alerts** - Alert system data
- **emergency_contacts** - Emergency services
- **evacuation_centers** - Safe location data
- **flood_reports** - User-submitted reports
- **historical_events** - Past flood data
- **users** - User management
- **notifications** - Notification tracking

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### **Development Setup**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
5. Push to the branch (`git push origin feature/AmazingFeature`)
6. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **OpenWeatherMap** for weather data
- **OpenStreetMap** for mapping data
- **Supabase** for backend infrastructure
- **Indian Meteorological Department** for flood data insights
- **National Disaster Management Authority** for emergency protocols

---

## 📞 Support

For support, email support@floodwatch-india.com or join our [Discord community](https://discord.gg/floodwatch-india).

---

<div align="center">

**Made with ❤️ for India's safety and disaster preparedness**

[⭐ Star this repository](https://github.com/2Arnav0/india-flood-watch-now) if you find it helpful!

</div>
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/93d3c375-6e65-41e8-8e90-b18487827189) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
