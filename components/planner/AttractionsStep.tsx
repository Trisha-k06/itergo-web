"use client";

import { useState } from "react";
import { usePlanner } from "@/lib/plannerStore";
import type { GeneratedAttractionOption } from "@/lib/types";

export default function AttractionsStep() {
  const { state, setStep, toggleAttraction, setGeneratedAttractions } = usePlanner();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generated = state.generatedAttractions || [];
  const selected = state.selectedAttractions || [];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "attractions",
          preferences: {
            interests: state.attractionPrefs.interests,
            pace: state.trip.pace,
            budgetSensitivity: state.attractionPrefs.budgetSensitivity,
            pacePerDay: state.attractionPrefs.pacePerDay,
            avoidEarlyMornings: state.attractionPrefs.avoidEarlyMornings,
            avoidLateNights: state.attractionPrefs.avoidLateNights,
          },
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate attractions");
      }

      const data = await res.json();
      setGeneratedAttractions(data.options || []);
    } catch (err: any) {
      setError(err.message || "Failed to generate attractions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
      <h2 className="text-lg font-semibold text-zinc-900">Attractions</h2>
      <p className="mt-2 text-zinc-600 text-sm">
        Select attractions that match your interests and pace.
      </p>

      <div className="mt-5 flex gap-3">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="px-5 py-2.5 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "✨ Generating..." : "Generate Attraction Options"}
        </button>
        <button
          onClick={() => setStep(2)}
          className="px-5 py-2.5 rounded-2xl bg-zinc-100 text-zinc-700 text-sm"
        >
          ← Back
        </button>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {generated.length > 0 && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {generated.map((attr: GeneratedAttractionOption) => (
            <div
              key={attr.id}
              className={`rounded-2xl border p-5 cursor-pointer transition ${
                selected.includes(attr.id)
                  ? "border-[#7A4A2A] bg-[#7A4A2A]/5"
                  : "border-zinc-200 hover:border-zinc-300"
              }`}
              onClick={() => toggleAttraction(attr.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-zinc-900">{attr.name}</p>
                  <p className="mt-1 text-xs text-zinc-600">{attr.why}</p>
                  {attr.suggestedDurationHours && (
                    <p className="mt-2 text-xs text-zinc-500">
                      ⏱️ ~{attr.suggestedDurationHours} hours
                    </p>
                  )}
                </div>
                <div
                  className={`ml-3 w-5 h-5 rounded border-2 flex items-center justify-center ${
                    selected.includes(attr.id)
                      ? "border-[#7A4A2A] bg-[#7A4A2A]"
                      : "border-zinc-300"
                  }`}
                >
                  {selected.includes(attr.id) && (
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </div>
              </div>
              {attr.tags && attr.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {attr.tags.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-1 rounded-xl bg-zinc-100 text-zinc-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {generated.length === 0 && !loading && (
        <div className="mt-6 p-8 text-center rounded-2xl bg-zinc-50 border border-zinc-200">
          <p className="text-sm text-zinc-600">
            Click "Generate Attraction Options" to see AI-selected attractions based on your
            preferences.
          </p>
        </div>
      )}

      <div className="mt-7 flex justify-end">
        <button
          disabled={selected.length === 0}
          onClick={() => setStep(4)}
          className={`px-6 py-3 rounded-2xl text-sm font-medium ${
            selected.length > 0
              ? "bg-[#7A4A2A] text-white"
              : "bg-zinc-200 text-zinc-500 cursor-not-allowed"
          }`}
        >
          Continue → Review ({selected.length} selected)
        </button>
      </div>
    </div>
  );
}

