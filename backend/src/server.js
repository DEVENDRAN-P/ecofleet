// EcoFleet Backend Server
// Main entry point for the Express API

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

// Services
const { db } = require("./config/firebase");
const {
  processTrips,
  calculateEmissions,
  calculateFleetStats,
  getFuelTypes,
} = require("./services/emissionCalculation");
const {
  generateInsights,
  generateOptimizationSuggestions,
  getInsightCategories,
} = require("./services/aiInsights");
const {
  parseCSV,
  processTripData,
  generateSampleCSV,
  getExpectedColumns,
} = require("./utils/csvParser");

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  },
});

// =====================
// API Routes
// =====================

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "ecofleet-backend",
    timestamp: new Date().toISOString(),
  });
});

// Get fleet statistics
app.get("/api/fleet/stats", async (req, res) => {
  try {
    const stats = await db.getFleetStats();
    const trips = await db.getTrips();
    const vehicleEmissions = await db.getEmissionsByVehicle();

    // Calculate additional stats
    const avgEmissionsPerKm =
      stats.totalDistance > 0
        ? Math.round((stats.totalEmissions / stats.totalDistance) * 100) / 100
        : 0;

    const avgFuelEfficiency =
      stats.totalFuelUsed > 0
        ? Math.round((stats.totalDistance / stats.totalFuelUsed) * 100) / 100
        : 0;

    res.json({
      ...stats,
      averageEmissionsPerKm: avgEmissionsPerKm,
      averageFuelEfficiency: avgFuelEfficiency,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all trips
app.get("/api/trips", async (req, res) => {
  try {
    const trips = await db.getEmissionsByTrip();
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single trip
app.get("/api/trips/:id", async (req, res) => {
  try {
    const trips = await db.getTrips();
    const trip = trips.find((t) => t.id === req.params.id);

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add single trip manually
app.post("/api/trips", async (req, res) => {
  try {
    const tripData = req.body;

    // Calculate emissions
    const emissions = calculateEmissions(tripData);

    const trip = {
      vehicle_id: tripData.vehicle_id,
      distance_km: parseFloat(tripData.distance_km) || 0,
      fuel_used_liters: parseFloat(tripData.fuel_used_liters) || 0,
      load_weight: parseFloat(tripData.load_weight) || 0,
      route_name: tripData.route_name || "Manual Entry",
      fuel_type: tripData.fuel_type || "diesel",
      emissions_kg: emissions,
    };

    const newTrip = await db.addTrip(trip);
    res.status(201).json(newTrip);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Upload CSV file
app.post("/api/trips/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const csvText = req.file.buffer.toString("utf-8");
    const parsedData = parseCSV(csvText);
    const processedTrips = processTripData(parsedData);

    // Calculate emissions for all trips
    const tripsWithEmissions = processTrips(processedTrips);

    const newTrips = await db.addTripsFromCSV(tripsWithEmissions);

    res.status(201).json({
      message: `Successfully uploaded ${newTrips.length} trips`,
      trips: newTrips,
      summary: calculateFleetStats(newTrips),
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Clear all data
app.delete("/api/trips", async (req, res) => {
  try {
    await db.clearAllData();
    res.json({ message: "All trip data cleared" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get emissions by vehicle
app.get("/api/emissions/by-vehicle", async (req, res) => {
  try {
    const vehicleEmissions = await db.getEmissionsByVehicle();
    res.json(vehicleEmissions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get emissions by trip
app.get("/api/emissions/by-trip", async (req, res) => {
  try {
    const trips = await db.getEmissionsByTrip();
    res.json(trips);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get fuel usage trends
app.get("/api/emissions/trends", async (req, res) => {
  try {
    const trends = await db.getFuelUsageTrends();
    res.json(trends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get AI insights
app.get("/api/insights", async (req, res) => {
  try {
    const trips = await db.getTrips();
    const fleetStats = await db.getFleetStats();
    const vehicleEmissions = await db.getEmissionsByVehicle();

    const insights = generateInsights(trips, fleetStats, vehicleEmissions);
    res.json(insights);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get optimization suggestions
app.get("/api/optimizations", async (req, res) => {
  try {
    const trips = await db.getTrips();
    const fleetStats = await db.getFleetStats();
    const vehicleEmissions = await db.getEmissionsByVehicle();

    const suggestions = generateOptimizationSuggestions({
      trips,
      fleetStats,
      vehicleEmissions,
    });
    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get fuel types
app.get("/api/fuel-types", (req, res) => {
  try {
    const fuelTypes = getFuelTypes();
    res.json(fuelTypes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get CSV template
app.get("/api/csv/template", (req, res) => {
  try {
    const template = generateSampleCSV();
    const columns = getExpectedColumns();

    res.json({
      template,
      columns,
      description: "Download this template and fill in your fleet data",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Calculate emissions for provided data (without saving)
app.post("/api/calculate/emissions", (req, res) => {
  try {
    const tripData = req.body;

    if (Array.isArray(tripData)) {
      const results = tripData.map((trip) => ({
        ...trip,
        emissions_kg: calculateEmissions(trip),
        emissions_per_km:
          Math.round(
            (calculateEmissions(trip) / (parseFloat(trip.distance_km) || 1)) *
              100,
          ) / 100,
      }));
      res.json(results);
    } else {
      const emissions = calculateEmissions(tripData);
      res.json({
        ...tripData,
        emissions_kg: emissions,
        emissions_per_km:
          Math.round(
            (emissions / (parseFloat(tripData.distance_km) || 1)) * 100,
          ) / 100,
      });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚗 EcoFleet Backend running on http://localhost:${PORT}`);
  console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
});

module.exports = app;
