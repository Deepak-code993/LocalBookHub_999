/**
 * Shimoga District, Karnataka - Local Places with Coordinates
 * All locations are within Shimoga district
 */

export const REGIONS = [
  // Shimoga City - Main Areas
  { name: "Shimoga City Center", lat: 13.9299, lng: 75.5681, state: "Shimoga", type: "city" },
  { name: "Kuvempu Road", lat: 13.9356, lng: 75.5745, state: "Shimoga", type: "local" },
  { name: "Hospital Road", lat: 13.9278, lng: 75.5612, state: "Shimoga", type: "local" },
  { name: "Vidyaranyapuram", lat: 13.9401, lng: 75.5834, state: "Shimoga", type: "local" },
  { name: "Ayodhya Nagar", lat: 13.9189, lng: 75.5645, state: "Shimoga", type: "local" },
  { name: "Vinoba Nagar", lat: 13.9145, lng: 75.5712, state: "Shimoga", type: "local" },
  { name: "Bheemarayaswamy Temple Road", lat: 13.9425, lng: 75.5589, state: "Shimoga", type: "local" },
  { name: "Station Road", lat: 13.9201, lng: 75.5523, state: "Shimoga", type: "local" },

  // Nearby Towns in Shimoga District
  { name: "Bhadra", lat: 13.8934, lng: 75.6256, state: "Shimoga", type: "town" },
  { name: "Tirthahalli", lat: 13.7667, lng: 75.2333, state: "Shimoga", type: "town" },
  { name: "Sringeri", lat: 13.4333, lng: 75.1667, state: "Shimoga", type: "town" },
  { name: "Hosanagar", lat: 14.1833, lng: 75.5, state: "Shimoga", type: "town" },
  { name: "Sagara", lat: 14.3167, lng: 75.7667, state: "Shimoga", type: "town" },
  { name: "Koppa", lat: 14.1833, lng: 75.5333, state: "Shimoga", type: "town" },
  { name: "Kundapura", lat: 13.6333, lng: 74.7, state: "Shimoga", type: "town" },
  { name: "Soraba", lat: 13.8667, lng: 75.4333, state: "Shimoga", type: "town" },

  // Market Areas in Shimoga
  { name: "Mallikarjun Market", lat: 13.9312, lng: 75.5698, state: "Shimoga", type: "market" },
  { name: "Clock Tower Market", lat: 13.9289, lng: 75.5678, state: "Shimoga", type: "market" },
  { name: "Shikarpur Market", lat: 13.9245, lng: 75.5834, state: "Shimoga", type: "market" },

  // Educational Institutions Area
  { name: "University Road", lat: 13.9567, lng: 75.5912, state: "Shimoga", type: "local" },
  { name: "Medical College Area", lat: 13.9478, lng: 75.6145, state: "Shimoga", type: "local" },
  { name: "GFGC Shimoga, Meenakshi Bhavan", lat: 13.934094, lng: 75.581322, state: "shimoga", type: "local" },

  // Residential Areas
  { name: "Vinayak Nagar", lat: 13.9134, lng: 75.5801, state: "Shimoga", type: "local" },
  { name: "Krishna Nagar", lat: 13.8978, lng: 75.5945, state: "Shimoga", type: "local" },
  { name: "Basaveshwara Nagar", lat: 13.9567, lng: 75.5534, state: "Shimoga", type: "local" },
  { name: "BCM boys hostel", lat: 13.961275, lng: 75.530993, state: "Shimoga", type: "local" },


];

/**
 * Search regions by query string
 * @param {string} query - Search term
 * @returns {array} Matching regions
 */
export const searchRegions = (query) => {
  if (!query || query.trim().length === 0) {
    return REGIONS;
  }

  const lowerQuery = query.toLowerCase();
  return REGIONS.filter(
    (region) =>
      region.name.toLowerCase().includes(lowerQuery) ||
      region.state.toLowerCase().includes(lowerQuery)
  ).sort((a, b) => {
    // Prioritize exact matches and metro cities
    const aStarts = a.name.toLowerCase().startsWith(lowerQuery);
    const bStarts = b.name.toLowerCase().startsWith(lowerQuery);
    if (aStarts !== bStarts) return aStarts ? -1 : 1;

    // Then prioritize metros
    if (a.type === "metro" && b.type !== "metro") return -1;
    if (a.type !== "metro" && b.type === "metro") return 1;

    return 0;
  });
};

/**
 * Get region by name
 * @param {string} name - Region name
 * @returns {object|null} Region object or null
 */
export const getRegionByName = (name) => {
  return REGIONS.find(
    (region) => region.name.toLowerCase() === name.toLowerCase()
  ) || null;
};
