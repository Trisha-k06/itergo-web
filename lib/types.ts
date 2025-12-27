export type TravelPace = "relaxed" | "balanced" | "packed";
export type Priority = "cheapest" | "balanced" | "comfort";

export type TripBasics = {
  from: string;
  to: string;
  startDate: string; // ISO yyyy-mm-dd
  endDate: string;   // ISO yyyy-mm-dd
  budget: number;
  currency: "SGD" | "INR" | "USD";
  adults: number;
  children: number;
  pace: TravelPace;
  priority: Priority;
};

export type FlightOption = {
  id: string;
  airline: string;
  departTime: string; // "09:30"
  arriveTime: string; // "15:10"
  duration: string; // "5h 40m"
  stops: number;
  price: number;
  baggage: string; // "20kg"
};

export type HotelOption = {
  id: string;
  name: string;
  area: string;
  stars: 3 | 4 | 5;
  rating: number; // 0-10
  pricePerNight: number;
  amenities: string[];
};

export type FoodPrefs = {
  dietary: "none" | "veg" | "vegan" | "halal";
  cuisines: string[]; // ["local", "indian", ...]
  budgetStyle: "street" | "mixed" | "premium";
  mustTryTags: string[]; // ["hawker", "cafes", ...]
};

export type AttractionPrefs = {
  interests: string[];
  pacePerDay: 2 | 3 | 4 | 5;
  budgetSensitivity: "free" | "mixed" | "paid";
  avoidEarlyMornings: boolean;
  avoidLateNights: boolean;
};

export type GeneratedAttractionOption = {
  id: string;
  name: string;
  why: string;
  tags: string[];
  suggestedDurationHours?: number;
};

export type GeneratedHotelOption = {
  id: string;
  name: string;
  why: string;
  tags: string[];
  estimatedPricePerNight?: number;
};

export type GeneratedFoodOption = {
  id: string;
  name: string;
  why: string;
  tags: string[];
};

export type HotelFilters = {
  areas: string[];
  sizes: string[];
  priceRange: "budget" | "mid" | "luxury" | "all";
};

export type DayPlan = {
  day: number;
  date: string;
  activities: Activity[];
};

export type Activity = {
  time: string;
  type: "attraction" | "food" | "break";
  name: string;
  description: string;
  duration: string;
  location?: string;
};

export type PlannerState = {
  step: number; // 0..5
  trip: TripBasics;
  flightSelected?: FlightOption;
  hotelSelected?: HotelOption;
  foodPrefs: FoodPrefs;
  attractionPrefs: AttractionPrefs;
  selectedAttractions: string[]; // ids (for now strings)
  generatedAttractions?: GeneratedAttractionOption[];
  generatedHotels?: GeneratedHotelOption[];
  generatedFood?: GeneratedFoodOption[];
  hotelFilters?: HotelFilters;
  generatedItinerary?: DayPlan[];
};
