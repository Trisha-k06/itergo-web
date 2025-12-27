// Use Node.js fs for JSON files (server-side only)
// This file is only used in API routes (server-side)
import fs from "fs";
import path from "path";

function loadJSONFile(filename: string): any {
  const filePath = path.join(process.cwd(), "data", filename);
  const fileContents = fs.readFileSync(filePath, "utf8");
  return JSON.parse(fileContents);
}

export type Attraction = {
  id: string;
  name: string;
  description: string;
  lat: number;
  lng: number;
  address?: string;
  openingHours?: string;
  url?: string;
  tags?: string[];
};

export type Hotel = {
  id: string;
  name: string;
  description?: string;
  lat: number;
  lng: number;
  address?: string;
  postalCode?: string;
  totalRooms?: string;
  tags?: string[];
};

export type FoodPlace = {
  id: string;
  name: string;
  description?: string;
  lat: number;
  lng: number;
  address?: string;
  postalCode?: string;
  businessName?: string;
  tags?: string[];
};

export async function getAttractions(): Promise<Attraction[]> {
  const data = loadJSONFile("TouristAttractions.json");
  const features = data.features || [];
  return features.map((f: any) => {
    const props = f.properties || {};
    const coords = f.geometry?.coordinates || [];
    return {
      id: `attr_${props.OBJECTID_1 || f.id || Math.random()}`,
      name: props.PAGETITLE || "Unnamed Attraction",
      description: props.OVERVIEW || props.META_DESCRIPTION || "",
      lat: props.LATITUDE || coords[1] || 0,
      lng: props.LONGTITUDE || coords[0] || 0,
      address: props.ADDRESS,
      openingHours: props.OPENING_HOURS,
      url: props.EXTERNAL_LINK || props.URL_PATH,
      tags: extractTags(props.PAGETITLE, props.OVERVIEW),
    };
  });
}

// Helper to get area from postal code or coordinates
function getAreaFromPostalCode(postalCode: string | undefined, lat: number, lng: number): string {
  if (!postalCode) {
    // Estimate area from coordinates
    if (lat > 1.3) return "Orchard";
    if (lat < 1.28) return "Marina Bay";
    if (lng > 103.85) return "East Coast";
    return "Central";
  }
  
  const code = parseInt(postalCode.substring(0, 2));
  if (code >= 1 && code <= 8) return "Central";
  if (code >= 9 && code <= 18) return "Orchard";
  if (code >= 19 && code <= 28) return "Marina Bay";
  if (code >= 29 && code <= 38) return "East Coast";
  if (code >= 39 && code <= 48) return "Jurong";
  if (code >= 49 && code <= 58) return "North";
  return "Central";
}

function getHotelSize(totalRooms: string | undefined): string {
  if (!totalRooms) return "medium";
  const rooms = parseInt(totalRooms) || 0;
  if (rooms < 50) return "small";
  if (rooms <= 200) return "medium";
  return "large";
}

export async function getHotels(): Promise<Hotel[]> {
  const data = loadJSONFile("Hotels.json");
  const features = data.features || [];
  return features.map((f: any) => {
    const props = f.properties || {};
    const coords = f.geometry?.coordinates || [];
    const lat = coords[1] || 0;
    const lng = coords[0] || 0;
    const area = getAreaFromPostalCode(props.POSTALCODE, lat, lng);
    const size = getHotelSize(props.TOTALROOMS);
    
    return {
      id: `hotel_${props.OBJECTID || f.id || Math.random()}`,
      name: props.NAME || "Unnamed Hotel",
      description: props.DESCRIPTION || "",
      lat,
      lng,
      address: props.ADDRESS,
      postalCode: props.POSTALCODE,
      totalRooms: props.TOTALROOMS,
      tags: [
        area,
        size,
        ...extractTags(props.NAME, props.DESCRIPTION),
      ],
    };
  });
}

export async function getFoodPlaces(): Promise<FoodPlace[]> {
  const data = loadJSONFile("EatingEstablishments.json");
  const features = data.features || [];
  return features.map((f: any) => {
    const props = f.properties || {};
    const coords = f.geometry?.coordinates || [];
    const businessName = props.BUSINESS_NAME || props.LIC_NAME || "";
    return {
      id: `food_${props.LIC_NO || f.id || Math.random()}`,
      name: businessName,
      description: props.Description || "",
      lat: coords[1] || 0,
      lng: coords[0] || 0,
      address: `${props.BLK_HOUSE || ""} ${props.STR_NAME || ""}`.trim(),
      postalCode: props.POSTCODE,
      businessName: businessName,
      tags: extractFoodTags(businessName, props.Description),
    };
  });
}

// Helper to extract tags from text
function extractTags(name: string, description: string = ""): string[] {
  const text = `${name} ${description}`.toLowerCase();
  const tags: string[] = [];
  
  if (text.includes("museum") || text.includes("gallery")) tags.push("culture");
  if (text.includes("park") || text.includes("garden") || text.includes("nature")) tags.push("nature");
  if (text.includes("beach") || text.includes("island")) tags.push("beach");
  if (text.includes("temple") || text.includes("mosque") || text.includes("church")) tags.push("religious");
  if (text.includes("view") || text.includes("sky") || text.includes("tower")) tags.push("city views");
  if (text.includes("shopping") || text.includes("mall")) tags.push("shopping");
  if (text.includes("zoo") || text.includes("wildlife")) tags.push("wildlife");
  if (text.includes("heritage") || text.includes("historic")) tags.push("heritage");
  
  return tags;
}

function extractFoodTags(name: string, description: string = ""): string[] {
  const text = `${name} ${description}`.toLowerCase();
  const tags: string[] = [];
  
  if (text.includes("hawker") || text.includes("food court")) tags.push("hawker");
  if (text.includes("cafe") || text.includes("coffee")) tags.push("cafes");
  if (text.includes("restaurant")) tags.push("restaurant");
  if (text.includes("fast food") || text.includes("burger")) tags.push("fast food");
  if (text.includes("chinese") || text.includes("cantonese")) tags.push("chinese");
  if (text.includes("japanese") || text.includes("sushi") || text.includes("ramen")) tags.push("japanese");
  if (text.includes("indian") || text.includes("curry")) tags.push("indian");
  if (text.includes("western") || text.includes("italian") || text.includes("french")) tags.push("western");
  if (text.includes("dessert") || text.includes("ice cream") || text.includes("sweet")) tags.push("desserts");
  if (text.includes("local") || text.includes("singapore")) tags.push("local");
  
  return tags;
}

