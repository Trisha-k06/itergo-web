"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePlanner } from "@/lib/plannerStore";
import type { DayPlan } from "@/app/api/generate/itinerary/route";

export default function ReviewStep() {
  const router = useRouter();
  const { state, setStep, setGeneratedItinerary } = usePlanner();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<DayPlan[] | null>(null);
  const [willNavigate, setWillNavigate] = useState(false);

  // Also check planner state for itinerary (in case it was already generated)
  const displayItinerary = itinerary || state.generatedItinerary || null;
  
  // Debug: Log what we have
  useEffect(() => {
    console.log("ReviewStep - displayItinerary:", displayItinerary);
    console.log("ReviewStep - itinerary state:", itinerary);
    console.log("ReviewStep - planner state itinerary:", state.generatedItinerary);
    if (displayItinerary && displayItinerary.length > 0) {
      console.log("ReviewStep - First day activities:", displayItinerary[0]?.activities?.length);
    }
  }, [displayItinerary, itinerary, state.generatedItinerary]);

  // On mount, check if itinerary already exists in planner state
  useEffect(() => {
    if (state.generatedItinerary && state.generatedItinerary.length > 0 && !itinerary) {
      console.log("Found existing itinerary in planner state, loading it");
      setItinerary(state.generatedItinerary);
    }
  }, [state.generatedItinerary, itinerary]);

  const handleGenerateItinerary = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip: state.trip,
          selectedAttractions: state.selectedAttractions,
          hotelSelected: state.hotelSelected,
          foodPrefs: state.foodPrefs,
          attractionPrefs: state.attractionPrefs,
          generatedFood: state.generatedFood || [],
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
        if (errorData.error?.includes("API key") || errorData.error?.includes("credentials")) {
          throw new Error(
            "OpenAI API key not configured. Please add OPENAI_API_KEY to your .env.local file"
          );
        }
        throw new Error(errorData.error || "Failed to generate itinerary");
      }

      const data = await res.json();
      console.log("Full API response:", data);
      
      const itineraryData = data.itinerary || [];
      
      console.log("Received itinerary data:", itineraryData);
      console.log("Itinerary length:", itineraryData.length);
      console.log("Is array:", Array.isArray(itineraryData));
      
      if (itineraryData.length > 0) {
        console.log("First day:", itineraryData[0]);
        console.log("First day activities:", itineraryData[0]?.activities);
        console.log("First day activities count:", itineraryData[0]?.activities?.length);
        
        // Check total activities across all days
        const totalActivities = itineraryData.reduce((sum: number, day: any) => {
          return sum + (day.activities?.length || 0);
        }, 0);
        console.log("Total activities across all days:", totalActivities);
        
        if (totalActivities === 0) {
          console.error("ERROR: Itinerary has days but no activities!");
          throw new Error("Generated itinerary has no activities. Please try generating again.");
        }
      } else {
        console.error("ERROR: Itinerary data is empty!");
        throw new Error("Generated itinerary is empty. Please try generating again.");
      }
      
      // Validate that we have actual activities
      if (!Array.isArray(itineraryData) || itineraryData.length === 0) {
        throw new Error("Generated itinerary is empty. Please try again.");
      }
      
      // Set itinerary to display immediately
      setItinerary(itineraryData);
      
      // Store in planner state so it can be accessed from planner section
      setGeneratedItinerary(itineraryData);
      
      console.log("Itinerary saved to state - length:", itineraryData.length);
      
      // Store metadata if available
      if (data.metadata) {
        console.log("Itinerary metadata:", data.metadata);
      }

      // Show navigation notification
      setWillNavigate(true);

      // Auto-navigate to home page after showing itinerary (5 seconds - longer to see it)
      setTimeout(() => {
        router.push("/");
        // Scroll to planner section after navigation
        setTimeout(() => {
          const plannerSection = document.getElementById("planner");
          if (plannerSection) {
            plannerSection.scrollIntoView({ behavior: "smooth" });
          }
        }, 500);
      }, 5000);
    } catch (err: any) {
      setError(err.message || "Failed to generate itinerary");
      console.error("Itinerary generation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
      <h2 className="text-lg font-semibold text-zinc-900">Review & Generate Itinerary</h2>
      <p className="mt-2 text-zinc-600 text-sm">
        Review your selections and generate your complete day-by-day itinerary.
      </p>

      {/* Summary */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Trip</p>
          <p className="mt-1 text-sm font-medium text-zinc-900">
            {state.trip.from} → {state.trip.to}
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            {state.trip.startDate && state.trip.endDate
              ? `${formatDate(state.trip.startDate)} - ${formatDate(state.trip.endDate)}`
              : "Dates not set"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Hotel</p>
          <p className="mt-1 text-sm font-medium text-zinc-900">
            {state.hotelSelected?.name || "Not selected"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Attractions</p>
          <p className="mt-1 text-sm font-medium text-zinc-900">
            {state.selectedAttractions.length} selected
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs text-zinc-500">Budget</p>
          <p className="mt-1 text-sm font-medium text-zinc-900">
            {state.trip.currency} {state.trip.budget.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Generate Button */}
      <div className="mt-6">
        <button
          onClick={handleGenerateItinerary}
          disabled={loading || !state.hotelSelected || state.selectedAttractions.length === 0}
          className="w-full px-6 py-4 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "✨ Generating Itinerary..." : "Generate Complete Itinerary"}
        </button>
      </div>

      {error && (
        <div className="mt-4 p-4 rounded-2xl bg-red-50 border border-red-200">
          <p className="text-red-700 text-sm font-medium">Error</p>
          <p className="text-red-600 text-xs mt-1">{error}</p>
          {error.includes("API key") && (
            <p className="text-red-600 text-xs mt-2">
              💡 Create a <code className="bg-red-100 px-1 rounded">.env.local</code> file with:{" "}
              <code className="bg-red-100 px-1 rounded">OPENAI_API_KEY=your_key_here</code>
            </p>
          )}
        </div>
      )}

      {/* Debug Info */}
      {process.env.NODE_ENV === "development" && (
        <div className="mt-4 p-3 rounded-xl bg-zinc-100 text-xs">
          <p className="font-medium mb-1">Debug Info:</p>
          <p>displayItinerary exists: {displayItinerary ? "Yes" : "No"}</p>
          <p>displayItinerary length: {displayItinerary?.length || 0}</p>
          <p>Is Array: {Array.isArray(displayItinerary) ? "Yes" : "No"}</p>
          {displayItinerary && displayItinerary.length > 0 && (
            <>
              <p>First day activities: {displayItinerary[0]?.activities?.length || 0}</p>
              <p>Total activities: {displayItinerary.reduce((sum, day) => sum + (day.activities?.length || 0), 0)}</p>
            </>
          )}
        </div>
      )}

      {/* Itinerary Display */}
      {displayItinerary && Array.isArray(displayItinerary) && displayItinerary.length > 0 && 
       displayItinerary.some(day => day.activities && day.activities.length > 0) ? (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-zinc-900">
              Your Complete {displayItinerary.length}-Day Itinerary
            </h3>
            <div className="flex items-center gap-3">
              <p className="text-xs text-zinc-500">
                {displayItinerary.reduce((sum, day) => sum + (day.activities?.length || 0), 0)} total activities
              </p>
              {willNavigate && (
                <div className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="text-xs text-blue-700 font-medium">
                    ✨ Redirecting to home page in a few seconds...
                  </p>
                </div>
              )}
            </div>
          </div>
          {displayItinerary.map((day: DayPlan) => {
            console.log("Rendering day:", day);
            return (
            <div
              key={day.day}
              className="rounded-2xl border border-zinc-200 p-6 bg-zinc-50"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-base font-semibold text-zinc-900">
                  Day {day.day} - {formatDate(day.date)}
                </h4>
              </div>

              <div className="space-y-3">
                {day.activities && day.activities.length > 0 ? (
                  day.activities.map((activity, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-4 p-3 rounded-xl ${
                      activity.type === "attraction"
                        ? "bg-blue-50 border border-blue-200"
                        : activity.type === "food"
                        ? "bg-orange-50 border border-orange-200"
                        : "bg-zinc-100 border border-zinc-200"
                    }`}
                  >
                    <div className="flex-shrink-0 w-16 text-xs font-medium text-zinc-700">
                      {activity.time}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            activity.type === "attraction"
                              ? "bg-blue-200 text-blue-800"
                              : activity.type === "food"
                              ? "bg-orange-200 text-orange-800"
                              : "bg-zinc-200 text-zinc-700"
                          }`}
                        >
                          {activity.type}
                        </span>
                        <span className="text-sm font-semibold text-zinc-900">
                          {activity.name}
                        </span>
                        <span className="text-xs text-zinc-500">({activity.duration})</span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-600">{activity.description}</p>
                      {activity.location && (
                        <p className="mt-1 text-xs text-zinc-500">📍 {activity.location}</p>
                      )}
                    </div>
                  </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-4">
                    No activities scheduled for this day
                  </p>
                )}
              </div>
            </div>
            );
          })}
        </div>
      ) : displayItinerary && displayItinerary.length === 0 ? (
        <div className="mt-8 p-8 text-center rounded-2xl bg-yellow-50 border border-yellow-200">
          <p className="text-sm text-yellow-800">
            ⚠️ Itinerary generated but appears empty. Check console for details.
          </p>
        </div>
      ) : null}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={() => setStep(3)}
          className="px-6 py-3 rounded-2xl bg-zinc-100 text-zinc-700 text-sm"
        >
          ← Back to Attractions
        </button>

        {itinerary && (
          <button
            onClick={() => {
              // Could navigate to a print/export page
              window.print();
            }}
            className="px-6 py-3 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium"
          >
            Print / Export
          </button>
        )}
      </div>
    </div>
  );
}


