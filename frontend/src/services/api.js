// EcoFleet API Service
import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://your-backend-url.com/api"
    : "http://localhost:3001/api");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Fleet Statistics
export const getFleetStats = () => api.get("/fleet/stats");

// Trips
export const getTrips = () => api.get("/trips");
export const getTrip = (id) => api.get(`/trips/${id}`);
export const addTrip = (tripData) => api.post("/trips", tripData);
export const uploadTripsCSV = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/trips/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const clearAllTrips = () => api.delete("/trips");

// Emissions
export const getEmissionsByVehicle = () => api.get("/emissions/by-vehicle");
export const getEmissionsByTrip = () => api.get("/emissions/by-trip");
export const getFuelUsageTrends = () => api.get("/emissions/trends");

// Insights & Optimizations
export const getInsights = () => api.get("/insights");
export const getOptimizations = () => api.get("/optimizations");

// Utilities
export const getFuelTypes = () => api.get("/fuel-types");
export const getCSVTemplate = () => api.get("/csv/template");
export const calculateEmissions = (tripData) =>
  api.post("/calculate/emissions", tripData);

// Health check
export const healthCheck = () => api.get("/health");

export default api;
