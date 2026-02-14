// AI Insights Service
// Rule-based intelligence for fleet optimization

/**
 * Threshold constants for insights generation
 */
const THRESHOLDS = {
  highEmissionPerKm: 0.5, // kg CO2 per km (above average)
  lowFuelEfficiency: 5, // km per liter (below this is inefficient)
  highIdleTime: 30, // minutes (if we had idle time data)
  highFuelConsumption: 100, // liters per trip
  longDistance: 500, // km per trip
  emissionIncreaseThreshold: 0.1, // 10% increase from average
};

/**
 * Generate insights based on fleet data
 * @param {Array} trips - Array of trip objects
 * @param {Object} fleetStats - Fleet statistics object
 * @param {Array} vehicleEmissions - Emissions grouped by vehicle
 * @returns {Array} - Array of insights
 */
function generateInsights(trips, fleetStats, vehicleEmissions) {
  const insights = [];

  if (trips.length === 0) {
    return [
      {
        id: "no_data",
        type: "info",
        category: "data",
        title: "No Trip Data",
        message: "Upload trip data to generate insights and recommendations.",
        priority: "low",
      },
    ];
  }

  // Calculate average metrics
  const avgEmissionsPerKm =
    fleetStats.totalDistance > 0
      ? fleetStats.totalEmissions / fleetStats.totalDistance
      : 0;

  const avgFuelEfficiency =
    fleetStats.totalFuelUsed > 0
      ? fleetStats.totalDistance / fleetStats.totalFuelUsed
      : 0;

  // 1. High emission vehicles
  const highEmissionVehicles = vehicleEmissions.filter(
    (v) => v.totalEmissions / (v.totalDistance || 1) > avgEmissionsPerKm * 1.2,
  );

  highEmissionVehicles.forEach((vehicle) => {
    insights.push({
      id: `high_emission_${vehicle.vehicle_id}`,
      type: "warning",
      category: "efficiency",
      title: `High Emission Vehicle: ${vehicle.vehicle_id}`,
      message: `Vehicle ${vehicle.vehicle_id} has above-average emissions (${Math.round((vehicle.totalEmissions / (vehicle.totalDistance || 1)) * 100) / 100} kg/km vs ${Math.round(avgEmissionsPerKm * 100) / 100} kg/km average). Consider maintenance or replacement.`,
      priority: "high",
      vehicle_id: vehicle.vehicle_id,
      metric: "emissions",
    });
  });

  // 2. Inefficient vehicles
  const inefficientVehicles = vehicleEmissions.filter((v) => {
    const efficiency = v.totalDistance / (v.totalFuelUsed || 1);
    return efficiency < avgFuelEfficiency * 0.8;
  });

  inefficientVehicles.forEach((vehicle) => {
    const efficiency = vehicle.totalDistance / (vehicle.totalFuelUsed || 1);
    insights.push({
      id: `inefficient_${vehicle.vehicle_id}`,
      type: "warning",
      category: "fuel_efficiency",
      title: `Low Fuel Efficiency: ${vehicle.vehicle_id}`,
      message: `Vehicle ${vehicle.vehicle_id} has ${Math.round(efficiency * 100) / 100} km/L efficiency (below fleet average of ${Math.round(avgFuelEfficiency * 100) / 100} km/L). Check engine condition and driving patterns.`,
      priority: "medium",
      vehicle_id: vehicle.vehicle_id,
      metric: "fuel_efficiency",
    });
  });

  // 3. Long trips with high emissions
  const longHighEmissionTrips = trips.filter((trip) => {
    const distance = parseFloat(trip.distance_km) || 0;
    const emissions = trip.emissions_kg || 0;
    return (
      distance > THRESHOLDS.longDistance &&
      emissions > avgEmissionsPerKm * distance * 1.1
    );
  });

  longHighEmissionTrips.forEach((trip) => {
    insights.push({
      id: `long_trip_${trip.id}`,
      type: "suggestion",
      category: "route_optimization",
      title: "Consider Route Optimization",
      message: `Trip ${trip.id} on route "${trip.route_name}" has high emissions. Consider alternative routes or optimizing loads.`,
      priority: "medium",
      trip_id: trip.id,
      route_name: trip.route_name,
      metric: "route",
    });
  });

  // 4. Fuel type recommendations
  const dieselVehicles = trips.filter(
    (t) => (t.fuel_type || "diesel").toLowerCase() === "diesel",
  );
  const dieselPercentage = (dieselVehicles.length / trips.length) * 100;

  if (dieselPercentage > 50) {
    insights.push({
      id: "fuel_transition",
      type: "suggestion",
      category: "sustainability",
      title: "Consider Alternative Fuels",
      message: `${Math.round(dieselPercentage)}% of trips use diesel. Consider transitioning to hybrid or electric vehicles for long-term sustainability and cost savings.`,
      priority: "low",
      metric: "sustainability",
    });
  }

  // 5. Carbon offset opportunity
  if (fleetStats.totalEmissions > 1000) {
    insights.push({
      id: "carbon_offset",
      type: "suggestion",
      category: "sustainability",
      title: "Carbon Offset Opportunity",
      message: `Your fleet has emitted ${Math.round(fleetStats.totalEmissions)} kg CO2. Consider investing in carbon offset programs to achieve carbon neutrality.`,
      priority: "medium",
      total_emissions: fleetStats.totalEmissions,
      metric: "sustainability",
    });
  }

  // 6. Positive recognition
  const topPerformers = vehicleEmissions.filter((v) => {
    const efficiency = v.totalDistance / (v.totalFuelUsed || 1);
    return efficiency > avgFuelEfficiency * 1.2;
  });

  if (topPerformers.length > 0) {
    insights.push({
      id: "top_performers",
      type: "success",
      category: "recognition",
      title: "Top Performing Vehicles",
      message: `${topPerformers.length} vehicle(s) exceed efficiency targets: ${topPerformers.map((v) => v.vehicle_id).join(", ")}`,
      priority: "low",
      vehicles: topPerformers.map((v) => v.vehicle_id),
      metric: "recognition",
    });
  }

  return sortInsightsByPriority(insights);
}

/**
 * Generate optimization suggestions
 * @param {Object} data - Fleet data
 * @returns {Array} - Optimization suggestions
 */
function generateOptimizationSuggestions(data) {
  const { trips, vehicleEmissions, fleetStats } = data;
  const suggestions = [];

  if (trips.length === 0) {
    return [
      {
        id: "upload_data",
        title: "Upload Fleet Data",
        description:
          "Start by uploading your trip data to receive personalized optimization suggestions.",
        impact: "high",
        effort: "low",
      },
    ];
  }

  // Route optimization suggestions
  const routeGroups = {};
  trips.forEach((trip) => {
    const route = trip.route_name || "Unknown";
    if (!routeGroups[route]) {
      routeGroups[route] = { trips: [], totalDistance: 0, totalFuel: 0 };
    }
    routeGroups[route].trips.push(trip);
    routeGroups[route].totalDistance += parseFloat(trip.distance_km) || 0;
    routeGroups[route].totalFuel += parseFloat(trip.fuel_used_liters) || 0;
  });

  Object.entries(routeGroups).forEach(([route, data]) => {
    const efficiency = data.totalDistance / (data.totalFuel || 1);
    if (efficiency < 10) {
      suggestions.push({
        id: `optimize_route_${route}`,
        title: `Optimize Route: ${route}`,
        description: `Route "${route}" shows low efficiency (${Math.round(efficiency * 100) / 100} km/L). Consider GPS navigation for real-time traffic updates and optimal pathfinding.`,
        impact: "medium",
        effort: "medium",
        category: "route",
      });
    }
  });

  // Vehicle replacement suggestions
  const avgFuelEfficiency =
    fleetStats.totalFuelUsed > 0
      ? fleetStats.totalDistance / fleetStats.totalFuelUsed
      : 0;

  vehicleEmissions.forEach((vehicle) => {
    const efficiency = vehicle.totalDistance / (vehicle.totalFuelUsed || 1);
    if (efficiency < avgFuelEfficiency * 0.6) {
      suggestions.push({
        id: `replace_vehicle_${vehicle.vehicle_id}`,
        title: `Consider Vehicle Replacement: ${vehicle.vehicle_id}`,
        description: `Vehicle ${vehicle.vehicle_id} is significantly below average efficiency. Compare cost of replacement vs. maintenance.`,
        impact: "high",
        effort: "high",
        category: "vehicle",
      });
    }
  });

  // Driver training suggestion
  if (trips.length > 10) {
    suggestions.push({
      id: "driver_training",
      title: "Implement Driver Training Program",
      description:
        "Eco-driving techniques can improve fuel efficiency by 10-15%. Consider training drivers on smooth acceleration, proper shifting, and maintenance schedules.",
      impact: "medium",
      effort: "low",
      category: "driver",
    });
  }

  // Maintenance schedule suggestion
  suggestions.push({
    id: "maintenance_schedule",
    title: "Regular Maintenance Schedule",
    description:
      "Keep vehicles well-maintained with regular oil changes, tire pressure checks, and engine tune-ups for optimal fuel efficiency.",
    impact: "medium",
    effort: "low",
    category: "maintenance",
  });

  return suggestions.sort((a, b) => {
    const impactOrder = { high: 0, medium: 1, low: 2 };
    return impactOrder[a.impact] - impactOrder[b.impact];
  });
}

/**
 * Sort insights by priority
 * @param {Array} insights - Array of insights
 * @returns {Array} - Sorted insights
 */
function sortInsightsByPriority(insights) {
  const priorityOrder = { high: 0, medium: 1, low: 2 };

  return insights.sort((a, b) => {
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

/**
 * Get insight categories
 * @returns {Array} - Categories with counts
 */
function getInsightCategories() {
  return [
    { id: "efficiency", name: "Efficiency", icon: "⚡" },
    { id: "fuel_efficiency", name: "Fuel Efficiency", icon: "⛽" },
    { id: "route_optimization", name: "Route Optimization", icon: "🛣️" },
    { id: "sustainability", name: "Sustainability", icon: "🌱" },
    { id: "recognition", name: "Recognition", icon: "🏆" },
    { id: "data", name: "Data Status", icon: "📊" },
  ];
}

module.exports = {
  generateInsights,
  generateOptimizationSuggestions,
  getInsightCategories,
  THRESHOLDS,
};
