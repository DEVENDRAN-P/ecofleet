// Firebase configuration
// For development, we'll use a mock database for demonstration
// In production, replace with actual Firebase credentials

const mockDatabase = {
  trips: [],
  vehicles: {},
  insights: [],
  fleetStats: {
    totalEmissions: 0,
    totalFuelUsed: 0,
    totalDistance: 0,
    tripCount: 0,
  },
};

class MockFirebaseDB {
  constructor() {
    this.data = { ...mockDatabase };
  }

  async getTrips() {
    return [...this.data.trips];
  }

  async addTrip(trip) {
    const newTrip = {
      ...trip,
      id: `trip_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.data.trips.push(newTrip);
    this.updateFleetStats();
    return newTrip;
  }

  async addTripsFromCSV(trips) {
    const newTrips = trips.map((trip, index) => ({
      ...trip,
      id: `trip_${Date.now()}_${index}`,
      createdAt: new Date().toISOString(),
    }));
    this.data.trips.push(...newTrips);
    this.updateFleetStats();
    return newTrips;
  }

  async getFleetStats() {
    return { ...this.data.fleetStats };
  }

  async getEmissionsByVehicle() {
    const vehicleEmissions = {};
    this.data.trips.forEach((trip) => {
      if (!vehicleEmissions[trip.vehicle_id]) {
        vehicleEmissions[trip.vehicle_id] = {
          vehicle_id: trip.vehicle_id,
          totalEmissions: 0,
          totalDistance: 0,
          totalFuelUsed: 0,
          tripCount: 0,
        };
      }
      vehicleEmissions[trip.vehicle_id].totalEmissions +=
        trip.emissions_kg || 0;
      vehicleEmissions[trip.vehicle_id].totalDistance +=
        parseFloat(trip.distance_km) || 0;
      vehicleEmissions[trip.vehicle_id].totalFuelUsed +=
        parseFloat(trip.fuel_used_liters) || 0;
      vehicleEmissions[trip.vehicle_id].tripCount += 1;
    });
    return Object.values(vehicleEmissions);
  }

  async getEmissionsByTrip() {
    return this.data.trips.map((trip) => ({
      id: trip.id,
      vehicle_id: trip.vehicle_id,
      route_name: trip.route_name,
      distance_km: trip.distance_km,
      fuel_used_liters: trip.fuel_used_liters,
      emissions_kg: trip.emissions_kg,
      date: trip.createdAt,
    }));
  }

  async getFuelUsageTrends() {
    const trends = {};
    this.data.trips.forEach((trip) => {
      const date = trip.createdAt.split("T")[0];
      if (!trends[date]) {
        trends[date] = { date, totalFuel: 0, totalEmissions: 0 };
      }
      trends[date].totalFuel += parseFloat(trip.fuel_used_liters) || 0;
      trends[date].totalEmissions += trip.emissions_kg || 0;
    });
    return Object.values(trends).sort(
      (a, b) => new Date(a.date) - new Date(b.date),
    );
  }

  updateFleetStats() {
    let totalEmissions = 0;
    let totalFuelUsed = 0;
    let totalDistance = 0;

    this.data.trips.forEach((trip) => {
      totalEmissions += trip.emissions_kg || 0;
      totalFuelUsed += parseFloat(trip.fuel_used_liters) || 0;
      totalDistance += parseFloat(trip.distance_km) || 0;
    });

    this.data.fleetStats = {
      totalEmissions,
      totalFuelUsed,
      totalDistance,
      tripCount: this.data.trips.length,
    };
  }

  async clearAllData() {
    this.data = {
      trips: [],
      vehicles: {},
      insights: [],
      fleetStats: {
        totalEmissions: 0,
        totalFuelUsed: 0,
        totalDistance: 0,
        tripCount: 0,
      },
    };
  }
}

// Singleton instance
const db = new MockFirebaseDB();

module.exports = { db };
