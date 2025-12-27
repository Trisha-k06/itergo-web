"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { usePlanner } from "@/lib/plannerStore";
import { useState, useEffect } from "react";

const tabs = ["Flights", "Hotels", "Food", "Attractions"];

export default function HeroPlanner() {
  const router = useRouter();
  const { state, updateTrip, setStep } = usePlanner();
  const { trip, generatedItinerary } = state;

  // Format dates for display
  const formatDateRange = () => {
    if (!trip.startDate || !trip.endDate) {
      return "Click to set dates";
    }
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const startDay = start.getDate();
    const endDay = end.getDate();
    const month = start.toLocaleDateString("en-US", { month: "short" });
    return `${startDay} – ${endDay} ${month}`;
  };

  const handleGenerateFlightOptions = () => {
    // Navigate to planner and set step to hotels (step 1, flights removed)
    setStep(1);
    router.push("/planner");
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Debug: Check if itinerary exists
  console.log("HeroPlanner - generatedItinerary:", generatedItinerary);
  console.log("HeroPlanner - itinerary length:", generatedItinerary?.length);

  // If itinerary exists, show it in the planner section
  if (generatedItinerary && Array.isArray(generatedItinerary) && generatedItinerary.length > 0) {
    return (
      <section id="planner" className="relative">
        {/* HERO IMAGE */}
        <div className="relative w-full h-[480px] md:h-[560px] overflow-hidden">
          <Image
            src="/hero-new.jpg"
            alt="Itergo hero"
            fill
            priority
            className="object-cover"
            style={{ objectPosition: "50% 55%" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/45" />
        </div>

        {/* ITINERARY CARD - Same style as planner card */}
        <div className="max-w-6xl mx-auto px-4">
          <div className="-mt-20 md:-mt-24 relative z-10">
            <div className="rounded-3xl bg-white border border-zinc-200 overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]">
              {/* Header */}
              <div className="px-6 pt-6 pb-4 border-b border-zinc-100">
                <h2 className="text-xl font-semibold text-zinc-900">Your Itinerary</h2>
                <p className="text-sm text-zinc-600 mt-1">
                  {trip.from} → {trip.to} • {generatedItinerary.length} days
                </p>
              </div>

              {/* Itinerary Days - Scrollable */}
              <div className="p-6 max-h-[500px] overflow-y-auto">
                <div className="space-y-4">
                  {generatedItinerary.map((day: any) => (
                    <div key={day.day} className="border border-zinc-200 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-base font-semibold text-zinc-900">
                          Day {day.day}
                        </h3>
                        <span className="text-xs text-zinc-500">
                          {formatDate(day.date)}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {day.activities.slice(0, 4).map((activity: any, idx: number) => (
                          <div
                            key={idx}
                            className={`flex gap-3 p-2.5 rounded-xl text-sm ${
                              activity.type === "attraction"
                                ? "bg-blue-50 border border-blue-200"
                                : activity.type === "food"
                                ? "bg-orange-50 border border-orange-200"
                                : "bg-zinc-50 border border-zinc-200"
                            }`}
                          >
                            <div className="flex-shrink-0 w-14 text-xs font-medium text-zinc-700">
                              {formatTime(activity.time)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs px-1.5 py-0.5 rounded bg-white/50">
                                  {activity.type}
                                </span>
                                <span className="font-medium text-zinc-900 truncate">
                                  {activity.name}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                        {day.activities.length > 4 && (
                          <p className="text-xs text-zinc-500 text-center pt-1">
                            +{day.activities.length - 4} more activities
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="px-6 py-4 border-t border-zinc-100 flex gap-3">
                <a
                  href="/itinerary"
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium text-center hover:opacity-95 transition"
                >
                  View Full Itinerary
                </a>
                <button
                  onClick={() => {
                    setStep(0);
                    router.push("/planner");
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition"
                >
                  Edit Trip
                </button>
              </div>
            </div>

            {/* Hero text BELOW card - Keep same */}
            <div className="mt-10 text-center">
              <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-900">
                Your journey, planned from A to Z.
              </h1>
              <p className="mt-4 text-zinc-600 max-w-2xl mx-auto">
                Itergo uses AI to design end-to-end itineraries — tailored to your
                budget, preferences and pace.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Original planner form - unchanged
  return (
    <section id="planner" className="relative">
      {/* HERO IMAGE */}
      <div className="relative w-full h-[480px] md:h-[560px] overflow-hidden">
        <Image
          src="/hero-new.jpg"
          alt="Itergo hero"
          fill
          priority
          className="object-cover"
          style={{ objectPosition: "50% 55%" }}
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/45" />
      </div>

      {/* FLOATING PLANNER CARD */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="-mt-20 md:-mt-24 relative z-10">
          <div className="rounded-3xl bg-white border border-zinc-200 overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]">
            {/* Tabs row */}
            <div className="flex flex-wrap gap-2 px-6 pt-5 pb-3 border-b border-zinc-100">
              {tabs.map((tab, idx) => (
                <button
                  key={tab}
                  className={`px-4 py-2 rounded-2xl text-sm transition ${
                    idx === 0
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Planner fields */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <EditableFromField
                  label="From"
                  value={trip.from}
                  hint="City / Airport"
                  onUpdate={(from) => {
                    updateTrip({ from });
                  }}
                />
                <Field label="To" value="Singapore" hint="Destination" />
                <EditableDateField
                  label="Dates"
                  startDate={trip.startDate}
                  endDate={trip.endDate}
                  displayValue={formatDateRange()}
                  hint="Trip duration"
                  onUpdate={(startDate, endDate) => {
                    updateTrip({ startDate, endDate });
                  }}
                />
                <EditableBudgetField
                  label="Budget"
                  value={trip.budget}
                  currency={trip.currency}
                  hint="Estimated total"
                  onUpdate={(budget) => {
                    updateTrip({ budget });
                  }}
                />
              </div>

              {/* Footer row */}
              <div className="mt-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <p className="text-sm text-zinc-500">
                  Itergo will generate a complete trip — flights, hotels, food and
                  attractions.
                </p>

                <button
                  onClick={handleGenerateFlightOptions}
                  className="w-full md:w-auto px-6 py-3 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition"
                >
                  Generate Flight Options
                </button>
              </div>
            </div>
          </div>

          {/* Hero text BELOW card */}
          <div className="mt-10 text-center">
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-900">
              Your journey, planned from A to Z.
            </h1>
            <p className="mt-4 text-zinc-600 max-w-2xl mx-auto">
              Itergo uses AI to design end-to-end itineraries — tailored to your
              budget, preferences and pace.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Fixed field box */
function Field({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 px-4 py-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 font-medium text-zinc-900">{value}</p>
      <p className="mt-1 text-xs text-zinc-400">{hint}</p>
    </div>
  );
}

/* Editable date field */
function EditableDateField({
  label,
  startDate,
  endDate,
  displayValue,
  hint,
  onUpdate,
}: {
  label: string;
  startDate: string;
  endDate: string;
  displayValue: string;
  hint: string;
  onUpdate: (startDate: string, endDate: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [localStartDate, setLocalStartDate] = useState(startDate || "");
  const [localEndDate, setLocalEndDate] = useState(endDate || "");

  // Sync local state when props change
  useEffect(() => {
    setLocalStartDate(startDate || "");
    setLocalEndDate(endDate || "");
  }, [startDate, endDate]);

  const handleSave = () => {
    if (localStartDate && localEndDate) {
      onUpdate(localStartDate, localEndDate);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setLocalStartDate(startDate || "");
    setLocalEndDate(endDate || "");
    setIsEditing(false);
  };

  // Get today's date in YYYY-MM-DD format for min date
  const today = new Date().toISOString().split("T")[0];

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-zinc-200 px-4 py-3">
        <p className="text-xs text-zinc-500">{label}</p>
        <div className="mt-1 space-y-2">
          <input
            type="date"
            value={localStartDate}
            onChange={(e) => setLocalStartDate(e.target.value)}
            min={today}
            className="w-full px-2 py-1 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
          />
          <input
            type="date"
            value={localEndDate}
            onChange={(e) => setLocalEndDate(e.target.value)}
            min={localStartDate || today}
            className="w-full px-2 py-1 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
          />
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={handleSave}
            className="text-xs px-2 py-1 bg-[#7A4A2A] text-white rounded hover:opacity-90"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="text-xs px-2 py-1 bg-zinc-200 text-zinc-700 rounded hover:bg-zinc-300"
          >
            Cancel
          </button>
        </div>
        <p className="mt-1 text-xs text-zinc-400">{hint}</p>
      </div>
    );
  }

  const hasDates = startDate && endDate;

  return (
    <div
      className="rounded-2xl border border-zinc-200 px-4 py-3 cursor-pointer hover:border-zinc-300 transition"
      onClick={() => setIsEditing(true)}
    >
      <p className="text-xs text-zinc-500">{label}</p>
      <p className={`mt-1 font-medium ${hasDates ? "text-zinc-900" : "text-zinc-400"}`}>
        {displayValue}
      </p>
      <p className="mt-1 text-xs text-zinc-400">{hint}</p>
    </div>
  );
}

/* Editable budget field */
function EditableBudgetField({
  label,
  value,
  currency,
  hint,
  onUpdate,
}: {
  label: string;
  value: number;
  currency: string;
  hint: string;
  onUpdate: (budget: number) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value.toString());

  // Sync local state when prop changes
  useEffect(() => {
    setLocalValue(value.toString());
  }, [value]);

  const handleSave = () => {
    const numValue = parseFloat(localValue);
    if (!isNaN(numValue) && numValue > 0) {
      onUpdate(numValue);
    } else {
      setLocalValue(value.toString());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setLocalValue(value.toString());
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-zinc-200 px-4 py-3">
        <p className="text-xs text-zinc-500">{label}</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm text-zinc-600">{currency}</span>
          <input
            type="number"
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            min="0"
            step="100"
            className="flex-1 px-2 py-1 text-sm font-medium border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
            autoFocus
          />
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={handleSave}
            className="text-xs px-2 py-1 bg-[#7A4A2A] text-white rounded hover:opacity-90"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="text-xs px-2 py-1 bg-zinc-200 text-zinc-700 rounded hover:bg-zinc-300"
          >
            Cancel
          </button>
        </div>
        <p className="mt-1 text-xs text-zinc-400">{hint}</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl border border-zinc-200 px-4 py-3 cursor-pointer hover:border-zinc-300 transition"
      onClick={() => setIsEditing(true)}
    >
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 font-medium text-zinc-900">
        {currency} {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-zinc-400">{hint}</p>
    </div>
  );
}

/* Editable from field */
function EditableFromField({
  label,
  value,
  hint,
  onUpdate,
}: {
  label: string;
  value: string;
  hint: string;
  onUpdate: (from: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  // Sync local state when prop changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleSave = () => {
    const trimmedValue = localValue.trim();
    if (trimmedValue) {
      onUpdate(trimmedValue);
    } else {
      setLocalValue(value);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setLocalValue(value);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="rounded-2xl border border-zinc-200 px-4 py-3">
        <p className="text-xs text-zinc-500">{label}</p>
        <input
          type="text"
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          placeholder="Enter city or airport"
          className="mt-1 w-full px-2 py-1 text-sm font-medium border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
          autoFocus
        />
        <div className="mt-2 flex gap-2">
          <button
            onClick={handleSave}
            className="text-xs px-2 py-1 bg-[#7A4A2A] text-white rounded hover:opacity-90"
          >
            Save
          </button>
          <button
            onClick={handleCancel}
            className="text-xs px-2 py-1 bg-zinc-200 text-zinc-700 rounded hover:bg-zinc-300"
          >
            Cancel
          </button>
        </div>
        <p className="mt-1 text-xs text-zinc-400">{hint}</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl border border-zinc-200 px-4 py-3 cursor-pointer hover:border-zinc-300 transition"
      onClick={() => setIsEditing(true)}
    >
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 font-medium text-zinc-900">{value || "Click to set"}</p>
      <p className="mt-1 text-xs text-zinc-400">{hint}</p>
    </div>
  );
}
