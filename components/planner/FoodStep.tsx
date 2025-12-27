"use client";

import { useState } from "react";
import { usePlanner } from "@/lib/plannerStore";
import type { GeneratedFoodOption } from "@/lib/types";

const cuisineOptions = ["local", "indian", "japanese", "korean", "western", "cafes", "desserts"];
const mustTryOptions = ["hawker", "signature dishes", "cafes", "dessert spots", "fine dining"];

export default function FoodStep() {
  const { state, setStep, updateFood, setGeneratedFood } = usePlanner();
  const prefs = state.foodPrefs;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generated = state.generatedFood || [];

  const toggle = (arr: string[], v: string) =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "food",
          preferences: {
            dietary: prefs.dietary,
            cuisines: prefs.cuisines,
            budgetStyle: prefs.budgetStyle,
            mustTryTags: prefs.mustTryTags,
            budget: state.trip.budget,
          },
          anchorAttractionIds: state.selectedAttractions || [],
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate food options");
      }

      const data = await res.json();
      setGeneratedFood(data.options || []);
    } catch (err: any) {
      setError(err.message || "Failed to generate food options");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
      <h2 className="text-lg font-semibold text-zinc-900">Food</h2>
      <p className="mt-2 text-zinc-600 text-sm">
        Tell us your dietary needs and what you actually like eating.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dietary */}
        <div className="rounded-2xl border border-zinc-200 p-5">
          <p className="text-sm font-medium text-zinc-900">Dietary</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["none", "veg", "vegan", "halal"].map((d) => (
              <button
                key={d}
                onClick={() => updateFood({ dietary: d as any })}
                className={`px-4 py-2 rounded-2xl text-sm ${
                  prefs.dietary === d
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-100 text-zinc-700"
                }`}
              >
                {d.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Budget style */}
        <div className="rounded-2xl border border-zinc-200 p-5">
          <p className="text-sm font-medium text-zinc-900">Food budget style</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {["street", "mixed", "premium"].map((b) => (
              <button
                key={b}
                onClick={() => updateFood({ budgetStyle: b as any })}
                className={`px-4 py-2 rounded-2xl text-sm ${
                  prefs.budgetStyle === b
                    ? "bg-zinc-900 text-white"
                    : "bg-zinc-100 text-zinc-700"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Cuisines */}
        <div className="rounded-2xl border border-zinc-200 p-5 md:col-span-2">
          <p className="text-sm font-medium text-zinc-900">Cuisines you want</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {cuisineOptions.map((c) => (
              <button
                key={c}
                onClick={() => updateFood({ cuisines: toggle(prefs.cuisines, c) })}
                className={`px-4 py-2 rounded-2xl text-sm ${
                  prefs.cuisines.includes(c)
                    ? "bg-[#7A4A2A] text-white"
                    : "bg-zinc-100 text-zinc-700"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Must-try tags */}
        <div className="rounded-2xl border border-zinc-200 p-5 md:col-span-2">
          <p className="text-sm font-medium text-zinc-900">Must-try vibe</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {mustTryOptions.map((m) => (
              <button
                key={m}
                onClick={() => updateFood({ mustTryTags: toggle(prefs.mustTryTags, m) })}
                className={`px-4 py-2 rounded-2xl text-sm ${
                  prefs.mustTryTags.includes(m)
                    ? "bg-[#7A4A2A] text-white"
                    : "bg-zinc-100 text-zinc-700"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate Food Options Section */}
      <div className="mt-6 rounded-2xl border border-zinc-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-zinc-900">Food Recommendations</p>
            <p className="mt-1 text-xs text-zinc-600">
              Get AI-selected food places based on your preferences
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-5 py-2.5 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "✨ Generating..." : "Generate Food Options"}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {generated.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
            {generated.map((food: GeneratedFoodOption) => (
              <div
                key={food.id}
                className="rounded-xl border border-zinc-200 p-4 hover:border-zinc-300 transition"
              >
                <p className="text-sm font-semibold text-zinc-900">{food.name}</p>
                <p className="mt-1 text-xs text-zinc-600">{food.why}</p>
                {food.tags && food.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {food.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-0.5 rounded-lg bg-zinc-100 text-zinc-700"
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
          <p className="text-xs text-zinc-500 italic">
            Click "Generate Food Options" to see recommendations
          </p>
        )}
      </div>

      <div className="mt-7 flex items-center justify-between">
        <button
          onClick={() => setStep(1)}
          className="px-6 py-3 rounded-2xl bg-zinc-100 text-zinc-700 text-sm"
        >
          ← Back
        </button>

        <button
          onClick={() => setStep(3)}
          className="px-6 py-3 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium"
        >
          Continue → Attractions
        </button>
      </div>
    </div>
  );
}
