import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";
import { getAttractions, getFoodPlaces, getHotels } from "@/lib/data/loader";
import {
  clusterByProximity,
  findRelatedAttractions,
  estimateTravelTime,
  optimizeDayOrder,
  generateTimeSlots,
  calculateDistance,
} from "@/lib/utils/itinerary";

// Initialize OpenAI only if API key is available
let openai: OpenAI | null = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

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

export async function POST(req: NextRequest) {
  try {
    if (!openai) {
      return NextResponse.json(
        {
          error:
            "OpenAI API key not configured. Please add OPENAI_API_KEY to your .env.local file",
        },
        { status: 500 }
      );
    }

    const {
      trip,
      selectedAttractions,
      hotelSelected,
      foodPrefs,
      attractionPrefs,
      generatedFood,
    } = await req.json();

    if (!selectedAttractions || selectedAttractions.length === 0) {
      return NextResponse.json(
        { error: "No attractions selected" },
        { status: 400 }
      );
    }

    // Calculate trip duration FIRST (needed for related attractions calculation)
    // Handle missing dates - default to 3 days if not set
    let startDate: Date;
    let endDate: Date;
    let days: number;

    if (!trip.startDate || !trip.endDate) {
      console.warn("Dates not set, using default 3-day trip");
      startDate = new Date();
      endDate = new Date();
      endDate.setDate(startDate.getDate() + 3);
      days = 3;
    } else {
      startDate = new Date(trip.startDate);
      endDate = new Date(trip.endDate);
      
      // Validate dates
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        console.warn("Invalid dates, using default 3-day trip");
        startDate = new Date();
        endDate = new Date();
        endDate.setDate(startDate.getDate() + 3);
        days = 3;
      } else {
        days = Math.ceil(
          (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        );
        // Ensure at least 1 day
        if (days < 1 || isNaN(days)) {
          console.warn("Invalid days calculation, defaulting to 3 days");
          days = 3;
        }
      }
    }

    console.log(`Trip duration: ${days} days (${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]})`);

    // Get full attraction and food data
    const allAttractions = await getAttractions();
    const allFood = await getFoodPlaces();

    const selectedAttractionData = selectedAttractions
      .map((id: string) => allAttractions.find((a) => a.id === id))
      .filter((a: any) => a !== undefined);

    // ADVANCED FEATURE 1: Find related/complementary attractions automatically
    const relatedAttractions = findRelatedAttractions(
      selectedAttractionData,
      allAttractions,
      Math.max(5, days * 2) // Add 2 related per day
    );

    // Combine selected + related attractions
    const allAttractionsForItinerary = [
      ...selectedAttractionData.map((a) => ({ ...a, isSelected: true })),
      ...relatedAttractions.map((a) => ({ ...a, isSelected: false })),
    ];

    // ADVANCED FEATURE 2: Cluster attractions by proximity
    const clusters = clusterByProximity(
      allAttractionsForItinerary.map((a) => ({
        lat: a.lat,
        lng: a.lng,
        id: a.id,
        name: a.name,
      })),
      3 // 3km radius for clustering
    );

    // ADVANCED FEATURE 3: Pre-process and optimize before LLM
    // Get hotel location from hotels data if available
    let hotelLocation = { lat: 1.29, lng: 103.85 }; // Default to Marina Bay
    if (hotelSelected) {
      // Try to find hotel in database to get coordinates
      const allHotels = await getHotels();
      const hotelData = allHotels.find((h) => h.id === hotelSelected.id);
      if (hotelData) {
        hotelLocation = { lat: hotelData.lat, lng: hotelData.lng };
      }
    }

    // ADVANCED FEATURE 4: Build enhanced prompt with clustering and optimization data
    const prompt = buildItineraryPrompt(
      trip,
      selectedAttractionData,
      relatedAttractions,
      clusters,
      hotelSelected,
      hotelLocation,
      foodPrefs,
      attractionPrefs,
      generatedFood,
      allFood,
      days
    );

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const rawContent = response.choices[0].message.content || "{}";
    console.log("Raw LLM response:", rawContent);
    
    const result = JSON.parse(rawContent);
    console.log("Parsed result:", JSON.stringify(result, null, 2));
    console.log("Result.itinerary exists:", !!result.itinerary);
    console.log("Result.itinerary length:", result.itinerary?.length || 0);

    // ADVANCED FEATURE 5: Post-process and optimize the LLM output
    let itinerary = validateItinerary(result.itinerary || [], days, startDate);
    
    console.log("After validation - itinerary length:", itinerary.length);
    console.log("First day activities:", itinerary[0]?.activities?.length);
    
    // Add travel times and optimize order
    itinerary = enhanceItineraryWithTravelTimes(
      itinerary,
      hotelLocation,
      allAttractionsForItinerary
    );

    console.log("After enhancement - itinerary length:", itinerary.length);
    console.log("First day activities after enhancement:", itinerary[0]?.activities?.length);

    // Ensure ALL days are filled (not just days with selected attractions)
    itinerary = ensureCompleteDays(itinerary, days, startDate, attractionPrefs);

    console.log("Final itinerary - length:", itinerary.length);
    console.log("Final first day activities:", itinerary[0]?.activities?.length);
    
    // Final check: ensure we have activities
    const totalFinalActivities = itinerary.reduce((sum, d) => sum + (d.activities?.length || 0), 0);
    console.log("Total final activities across all days:", totalFinalActivities);
    
    if (totalFinalActivities === 0) {
      console.error("ERROR: Final itinerary has ZERO activities! This should not happen.");
      console.error("Itinerary structure:", JSON.stringify(itinerary, null, 2));
    }

    return NextResponse.json({
      itinerary,
      metadata: {
        selectedCount: selectedAttractionData.length,
        relatedCount: relatedAttractions.length,
        clustersCount: clusters.length,
        totalDays: days,
        totalActivities: totalFinalActivities,
      },
    });
  } catch (error: any) {
    console.error("Itinerary generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate itinerary" },
      { status: 500 }
    );
  }
}

function buildItineraryPrompt(
  trip: any,
  selectedAttractions: any[],
  relatedAttractions: any[],
  clusters: any[],
  hotel: any,
  hotelLocation: any,
  foodPrefs: any,
  attractionPrefs: any,
  generatedFood: any[],
  allFood: any[],
  days: number
): string {
  const selectedList = selectedAttractions
    .map(
      (a) =>
        `- ${a.name} (${a.lat}, ${a.lng}) - ${a.description?.slice(0, 100)} - Tags: ${a.tags?.join(", ") || "none"} [MUST INCLUDE]`
    )
    .join("\n");

  const relatedList = relatedAttractions
    .slice(0, 15) // Limit to avoid token overflow
    .map(
      (a) =>
        `- ${a.name} (${a.lat}, ${a.lng}) - ${a.description?.slice(0, 80)} - Tags: ${a.tags?.join(", ") || "none"} - ${a.reason || "Related"} [OPTIONAL - add if fits schedule]`
    )
    .join("\n");

  const clusterInfo = clusters
    .map(
      (cluster, idx) =>
        `Cluster ${idx + 1} (nearby, visit same day): ${cluster.map((c: any) => c.name).join(", ")}`
    )
    .join("\n");

  const foodList = generatedFood
    .map((f) => `- ${f.name} - ${f.why} - Tags: ${f.tags?.join(", ")}`)
    .join("\n");

  return `You are an advanced travel itinerary planner. Create a COMPLETE day-by-day itinerary for ALL ${days} days of the trip.

TRIP DETAILS:
- Dates: ${trip.startDate} to ${trip.endDate} (${days} days - MUST plan ALL days)
- Budget: ${trip.currency} ${trip.budget}
- Travelers: ${trip.adults} adults, ${trip.children} children
- Pace: ${trip.pace}
- Hotel: ${hotel?.name || "Not selected"} at (${hotelLocation.lat}, ${hotelLocation.lng})

SELECTED ATTRACTIONS (MUST include ALL of these):
${selectedList}

RELATED/COMPLEMENTARY ATTRACTIONS (add these to fill out the schedule):
${relatedList}

PROXIMITY CLUSTERS (group these together on same day):
${clusterInfo}

FOOD PREFERENCES:
- Dietary: ${foodPrefs.dietary}
- Cuisines: ${foodPrefs.cuisines.join(", ")}
- Budget style: ${foodPrefs.budgetStyle}
- Must-try: ${foodPrefs.mustTryTags.join(", ")}

RECOMMENDED FOOD PLACES:
${foodList || "None selected yet"}

ATTRACTION PREFERENCES:
- Interests: ${attractionPrefs.interests.join(", ")}
- Pace per day: ${attractionPrefs.pacePerDay} activities
- Budget sensitivity: ${attractionPrefs.budgetSensitivity}
- Avoid early mornings: ${attractionPrefs.avoidEarlyMornings}
- Avoid late nights: ${attractionPrefs.avoidLateNights}

Create a detailed day-by-day itinerary. Group attractions by proximity. Include meal times. Respect the user's pace and preferences.

Return JSON in this exact format:
{
  "itinerary": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "activities": [
        {
          "time": "09:00",
          "type": "attraction",
          "name": "Attraction Name",
          "description": "What to do/see",
          "duration": "2 hours",
          "location": "Address if available"
        },
        {
          "time": "12:00",
          "type": "food",
          "name": "Restaurant Name",
          "description": "What to eat",
          "duration": "1 hour"
        },
        {
          "time": "14:00",
          "type": "break",
          "name": "Travel/Transition",
          "description": "Moving to next location",
          "duration": "30 min"
        }
      ]
    }
  ]
}

CRITICAL RULES:
1. MUST create activities for ALL ${days} days - no empty days
2. MUST include ALL selected attractions (marked [MUST INCLUDE])
3. ADD related attractions (marked [OPTIONAL]) to fill out each day
4. Group attractions from same cluster on the same day
5. Include 3 meals per day (breakfast ~8-9am, lunch ~12-1pm, dinner ~6-8pm)
6. Respect pace: ${attractionPrefs.pacePerDay} main activities per day
7. Start times: ${attractionPrefs.avoidEarlyMornings ? "after 9 AM" : "can start 8 AM"}
8. End times: ${attractionPrefs.avoidLateNights ? "before 9 PM" : "can go until 10 PM"}
9. Include travel/transition time between locations (15-30 min)
10. Add breaks/rest time between activities
11. Make each day complete and enjoyable - don't leave gaps`;
}

function validateItinerary(
  itinerary: any[],
  expectedDays: number,
  startDate: Date
): DayPlan[] {
  console.log("validateItinerary - input itinerary:", itinerary);
  console.log("validateItinerary - expectedDays:", expectedDays);
  
  if (!itinerary || !Array.isArray(itinerary)) {
    console.warn("validateItinerary - itinerary is not an array, creating empty days");
    itinerary = [];
  }

  const validated: DayPlan[] = [];

  for (let i = 0; i < expectedDays; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    const dateStr = currentDate.toISOString().split("T")[0];

    const dayPlan = itinerary.find((d) => d.day === i + 1) || {
      day: i + 1,
      date: dateStr,
      activities: [],
    };

    const activities = (dayPlan.activities || []).map((a: any) => ({
      time: a.time || "09:00",
      type: a.type || "attraction",
      name: a.name || "Activity",
      description: a.description || "",
      duration: a.duration || "1 hour",
      location: a.location,
    }));

    console.log(`Day ${i + 1} - activities count:`, activities.length);
    if (activities.length === 0) {
      console.warn(`Day ${i + 1} has NO activities from LLM`);
    }

    validated.push({
      day: dayPlan.day,
      date: dayPlan.date || dateStr,
      activities,
    });
  }

  const totalActivities = validated.reduce((sum, d) => sum + d.activities.length, 0);
  console.log("validateItinerary - validated itinerary length:", validated.length);
  console.log("validateItinerary - total activities:", totalActivities);

  return validated;
}

/**
 * ADVANCED FEATURE: Enhance itinerary with travel times and optimize order
 */
function enhanceItineraryWithTravelTimes(
  itinerary: DayPlan[],
  hotelLocation: any,
  allAttractions: any[]
): DayPlan[] {
  if (!itinerary || !Array.isArray(itinerary)) {
    console.error("Invalid itinerary in enhanceItineraryWithTravelTimes:", itinerary);
    return itinerary || [];
  }

  return itinerary.map((day) => {
    if (!day.activities || !Array.isArray(day.activities)) {
      console.warn(`Day ${day.day} has no activities array`);
      return { ...day, activities: [] };
    }

    let currentLocation = hotelLocation;
    const enhancedActivities: Activity[] = [];

    for (let i = 0; i < day.activities.length; i++) {
      const activity = day.activities[i];
      if (!activity) continue;

      // Find attraction location if it's an attraction
      if (activity.type === "attraction") {
        const attr = allAttractions.find(
          (a) => a.name === activity.name || a.id === activity.name
        );
        if (attr) {
          // Add travel time from previous location
          if (i > 0 && enhancedActivities.length > 0) {
            const travelTime = estimateTravelTime(currentLocation, {
              lat: attr.lat,
              lng: attr.lng,
            });
            if (travelTime > 10) {
              enhancedActivities.push({
                time: activity.time,
                type: "break",
                name: "Travel",
                description: `Travel to ${activity.name}`,
                duration: `${travelTime} min`,
              });
            }
          }
          currentLocation = { lat: attr.lat, lng: attr.lng };
        }
      }

      enhancedActivities.push(activity);
    }

    return { ...day, activities: enhancedActivities };
  });
}

/**
 * ADVANCED FEATURE: Ensure ALL days have activities (no empty days)
 */
function ensureCompleteDays(
  itinerary: DayPlan[],
  days: number,
  startDate: Date,
  attractionPrefs: any
): DayPlan[] {
  const complete: DayPlan[] = [];

  for (let i = 0; i < days; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    const dateStr = currentDate.toISOString().split("T")[0];

    let dayPlan = itinerary.find((d) => d.day === i + 1);
    const activityCount = dayPlan?.activities?.length || 0;

    // If day is missing or has too few activities, add default activities
    if (!dayPlan || activityCount < 3) {
      console.log(`Day ${i + 1} has ${activityCount} activities, adding defaults`);
      const timeSlots = generateTimeSlots(
        9,
        21,
        attractionPrefs.pacePerDay || 3,
        attractionPrefs.avoidEarlyMornings,
        attractionPrefs.avoidLateNights
      );

      const defaultActivities: Activity[] = [
        {
          time: "08:00",
          type: "food",
          name: "Breakfast",
          description: "Start your day with breakfast",
          duration: "1 hour",
        },
        {
          time: timeSlots[0] || "10:00",
          type: "attraction",
          name: "Explore local area",
          description: "Discover nearby attractions and neighborhoods",
          duration: "2-3 hours",
        },
        {
          time: "13:00",
          type: "food",
          name: "Lunch",
          description: "Enjoy a local meal",
          duration: "1 hour",
        },
        {
          time: timeSlots[1] || "15:00",
          type: "attraction",
          name: "Continue exploring",
          description: "Visit more attractions or relax",
          duration: "2-3 hours",
        },
        {
          time: "19:00",
          type: "food",
          name: "Dinner",
          description: "Evening meal",
          duration: "1.5 hours",
        },
      ];

      dayPlan = {
        day: i + 1,
        date: dateStr,
        activities: dayPlan?.activities.length
          ? [...dayPlan.activities, ...defaultActivities.slice(dayPlan.activities.length)]
          : defaultActivities,
      };
    }

    complete.push(dayPlan);
  }

  // Final safety check: ensure every day has activities
  const finalComplete = complete.map((day) => {
    if (!day.activities || day.activities.length === 0) {
      console.warn(`Day ${day.day} has no activities after ensureCompleteDays, adding defaults`);
      return {
        ...day,
        activities: [
          {
            time: "08:00",
            type: "food",
            name: "Breakfast",
            description: "Start your day with breakfast",
            duration: "1 hour",
          },
          {
            time: "10:00",
            type: "attraction",
            name: "Explore local area",
            description: "Discover nearby attractions and neighborhoods",
            duration: "2-3 hours",
          },
          {
            time: "13:00",
            type: "food",
            name: "Lunch",
            description: "Enjoy a local meal",
            duration: "1 hour",
          },
          {
            time: "15:00",
            type: "attraction",
            name: "Continue exploring",
            description: "Visit more attractions or relax",
            duration: "2-3 hours",
          },
          {
            time: "19:00",
            type: "food",
            name: "Dinner",
            description: "Evening meal",
            duration: "1.5 hours",
          },
        ],
      };
    }
    return day;
  });

  const totalActivities = finalComplete.reduce((sum, d) => sum + (d.activities?.length || 0), 0);
  console.log("ensureCompleteDays - final complete itinerary length:", finalComplete.length);
  console.log("ensureCompleteDays - total activities:", totalActivities);

  if (totalActivities === 0) {
    console.error("CRITICAL: ensureCompleteDays returning itinerary with ZERO activities!");
  }

  return finalComplete;
}


// Add this right before "return complete;" in ensureCompleteDays function
// This ensures we always have activities even if something went wrong
