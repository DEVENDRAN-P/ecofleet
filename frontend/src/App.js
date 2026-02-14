import React, { useState, useEffect, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import {
  Truck,
  CloudFog,
  Fuel,
  TrendingUp,
  Upload,
  Plus,
  RefreshCw,
  AlertTriangle,
  Lightbulb,
  TrendingDown,
  X,
  Download,
  ChevronRight,
  Map as MapIcon,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import * as api from "./services/api";

// =====================
// Component: StatCard
// =====================
function StatCard({ icon, iconColor, label, value, unit }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconColor}`}>{icon}</div>
      <div className="stat-content">
        <div className="stat-label">{label}</div>
        <div className="stat-value">
          {typeof value === "number" ? value.toLocaleString() : value}
          {unit && <span className="stat-unit"> {unit}</span>}
        </div>
      </div>
    </div>
  );
}

// =====================
// Component: EmissionsChart
// =====================
function EmissionsChart({ data }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Emissions by Vehicle</h3>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="vehicle_id" stroke="#6b7280" fontSize={12} />
          <YAxis
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => `${value}kg`}
          />
          <Tooltip
            formatter={(value) => [`${value} kg`, "CO₂ Emissions"]}
            contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
          />
          <Bar dataKey="totalEmissions" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// =====================
// Component: FuelEfficiencyChart
// =====================
function FuelEfficiencyChart({ data }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Fuel Efficiency by Vehicle</h3>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            type="number"
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => `${value} km/L`}
          />
          <YAxis
            dataKey="vehicle_id"
            type="category"
            stroke="#6b7280"
            fontSize={12}
            width={80}
          />
          <Tooltip
            formatter={(value) => [`${value} km/L`, "Fuel Efficiency"]}
            contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
          />
          <Bar dataKey="fuelEfficiency" fill="#3b82f6" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// =====================
// Component: FuelTrendsChart
// =====================
function FuelTrendsChart({ data }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Fuel Usage & Emissions Trends</h3>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#6b7280" fontSize={12} />
          <YAxis
            yAxisId="left"
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => `${value}L`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#10b981"
            fontSize={12}
            tickFormatter={(value) => `${value}kg`}
          />
          <Tooltip
            contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="totalFuel"
            stroke="#f59e0b"
            strokeWidth={2}
            name="Fuel (L)"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="totalEmissions"
            stroke="#10b981"
            strokeWidth={2}
            name="CO₂ (kg)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// =====================
// Component: TripTable
// =====================
function TripTable({ trips }) {
  if (trips.length === 0) {
    return (
      <div className="empty-state">
        <Truck className="empty-state-icon" />
        <h4 className="empty-state-title">No trips recorded</h4>
        <p>Upload trip data to see your fleet's trips</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Route</th>
            <th>Distance</th>
            <th>Fuel Used</th>
            <th>Emissions</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {trips.slice(0, 10).map((trip) => (
            <tr key={trip.id}>
              <td>
                <span className="badge badge-gray">{trip.vehicle_id}</span>
              </td>
              <td>{trip.route_name}</td>
              <td>{trip.distance_km} km</td>
              <td>{trip.fuel_used_liters} L</td>
              <td>
                <span className="badge badge-warning">
                  {trip.emissions_kg} kg CO₂
                </span>
              </td>
              <td>{new Date(trip.date).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {trips.length > 10 && (
        <div style={{ textAlign: "center", padding: "1rem", color: "#6b7280" }}>
          Showing 10 of {trips.length} trips
        </div>
      )}
    </div>
  );
}

// =====================
// Component: InsightsPanel
// =====================
function InsightsPanel({ insights }) {
  if (insights.length === 0) {
    return (
      <div className="empty-state">
        <Lightbulb className="empty-state-icon" />
        <h4 className="empty-state-title">No insights yet</h4>
        <p>Add trip data to generate AI-powered insights</p>
      </div>
    );
  }

  const getIcon = (type) => {
    switch (type) {
      case "warning":
        return <AlertTriangle size={20} color="#f59e0b" />;
      case "success":
        return <TrendingUp size={20} color="#22c55e" />;
      case "suggestion":
        return <Lightbulb size={20} color="#3b82f6" />;
      default:
        return <AlertTriangle size={20} color="#6b7280" />;
    }
  };

  return (
    <div>
      {insights.map((insight) => (
        <div key={insight.id} className={`insight-card ${insight.type}`}>
          <div className="insight-icon">{getIcon(insight.type)}</div>
          <div className="insight-content">
            <div className="insight-title">{insight.title}</div>
            <div className="insight-message">{insight.message}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// =====================
// Component: OptimizationsPanel
// =====================
function OptimizationsPanel({ optimizations }) {
  if (optimizations.length === 0) {
    return (
      <div className="empty-state">
        <Lightbulb className="empty-state-icon" />
        <h4 className="empty-state-title">No suggestions yet</h4>
        <p>Add trip data to get optimization recommendations</p>
      </div>
    );
  }

  const getImpactColor = (impact) => {
    switch (impact) {
      case "high":
        return "badge-success";
      case "medium":
        return "badge-warning";
      default:
        return "badge-gray";
    }
  };

  return (
    <div>
      {optimizations.map((opt) => (
        <div key={opt.id} className="card" style={{ marginBottom: "0.75rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            <div>
              <h4
                style={{
                  fontSize: "1rem",
                  fontWeight: "600",
                  marginBottom: "0.5rem",
                }}
              >
                {opt.title}
              </h4>
              <p
                style={{
                  fontSize: "0.875rem",
                  color: "#6b7280",
                  marginBottom: "0.75rem",
                }}
              >
                {opt.description}
              </p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <span className={`badge ${getImpactColor(opt.impact)}`}>
                  Impact: {opt.impact}
                </span>
                <span className="badge badge-gray">Effort: {opt.effort}</span>
              </div>
            </div>
            <ChevronRight size={20} color="#9ca3af" />
          </div>
        </div>
      ))}
    </div>
  );
}

// =====================
// Component: FleetMap
// =====================
// Fix for default marker icons in Leaflet with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom truck icon
const truckIcon = new L.Icon({
  iconUrl:
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzEzYjM3NyI+PHBhdGggZD0iTTIgM2gxNnYxMEgyeiIvPjxwYXRoIGQ9Ik0xOCAzaDF2MTBIMnoiLz48cGF0aCBkPSJNNC41IDdoMTB2OEg0LjV6Ii8+PHBhdGggZD0iTTIyIDE1aC0zVjdoM3Yyem0zLTJoLTN2LTNoM3YyeiIvPjwvc3ZnPg==",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// Sample route coordinates (simulating real-world routes)
const sampleRoutes = [
  {
    id: 1,
    name: "Delhi - Mumbai",
    start: [19.076, 72.8777],
    end: [28.6139, 77.209],
    color: "#10b981",
  },
  {
    id: 2,
    name: "Bangalore - Chennai",
    start: [12.9716, 77.5946],
    end: [13.0827, 80.2707],
    color: "#3b82f6",
  },
  {
    id: 3,
    name: "Kolkata - Hyderabad",
    start: [22.5726, 88.3639],
    end: [17.385, 78.4867],
    color: "#f59e0b",
  },
  {
    id: 4,
    name: "Pune - Ahmedabad",
    start: [18.5204, 73.8567],
    end: [23.0225, 72.5714],
    color: "#ef4444",
  },
];

// Vehicle positions on routes
const getVehiclePosition = (route, progress) => {
  const [lat1, lng1] = route.start;
  const [lat2, lng2] = route.end;
  return [lat1 + (lat2 - lat1) * progress, lng1 + (lng2 - lng1) * progress];
};

function MapController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 5);
    }
  }, [center, map]);
  return null;
}

function FleetMap({ trips }) {
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [vehiclePositions, setVehiclePositions] = useState({});
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]); // Center of India

  useEffect(() => {
    const positions = {};
    sampleRoutes.forEach((route) => {
      const progress = Math.random() * 0.8 + 0.1;
      positions[route.id] = getVehiclePosition(route, progress);
    });
    setVehiclePositions(positions);
  }, []);

  // Create route lines from trips if available
  const routeLines =
    trips.length > 0
      ? trips.slice(0, 5).map((trip, index) => ({
          id: `trip-${index}`,
          name: trip.route_name || `Trip ${index + 1}`,
          start: [trip.start_lat || 19.076, trip.start_lng || 72.8777],
          end: [trip.end_lat || 28.6139, trip.end_lng || 77.209],
          color: ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"][
            index % 5
          ],
        }))
      : sampleRoutes;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">
          <MapIcon size={18} style={{ marginRight: "0.5rem" }} />
          Fleet Tracking Map
        </h3>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {routeLines.map((route) => (
            <button
              key={route.id}
              className={`badge ${selectedRoute === route.id ? "badge-primary" : "badge-gray"}`}
              style={{ cursor: "pointer", border: "none" }}
              onClick={() => {
                setSelectedRoute(selectedRoute === route.id ? null : route.id);
                if (selectedRoute !== route.id) {
                  const midLat = (route.start[0] + route.end[0]) / 2;
                  const midLng = (route.start[1] + route.end[1]) / 2;
                  setMapCenter([midLat, midLng]);
                }
              }}
            >
              {route.name}
            </button>
          ))}
        </div>
      </div>
      <div className="map-container">
        <MapContainer
          center={mapCenter}
          zoom={5}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapController center={mapCenter} />
          {routeLines.map((route) => (
            <React.Fragment key={route.id}>
              <Marker position={route.start}>
                <Popup>Start: {route.name}</Popup>
              </Marker>
              <Marker position={route.end}>
                <Popup>End: {route.name}</Popup>
              </Marker>
              <Polyline
                positions={[route.start, route.end]}
                color={route.color}
                weight={3}
                opacity={0.7}
                dashArray={selectedRoute === route.id ? null : "10, 10"}
              />
              {vehiclePositions[route.id] && (
                <Marker position={vehiclePositions[route.id]} icon={truckIcon}>
                  <Popup>
                    <strong>{route.name}</strong>
                    <br />
                    Vehicle in transit
                  </Popup>
                </Marker>
              )}
            </React.Fragment>
          ))}
        </MapContainer>
      </div>
      <div className="map-legend">
        <div className="legend-item">
          <span
            className="legend-marker"
            style={{ background: "#10b981" }}
          ></span>
          Low Emissions Route
        </div>
        <div className="legend-item">
          <span
            className="legend-marker"
            style={{ background: "#f59e0b" }}
          ></span>
          Medium Emissions Route
        </div>
        <div className="legend-item">
          <span
            className="legend-marker"
            style={{ background: "#ef4444" }}
          ></span>
          High Emissions Route
        </div>
        <div className="legend-item">
          <span
            className="legend-marker"
            style={{ background: "#3b82f6" }}
          ></span>
          Truck Location
        </div>
      </div>
    </div>
  );
}

// =====================
// Component: UploadModal
// =====================
function UploadModal({ isOpen, onClose, onUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith(".csv")) {
      setSelectedFile(file);
    } else {
      setMessage({ type: "danger", text: "Please upload a CSV file" });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setMessage(null);

    try {
      const response = await api.uploadTripsCSV(selectedFile);
      setMessage({
        type: "success",
        text: `Successfully uploaded ${response.data.trips.length} trips!`,
      });
      setTimeout(() => {
        onUpload(response.data);
        setSelectedFile(null);
        setMessage(null);
        onClose();
      }, 1500);
    } catch (error) {
      setMessage({
        type: "danger",
        text: error.response?.data?.error || "Upload failed",
      });
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Upload Trip Data</h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="modal-body">
          {message && (
            <div className={`alert alert-${message.type}`}>{message.text}</div>
          )}

          <div
            className={`upload-area ${isDragging ? "dragging" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById("csvInput").click()}
          >
            <Upload className="upload-icon" />
            {selectedFile ? (
              <>
                <p className="upload-text">
                  <strong>{selectedFile.name}</strong>
                </p>
                <p className="upload-hint">Click to change file</p>
              </>
            ) : (
              <>
                <p className="upload-text">Drag & drop your CSV file here</p>
                <p className="upload-hint">or click to browse</p>
              </>
            )}
          </div>
          <input
            id="csvInput"
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

          <div style={{ marginTop: "1.5rem" }}>
            <button
              type="button"
              onClick={() => {
                api.getCSVTemplate().then((r) => {
                  const blob = new Blob([r.data.template], {
                    type: "text/csv",
                  });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "trip_template.csv";
                  a.click();
                });
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                color: "#10b981",
                fontSize: "0.875rem",
              }}
            >
              <Download size={16} />
              Download CSV Template
            </button>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
          >
            {uploading ? "Uploading..." : "Upload Data"}
          </button>
        </div>
      </div>
    </div>
  );
}

// =====================
// Component: AddTripModal
// =====================
function AddTripModal({ isOpen, onClose, onAdd }) {
  const [formData, setFormData] = useState({
    vehicle_id: "",
    distance_km: "",
    fuel_used_liters: "",
    load_weight: "",
    route_name: "",
    fuel_type: "diesel",
  });
  const [fuelTypes, setFuelTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (isOpen) {
      api.getFuelTypes().then((r) => setFuelTypes(r.data));
    }
  }, [isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const response = await api.addTrip(formData);
      setMessage({ type: "success", text: "Trip added successfully!" });
      setTimeout(() => {
        onAdd(response.data);
        setFormData({
          vehicle_id: "",
          distance_km: "",
          fuel_used_liters: "",
          load_weight: "",
          route_name: "",
          fuel_type: "diesel",
        });
        setMessage(null);
        onClose();
      }, 1000);
    } catch (error) {
      setMessage({
        type: "danger",
        text: error.response?.data?.error || "Failed to add trip",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Add Trip Manually</h3>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {message && (
              <div className={`alert alert-${message.type}`}>
                {message.text}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Vehicle ID *</label>
              <input
                type="text"
                name="vehicle_id"
                className="form-input"
                value={formData.vehicle_id}
                onChange={handleChange}
                placeholder="e.g., VH001"
                required
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div className="form-group">
                <label className="form-label">Distance (km) *</label>
                <input
                  type="number"
                  name="distance_km"
                  className="form-input"
                  value={formData.distance_km}
                  onChange={handleChange}
                  placeholder="e.g., 125.5"
                  step="0.1"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Fuel Used (L) *</label>
                <input
                  type="number"
                  name="fuel_used_liters"
                  className="form-input"
                  value={formData.fuel_used_liters}
                  onChange={handleChange}
                  placeholder="e.g., 32.5"
                  step="0.1"
                  min="0"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Fuel Type</label>
              <select
                name="fuel_type"
                className="form-select"
                value={formData.fuel_type}
                onChange={handleChange}
              >
                {fuelTypes.map((ft) => (
                  <option key={ft.type} value={ft.type}>
                    {ft.type} ({ft.factor} kg CO₂/L)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Route Name</label>
              <input
                type="text"
                name="route_name"
                className="form-input"
                value={formData.route_name}
                onChange={handleChange}
                placeholder="e.g., Delhi-Mumbai"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Load Weight (kg)</label>
              <input
                type="number"
                name="load_weight"
                className="form-input"
                value={formData.load_weight}
                onChange={handleChange}
                placeholder="e.g., 5000"
                min="0"
              />
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Adding..." : "Add Trip"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =====================
// Main Component: App
// =====================
function App() {
  const [stats, setStats] = useState(null);
  const [trips, setTrips] = useState([]);
  const [vehicleEmissions, setVehicleEmissions] = useState([]);
  const [trends, setTrends] = useState([]);
  const [insights, setInsights] = useState([]);
  const [optimizations, setOptimizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [addTripModalOpen, setAddTripModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, tripsRes, vehicleRes, trendsRes, insightsRes, optRes] =
        await Promise.all([
          api.getFleetStats(),
          api.getEmissionsByTrip(),
          api.getEmissionsByVehicle(),
          api.getFuelUsageTrends(),
          api.getInsights(),
          api.getOptimizations(),
        ]);

      setStats(statsRes.data);
      setTrips(tripsRes.data);
      setVehicleEmissions(
        vehicleRes.data.map((v) => ({
          ...v,
          fuelEfficiency: v.totalDistance / (v.totalFuelUsed || 1),
        })),
      );
      setTrends(trendsRes.data);
      setInsights(insightsRes.data);
      setOptimizations(optRes.data);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDataUploaded = (data) => {
    loadData();
  };

  const handleTripAdded = (trip) => {
    loadData();
  };

  const handleClearData = async () => {
    if (window.confirm("Are you sure you want to clear all trip data?")) {
      try {
        await api.clearAllTrips();
        loadData();
      } catch (error) {
        console.error("Failed to clear data:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="app">
        <header className="app-header">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">
                <Truck size={24} />
              </div>
              EcoFleet
            </div>
          </div>
        </header>
        <main className="main-content">
          <div className="loading">
            <div className="spinner"></div>
            Loading dashboard...
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">
              <Truck size={24} />
            </div>
            EcoFleet
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button className="btn btn-outline" onClick={loadData}>
              <RefreshCw size={16} />
              Refresh
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setAddTripModalOpen(true)}
            >
              <Plus size={16} />
              Add Trip
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setUploadModalOpen(true)}
            >
              <Upload size={16} />
              Upload CSV
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard
            icon={<CloudFog size={24} />}
            iconColor="green"
            label="Total Emissions"
            value={stats?.totalEmissions || 0}
            unit="kg CO₂"
          />
          <StatCard
            icon={<Fuel size={24} />}
            iconColor="orange"
            label="Total Fuel Used"
            value={stats?.totalFuelUsed || 0}
            unit="liters"
          />
          <StatCard
            icon={<Truck size={24} />}
            iconColor="blue"
            label="Total Distance"
            value={stats?.totalDistance || 0}
            unit="km"
          />
          <StatCard
            icon={<TrendingUp size={24} />}
            iconColor="green"
            label="Fuel Efficiency"
            value={stats?.averageFuelEfficiency || 0}
            unit="km/L"
          />
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={`tab ${activeTab === "trips" ? "active" : ""}`}
            onClick={() => setActiveTab("trips")}
          >
            Trips
          </button>
          <button
            className={`tab ${activeTab === "insights" ? "active" : ""}`}
            onClick={() => setActiveTab("insights")}
          >
            AI Insights
          </button>
          <button
            className={`tab ${activeTab === "optimizations" ? "active" : ""}`}
            onClick={() => setActiveTab("optimizations")}
          >
            Optimizations
          </button>
          <button
            className={`tab ${activeTab === "map" ? "active" : ""}`}
            onClick={() => setActiveTab("map")}
          >
            <MapIcon size={16} style={{ marginRight: "0.5rem" }} />
            Map
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="dashboard-grid">
            <div className="col-6">
              <EmissionsChart data={vehicleEmissions} />
            </div>
            <div className="col-6">
              <FuelEfficiencyChart data={vehicleEmissions} />
            </div>
            <div className="col-12">
              <FuelTrendsChart data={trends} />
            </div>
          </div>
        )}

        {/* Trips Tab */}
        {activeTab === "trips" && (
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Recent Trips</h3>
              {trips.length > 0 && (
                <button
                  className="btn btn-sm btn-outline"
                  onClick={handleClearData}
                >
                  Clear All Data
                </button>
              )}
            </div>
            <TripTable trips={trips} />
          </div>
        )}

        {/* Insights Tab */}
        {activeTab === "insights" && (
          <div className="dashboard-grid">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    <Lightbulb size={18} style={{ marginRight: "0.5rem" }} />
                    AI-Powered Insights
                  </h3>
                </div>
                <InsightsPanel insights={insights} />
              </div>
            </div>
          </div>
        )}

        {/* Optimizations Tab */}
        {activeTab === "optimizations" && (
          <div className="dashboard-grid">
            <div className="col-12">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">
                    <TrendingDown size={18} style={{ marginRight: "0.5rem" }} />
                    Optimization Recommendations
                  </h3>
                </div>
                <OptimizationsPanel optimizations={optimizations} />
              </div>
            </div>
          </div>
        )}

        {/* Map Tab */}
        {activeTab === "map" && (
          <div className="dashboard-grid">
            <div className="col-12">
              <FleetMap trips={trips} />
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUpload={handleDataUploaded}
      />

      <AddTripModal
        isOpen={addTripModalOpen}
        onClose={() => setAddTripModalOpen(false)}
        onAdd={handleTripAdded}
      />
    </div>
  );
}

export default App;
