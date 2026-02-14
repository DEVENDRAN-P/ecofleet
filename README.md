# EcoFleet - Logistics Pulse Copilot

A comprehensive fleet carbon emission tracking and optimization platform for logistics companies.

## 🌱 Overview

EcoFleet helps logistics companies track, analyze, and optimize their fleet's carbon emissions through intelligent insights and data-driven recommendations.

## 🚀 Features

### MVP Features

- **CSV Upload**: Upload fleet trip data via CSV files
- **Manual Entry**: Add individual trips manually
- **Carbon Emission Calculation**: Automatic CO₂ calculation using emission factors
- **Dashboard**: Real-time visualization of fleet emissions
- **AI Insights**: Rule-based intelligent recommendations
- **Optimization Suggestions**: Actionable improvements for fleet efficiency

### Emission Factors

- Diesel: 2.68 kg CO₂/L
- Petrol/Gasoline: 2.31 kg CO₂/L
- LPG: 1.51 kg CO₂/L
- CNG: 2.0 kg CO₂/L
- Hybrid: 1.5 kg CO₂/L
- Electric: 0 kg CO₂/L

## 📁 Project Structure

```
ecofleet/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── firebase.js          # Database configuration (mock)
│   │   ├── services/
│   │   │   ├── emissionCalculation.js  # Core emission logic
│   │   │   └── aiInsights.js           # AI insights engine
│   │   ├── utils/
│   │   │   └── csvParser.js         # CSV parsing utilities
│   │   └── server.js                # Express server entry
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   ├── services/
    │   │   └── api.js               # API client
    │   ├── App.js                   # Main React component
    │   ├── index.js                 # React entry point
    │   └── index.css                # Global styles
    └── package.json
```

## 🛠️ Tech Stack

- **Frontend**: React 18, Recharts, Lucide React
- **Backend**: Node.js, Express
- **Database**: Mock Firebase (easily replaceable with real Firebase)
- **Charts**: Recharts for data visualization

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ installed
- npm or yarn

### Installation

1. **Install Backend Dependencies**

```bash
cd backend
npm install
```

2. **Install Frontend Dependencies**

```bash
cd frontend
npm install
```

### Running the Application

1. **Start the Backend**

```bash
cd backend
npm start
```

Backend runs on http://localhost:3001

2. **Start the Frontend**

```bash
cd frontend
npm start
```

Frontend runs on http://localhost:3000

### CSV Format

Upload CSV files with the following columns:

| Column           | Required | Description                 | Example      |
| ---------------- | -------- | --------------------------- | ------------ |
| vehicle_id       | Yes      | Unique vehicle identifier   | VH001        |
| distance_km      | Yes      | Trip distance in kilometers | 125.5        |
| fuel_used_liters | Yes      | Fuel consumed in liters     | 32.5         |
| load_weight      | No       | Cargo weight in kg          | 5000         |
| route_name       | No       | Route name                  | Delhi-Mumbai |
| fuel_type        | No       | Fuel type (default: diesel) | diesel       |

### Sample CSV Template

```csv
vehicle_id,distance_km,fuel_used_liters,load_weight,route_name,fuel_type
VH001,125.5,32.5,5000,Delhi-Mumbai,diesel
VH002,87.3,22.1,3500,Bangalore-Hyderabad,petrol
```

## 📊 API Endpoints

### Fleet Statistics

- `GET /api/fleet/stats` - Get fleet-wide statistics

### Trips

- `GET /api/trips` - Get all trips
- `POST /api/trips` - Add a single trip
- `POST /api/trips/upload` - Upload CSV file
- `DELETE /api/trips` - Clear all trip data

### Emissions

- `GET /api/emissions/by-vehicle` - Emissions grouped by vehicle
- `GET /api/emissions/by-trip` - Emissions by individual trip
- `GET /api/emissions/trends` - Fuel usage and emission trends

### AI Insights

- `GET /api/insights` - Get AI-generated insights
- `GET /api/optimizations` - Get optimization suggestions

### Utilities

- `GET /api/fuel-types` - Get available fuel types
- `GET /api/csv/template` - Download CSV template
- `POST /api/calculate/emissions` - Calculate emissions without saving

## 🎯 Key Features

### 1. Carbon Emission Tracking

- Real-time CO₂ calculation per trip
- Fleet-wide emission statistics
- Per-vehicle emission analysis

### 2. Intelligent Insights

- Detect high-emission vehicles
- Identify inefficient routes
- Recognize top-performing vehicles
- Sustainability recommendations

### 3. Optimization Suggestions

- Route optimization recommendations
- Vehicle replacement suggestions
- Driver training programs
- Maintenance schedules

### 4. Visual Dashboard

- Emissions by vehicle chart
- Fuel efficiency comparison
- Trend analysis over time
- Recent trips table

## 🔧 Extending the Project

### Adding Real Firebase

Replace the mock database in `backend/src/config/firebase.js` with actual Firebase Firestore integration:

```javascript
const admin = require("firebase-admin");
const serviceAccount = require("./service-account-key.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
```

### Adding IoT Integration

Extend the data ingestion module to accept real-time sensor data from vehicles.

### Adding Maps Integration

Integrate Google Maps API for route visualization and optimization.

## 📝 License

MIT License - Feel free to use for hackathons and learning purposes.

## 🤝 Contributing

This is an MVP implementation. Feel free to extend with:

- Real database integration
- User authentication
- Advanced ML models
- Mobile app
- Real-time IoT data
- Multi-language support

---

Built with 💚 for sustainable logistics
