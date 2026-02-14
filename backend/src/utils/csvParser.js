// CSV Parser Utility
// Handles CSV file parsing and validation

/**
 * Parse CSV text into array of objects
 * @param {string} csvText - Raw CSV text
 * @returns {Array} - Array of objects
 */
function parseCSV(csvText) {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) {
    throw new Error("CSV must have at least a header and one data row");
  }

  const headers = parseCSVLine(lines[0]);
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = parseCSVLine(line);
    const row = {};

    headers.forEach((header, index) => {
      const normalizedHeader = header.toLowerCase().trim().replace(/\s+/g, "_");
      let value = values[index] || "";

      // Remove quotes if present
      if (typeof value === "string") {
        value = value.replace(/^["']|["']$/g, "").trim();
      }

      row[normalizedHeader] = value;
    });

    data.push(row);
  }

  return data;
}

/**
 * Parse a single CSV line handling quoted values
 * @param {string} line - CSV line
 * @returns {Array} - Array of values
 */
function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

/**
 * Validate required CSV columns
 * @param {Array} data - Parsed CSV data
 * @param {Array} requiredColumns - Required column names
 * @returns {Object} - Validation result
 */
function validateColumns(data, requiredColumns) {
  if (data.length === 0) {
    return {
      valid: false,
      error: "No data rows found in CSV",
    };
  }

  const firstRow = data[0];
  const missingColumns = requiredColumns.filter((col) => !(col in firstRow));

  if (missingColumns.length > 0) {
    return {
      valid: false,
      error: `Missing required columns: ${missingColumns.join(", ")}`,
      missingColumns,
    };
  }

  return { valid: true };
}

/**
 * Convert and validate trip data
 * @param {Array} data - Parsed CSV data
 * @returns {Array} - Validated trip data
 */
function processTripData(data) {
  const requiredColumns = ["vehicle_id", "distance_km", "fuel_used_liters"];

  const validation = validateColumns(data, requiredColumns);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return data.map((row, index) => {
    const distance = parseFloat(row.distance_km);
    const fuelUsed = parseFloat(row.fuel_used_liters);

    if (isNaN(distance) || distance < 0) {
      throw new Error(
        `Invalid distance_km on row ${index + 2}: "${row.distance_km}"`,
      );
    }

    if (isNaN(fuelUsed) || fuelUsed < 0) {
      throw new Error(
        `Invalid fuel_used_liters on row ${index + 2}: "${row.fuel_used_liters}"`,
      );
    }

    return {
      vehicle_id: row.vehicle_id?.trim() || `vehicle_${index + 1}`,
      distance_km: distance,
      fuel_used_liters: fuelUsed,
      load_weight: parseFloat(row.load_weight) || 0,
      route_name: row.route_name?.trim() || `Route ${index + 1}`,
      fuel_type: row.fuel_type?.trim() || "diesel",
    };
  });
}

/**
 * Generate sample CSV template
 * @returns {string} - CSV template
 */
function generateSampleCSV() {
  return `vehicle_id,distance_km,fuel_used_liters,load_weight,route_name,fuel_type
VH001,125.5,32.5,5000,Delhi-Mumbai,diesel
VH002,87.3,22.1,3500,Bangalore-Hyderabad,petrol
VH003,210.8,48.2,8000,Chennai-Kolkata,diesel
VH004,56.2,15.8,2000,Pune-Mumbai,diesel
VH005,178.4,41.3,6000,Ahmedabad-Surat,diesel`;
}

/**
 * Get expected CSV columns with descriptions
 * @returns {Array} - Column descriptions
 */
function getExpectedColumns() {
  return [
    {
      name: "vehicle_id",
      required: true,
      description: "Unique vehicle identifier",
      example: "VH001",
    },
    {
      name: "distance_km",
      required: true,
      description: "Trip distance in kilometers",
      example: "125.5",
    },
    {
      name: "fuel_used_liters",
      required: true,
      description: "Fuel consumed in liters",
      example: "32.5",
    },
    {
      name: "load_weight",
      required: false,
      description: "Cargo weight in kg (optional)",
      example: "5000",
    },
    {
      name: "route_name",
      required: false,
      description: "Route name (optional)",
      example: "Delhi-Mumbai",
    },
    {
      name: "fuel_type",
      required: false,
      description: "Fuel type (optional, default: diesel)",
      example: "diesel",
    },
  ];
}

module.exports = {
  parseCSV,
  validateColumns,
  processTripData,
  generateSampleCSV,
  getExpectedColumns,
};
