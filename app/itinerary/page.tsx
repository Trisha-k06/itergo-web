"use client";

import { usePlanner } from "@/lib/plannerStore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { DayPlan } from "@/lib/types";

export default function ItineraryPage() {
  const { state } = usePlanner();
  const itinerary = state.generatedItinerary || [];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "attraction":
        return "📍";
      case "food":
        return "🍽️";
      case "break":
        return "🚶";
      default:
        return "•";
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "attraction":
        return "bg-blue-50 border-blue-200 text-blue-900";
      case "food":
        return "bg-orange-50 border-orange-200 text-orange-900";
      case "break":
        return "bg-zinc-50 border-zinc-200 text-zinc-700";
      default:
        return "bg-zinc-50 border-zinc-200";
    }
  };

  if (itinerary.length === 0) {
    return (
      <div className="min-h-screen bg-[#CDCDCD]">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-20">
          <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-12 text-center">
            <h1 className="text-3xl md:text-4xl font-semibold text-zinc-900 mb-4">
              No Itinerary Yet
            </h1>
            <p className="text-zinc-600 mb-6">
              Generate your itinerary in the planner to see it here.
            </p>
            <a
              href="/planner"
              className="inline-block px-6 py-3 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition"
            >
              Go to Planner
            </a>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#CDCDCD]">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-semibold text-zinc-900 mb-2">
            Your Itinerary
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
            <span>
              {state.trip.from} → {state.trip.to}
            </span>
            <span>•</span>
            <span>
              {state.trip.startDate && state.trip.endDate
                ? `${new Date(state.trip.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })} - ${new Date(state.trip.endDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}`
                : "Dates not set"}
            </span>
            <span>•</span>
            <span>{itinerary.length} days</span>
            {state.hotelSelected && (
              <>
                <span>•</span>
                <span>🏨 {state.hotelSelected.name}</span>
              </>
            )}
          </div>
        </div>

        {/* Itinerary Days */}
        <div className="space-y-6">
          {itinerary.map((day: DayPlan) => (
            <div
              key={day.day}
              className="rounded-3xl bg-white border border-zinc-200 shadow-sm overflow-hidden"
            >
              {/* Day Header */}
              <div className="bg-gradient-to-r from-[#7A4A2A] to-[#8B5A3C] px-8 py-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Day {day.day}
                    </h2>
                    <p className="text-white/90 text-sm mt-1">
                      {formatDate(day.date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/80 text-xs">
                      {day.activities.length} activities
                    </p>
                  </div>
                </div>
              </div>

              {/* Activities */}
              <div className="p-6 space-y-4">
                {day.activities.map((activity, idx) => (
                  <div
                    key={idx}
                    className={`flex gap-4 p-4 rounded-2xl border-2 transition hover:shadow-md ${getActivityColor(
                      activity.type
                    )}`}
                  >
                    {/* Time */}
                    <div className="flex-shrink-0 w-20">
                      <div className="text-lg font-bold">
                        {formatTime(activity.time)}
                      </div>
                      <div className="text-xs opacity-70 mt-1">
                        {activity.duration}
                      </div>
                    </div>

                    {/* Icon */}
                    <div className="flex-shrink-0 text-2xl">
                      {getActivityIcon(activity.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">
                            {activity.name}
                          </h3>
                          <p className="text-sm opacity-80 leading-relaxed">
                            {activity.description}
                          </p>
                          {activity.location && (
                            <p className="text-xs opacity-60 mt-2 flex items-center gap-1">
                              <span>📍</span>
                              {activity.location}
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/50">
                            {activity.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap gap-4 justify-center">
          <button
            onClick={() => window.print()}
            className="px-6 py-3 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition"
          >
            📄 Print Itinerary
          </button>
          <a
            href="/planner"
            className="px-6 py-3 rounded-2xl bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition"
          >
            ✏️ Edit Trip
          </a>
        </div>
      </div>
      <Footer />
    </div>
  );
}
