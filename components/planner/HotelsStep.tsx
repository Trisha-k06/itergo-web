"use client";

import { useState } from "react";
import { usePlanner } from "@/lib/plannerStore";
import type { GeneratedHotelOption } from "@/lib/types";

const AREAS = ["Central", "Orchard", "Marina Bay", "East Coast", "Jurong", "North"];
const SIZES = ["small", "medium", "large"];
const PRICE_RANGES = [
  { value: "budget", label: "Budget (<SGD 150)" },
  { value: "mid", label: "Mid-range (SGD 150-300)" },
  { value: "luxury", label: "Luxury (>SGD 300)" },
  { value: "all", label: "All prices" },
];

export default function HotelsStep() {
  const { state, setStep, selectHotel, setGeneratedHotels, updateHotelFilters } = usePlanner();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generated = state.generatedHotels || [];
  const selected = state.hotelSelected;
  const filters = state.hotelFilters || { areas: [], sizes: [], priceRange: "all" };

  const toggleFilter = (type: "areas" | "sizes", value: string) => {
    const current = filters[type] || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateHotelFilters({ [type]: updated });
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "hotels",
          preferences: {
            budget: state.trip.budget,
            priority: state.trip.priority,
            pace: state.trip.pace,
            areas: filters.areas,
            sizes: filters.sizes,
            priceRange: filters.priceRange,
          },
          anchorAttractionIds: state.selectedAttractions || [],
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Unknown error" }));
        if (errorData.error?.includes("API key") || errorData.error?.includes("credentials")) {
          throw new Error(
            "OpenAI API key not configured. Please add OPENAI_API_KEY to your .env.local file"
          );
        }
        throw new Error(errorData.error || "Failed to generate hotels");
      }

      const data = await res.json();
      setGeneratedHotels(data.options || []);
    } catch (err: any) {
      setError(err.message || "Failed to generate hotels");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHotel = (hotel: GeneratedHotelOption) => {
    // Convert generated hotel to HotelOption format
    selectHotel({
      id: hotel.id,
      name: hotel.name,
      area: hotel.tags?.find((t) => AREAS.includes(t)) || "Singapore",
      stars: 4, // Default, could be enhanced
      rating: 8.0, // Default, could be enhanced
      pricePerNight: hotel.estimatedPricePerNight || 200,
      amenities: hotel.tags || [],
    });
  };

  return (
    <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
      <h2 className="text-lg font-semibold text-zinc-900">Hotels</h2>
      <p className="mt-2 text-zinc-600 text-sm">
        Choose a stay based on comfort, location and budget.
      </p>

      {/* Filters */}
      <div className="mt-6 space-y-4">
        {/* Area Filter */}
        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs font-medium text-zinc-700 mb-3">Area / Location</p>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((area) => (
              <button
                key={area}
                onClick={() => toggleFilter("areas", area)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  filters.areas?.includes(area)
                    ? "bg-[#7A4A2A] text-white"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        {/* Size Filter */}
        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs font-medium text-zinc-700 mb-3">Hotel Size</p>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => toggleFilter("sizes", size)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition capitalize ${
                  filters.sizes?.includes(size)
                    ? "bg-[#7A4A2A] text-white"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                {size} {size === "small" ? "(<50 rooms)" : size === "medium" ? "(50-200)" : "(>200)"}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="rounded-2xl border border-zinc-200 p-4">
          <p className="text-xs font-medium text-zinc-700 mb-3">Price Range</p>
          <div className="flex flex-wrap gap-2">
            {PRICE_RANGES.map((range) => (
              <button
                key={range.value}
                onClick={() => updateHotelFilters({ priceRange: range.value as any })}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  filters.priceRange === range.value
                    ? "bg-[#7A4A2A] text-white"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="mt-5 flex gap-3">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-5 py-2.5 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "✨ Generating..." : "Generate Hotel Options"}
        </button>
        <button
          onClick={() => setStep(0)}
          className="px-5 py-2.5 rounded-2xl bg-zinc-100 text-zinc-700 text-sm"
        >
          ← Back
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

      {generated.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {generated.map((h: GeneratedHotelOption) => (
            <div
              key={h.id}
              className={`rounded-2xl border p-5 ${
                selected?.id === h.id ? "border-[#7A4A2A] bg-[#7A4A2A]/5" : "border-zinc-200"
              }`}
            >
              <p className="text-sm font-semibold text-[#7A4A2A]">{h.name}</p>
              <p className="mt-1 text-xs text-zinc-600">{h.why}</p>

              {h.tags && h.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {h.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-1 rounded-xl bg-zinc-100 text-zinc-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {h.estimatedPricePerNight && (
                <p className="mt-4 text-lg font-semibold text-zinc-900">
                  SGD {h.estimatedPricePerNight}
                  <span className="text-xs font-normal text-zinc-500"> / night</span>
                </p>
              )}

              <button
                onClick={() => handleSelectHotel(h)}
                className={`mt-4 w-full px-4 py-2.5 rounded-2xl text-sm font-medium ${
                  selected?.id === h.id
                    ? "bg-[#7A4A2A] text-white"
                    : "bg-zinc-100 text-zinc-800"
                }`}
              >
                {selected?.id === h.id ? "Selected" : "Select"}
              </button>
            </div>
          ))}
        </div>
      )}

      {generated.length === 0 && !loading && (
        <div className="mt-6 p-8 text-center rounded-2xl bg-zinc-50 border border-zinc-200">
          <p className="text-sm text-zinc-600">
            Select filters above, then click "Generate Hotel Options" to see AI-selected hotels
            based on your preferences.
          </p>
        </div>
      )}

      <div className="mt-7 flex justify-end">
        <button
          disabled={!selected}
          onClick={() => setStep(2)}
          className={`px-6 py-3 rounded-2xl text-sm font-medium ${
            selected ? "bg-[#7A4A2A] text-white" : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
          }`}
        >
          Continue → Food
        </button>
      </div>
    </div>
  );
}
