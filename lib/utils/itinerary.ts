// Advanced itinerary utilities with distance calculations and clustering

export type Location = {
  lat: number;
  lng: number;
  id?: string;
  name?: string;
};

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(loc2.lat - loc1.lat);
  const dLon = toRad(loc2.lng - loc1.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(loc1.lat)) *
      Math.cos(toRad(loc2.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Cluster attractions by proximity using K-means-like approach
 * Groups attractions that are within a threshold distance
 */
export function clusterByProximity(
  locations: Location[],
  maxDistanceKm: number = 5
): Location[][] {
  const clusters: Location[][] = [];
  const used = new Set<string>();

  for (const loc of locations) {
    if (used.has(loc.id || "")) continue;

    const cluster: Location[] = [loc];
    used.add(loc.id || "");

    // Find all nearby locations
    for (const otherLoc of locations) {
      if (used.has(otherLoc.id || "")) continue;
      if (loc.id === otherLoc.id) continue;

      const distance = calculateDistance(loc, otherLoc);
      if (distance <= maxDistanceKm) {
        cluster.push(otherLoc);
        used.add(otherLoc.id || "");
      }
    }

    clusters.push(cluster);
  }

  return clusters;
}

/**
 * Find related attractions based on:
 * 1. Proximity (within 2km)
 * 2. Similar tags/interests
 * 3. Complementary types (e.g., museum + park nearby)
 */
export function findRelatedAttractions(
  selected: Location[],
  allAttractions: any[],
  maxResults: number = 10
): any[] {
  const related: any[] = [];
  const selectedIds = new Set(selected.map((s) => s.id));

  for (const selectedAttr of selected) {
    // Find nearby attractions
    for (const attr of allAttractions) {
      if (selectedIds.has(attr.id)) continue;
      if (related.some((r) => r.id === attr.id)) continue;

      const distance = calculateDistance(selectedAttr, attr);
      
      // Within 2km and has similar tags
      if (distance <= 2) {
        const similarity = calculateTagSimilarity(
          selectedAttr.tags || [],
          attr.tags || []
        );
        
        if (similarity > 0.3 || distance < 0.5) {
          related.push({
            ...attr,
            distance,
            similarity,
            reason: distance < 0.5 
              ? `Very close to ${selectedAttr.name}`
              : `Near ${selectedAttr.name} and similar interests`,
          });
        }
      }
    }
  }

  // Sort by proximity and similarity, return top results
  return related
    .sort((a, b) => {
      // Prioritize closer and more similar
      const scoreA = (1 / (a.distance + 0.1)) * (a.similarity + 0.1);
      const scoreB = (1 / (b.distance + 0.1)) * (b.similarity + 0.1);
      return scoreB - scoreA;
    })
    .slice(0, maxResults);
}

/**
 * Calculate tag similarity between two attraction tag arrays
 */
function calculateTagSimilarity(tags1: string[], tags2: string[]): number {
  if (tags1.length === 0 && tags2.length === 0) return 1;
  if (tags1.length === 0 || tags2.length === 0) return 0;

  const set1 = new Set(tags1);
  const set2 = new Set(tags2);
  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return intersection.size / union.size;
}

/**
 * Estimate travel time between two locations in minutes
 * Assumes average walking speed of 5 km/h for <1km, taxi for longer
 */
export function estimateTravelTime(loc1: Location, loc2: Location): number {
  const distance = calculateDistance(loc1, loc2);
  
  if (distance < 1) {
    // Walking: 5 km/h = 12 min/km
    return Math.ceil(distance * 12);
  } else if (distance < 5) {
    // Taxi in city: ~30 km/h average
    return Math.ceil((distance / 30) * 60) + 5; // +5 min for waiting
  } else {
    // Longer distances: ~40 km/h
    return Math.ceil((distance / 40) * 60) + 10;
  }
}

/**
 * Optimize activity order within a day to minimize travel time
 */
export function optimizeDayOrder(activities: any[], hotelLocation?: Location): any[] {
  if (activities.length <= 1) return activities;

  const optimized: any[] = [];
  const remaining = [...activities];
  
  // Start from hotel or first activity
  let currentLocation = hotelLocation || {
    lat: activities[0].lat,
    lng: activities[0].lng,
  };

  while (remaining.length > 0) {
    // Find closest next activity
    let closestIdx = 0;
    let minDistance = Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const distance = calculateDistance(currentLocation, {
        lat: remaining[i].lat,
        lng: remaining[i].lng,
      });
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = i;
      }
    }

    const next = remaining.splice(closestIdx, 1)[0];
    optimized.push(next);
    currentLocation = { lat: next.lat, lng: next.lng };
  }

  return optimized;
}

/**
 * Generate time slots for a day based on pace and preferences
 */
export function generateTimeSlots(
  startHour: number = 9,
  endHour: number = 21,
  pacePerDay: number = 3,
  avoidEarly: boolean = false,
  avoidLate: boolean = false
): string[] {
  const slots: string[] = [];
  const actualStart = avoidEarly ? Math.max(startHour, 9) : startHour;
  const actualEnd = avoidLate ? Math.min(endHour, 21) : endHour;
  
  const hoursAvailable = actualEnd - actualStart;
  const interval = hoursAvailable / (pacePerDay + 1); // +1 for meals/breaks

  for (let i = 0; i <= pacePerDay; i++) {
    const hour = actualStart + i * interval;
    const hours = Math.floor(hour);
    const minutes = Math.floor((hour - hours) * 60);
    slots.push(`${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`);
  }

  return slots;
}

