// Carbon Emission Calculation Engine
// Core logic for calculating vehicle emissions

// Emission factors (kg CO2 per liter of fuel)
const EMISSION_FACTORS = {
  diesel: 2.68,
  petrol: 2.31,
  gasoline: 2.31,
  lpg: 1.51,
  cng: 2.0,
  electric: 0.0, // No direct emissions
  hybrid: 1.5,
};

// Default emission factor for unknown fuel types
const DEFAULT_EMISSION_FACTOR = 2.68;

/**
 * Calculate CO2 emissions for a trip
 * @param {Object} tripData - Trip data object
 * @param {number} tripData.fuel_used_liters - Amount of fuel consumed in liters
 * @param {string} tripData.fuel_type - Type of fuel (optional, defaults to diesel)
 * @returns {number} - CO2 emissions in kg
 */
function calculateEmissions(tripData) {
  const fuelUsed = parseFloat(tripData.fuel_used_liters) || 0;
  const fuelType = (tripData.fuel_type || "diesel").toLowerCase();

  const emissionFactor = EMISSION_FACTORS[fuelType] || DEFAULT_EMISSION_FACTOR;

  // CO2 = fuel_used × emission_factor
  const emissions = fuelUsed * emissionFactor;

  return Math.round(emissions * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate emissions per kilometer
 * @param {Object} tripData - Trip data object
 * @returns {number} - Emissions per km
 */
function calculateEmissionsPerKm(tripData) {
  const distance = parseFloat(tripData.distance_km) || 1; // Avoid division by zero
  const emissions = calculateEmissions(tripData);

  return Math.round((emissions / distance) * 100) / 100;
}

/**
 * Calculate fuel efficiency (km per liter)
 * @param {Object} tripData - Trip data object
 * @returns {number} - Km per liter
 */
function calculateFuelEfficiency(tripData) {
  const distance = parseFloat(tripData.distance_km) || 0;
  const fuelUsed = parseFloat(tripData.fuel_used_liters) || 1; // Avoid division by zero

  return Math.round((distance / fuelUsed) * 100) / 100;
}

/**
 * Process multiple trips and add emissions data
 * @param {Array} trips - Array of trip objects
 * @returns {Array} - Processed trips with emissions data
 */
function processTrips(trips) {
  return trips.map((trip) => {
    const emissions = calculateEmissions(trip);
    const emissionsPerKm = calculateEmissionsPerKm(trip);
    const fuelEfficiency = calculateFuelEfficiency(trip);

    return {
      ...trip,
      emissions_kg: emissions,
      emissions_per_km: emissionsPerKm,
      fuel_efficiency_kmpl: fuelEfficiency,
      fuel_type: trip.fuel_type || "diesel",
    };
  });
}

/**
 * Get emission factor for a fuel type
 * @param {string} fuelType - Type of fuel
 * @returns {number} - Emission factor
 */
function getEmissionFactor(fuelType) {
  return (
    EMISSION_FACTORS[(fuelType || "diesel").toLowerCase()] ||
    DEFAULT_EMISSION_FACTOR
  );
}

/**
 * Get all available fuel types
 * @returns {Array} - Array of fuel type objects
 */
function getFuelTypes() {
  return Object.entries(EMISSION_FACTORS).map(([type, factor]) => ({
    type,
    factor,
    description: getFuelDescription(type),
  }));
}

/**
 * Get description for fuel type
 * @param {string} fuelType - Type of fuel
 * @returns {string} - Description
 */
function getFuelDescription(fuelType) {
  const descriptions = {
    diesel: "Diesel fuel",
    petrol: "Petroleum gasoline",
    gasoline: "Gasoline",
    lpg: "Liquefied Petroleum Gas",
    cng: "Compressed Natural Gas",
    electric: "Electric vehicle (no direct emissions)",
    hybrid: "Hybrid vehicle",
  };
  return descriptions[fuelType] || "Unknown fuel type";
}

/**
 * Calculate fleet-wide statistics
 * @param {Array} trips - Array of trip objects
 * @returns {Object} - Fleet statistics
 */
function calculateFleetStats(trips) {
  const processedTrips = processTrips(trips);

  const totalEmissions = processedTrips.reduce(
    (sum, trip) => sum + trip.emissions_kg,
    0,
  );
  const totalFuelUsed = processedTrips.reduce(
    (sum, trip) => sum + (parseFloat(trip.fuel_used_liters) || 0),
    0,
  );
  const totalDistance = processedTrips.reduce(
    (sum, trip) => sum + (parseFloat(trip.distance_km) || 0),
    0,
  );

  return {
    totalEmissions: Math.round(totalEmissions * 100) / 100,
    totalFuelUsed: Math.round(totalFuelUsed * 100) / 100,
    totalDistance: Math.round(totalDistance * 100) / 100,
    tripCount: trips.length,
    averageEmissionsPerTrip:
      trips.length > 0
        ? Math.round((totalEmissions / trips.length) * 100) / 100
        : 0,
    averageFuelEfficiency:
      totalFuelUsed > 0
        ? Math.round((totalDistance / totalFuelUsed) * 100) / 100
        : 0,
  };
}

module.exports = {
  calculateEmissions,
  calculateEmissionsPerKm,
  calculateFuelEfficiency,
  processTrips,
  getEmissionFactor,
  getFuelTypes,
  calculateFleetStats,
  EMISSION_FACTORS,
};
