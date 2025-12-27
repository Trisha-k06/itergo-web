"use client";

import { usePlanner } from "@/lib/plannerStore";

export default function TripStep() {
  const { state, setStep, updateTrip } = usePlanner();
  const { trip } = state;

  const handleContinue = () => {
    // Validate that dates and budget are set
    if (!trip.startDate || !trip.endDate) {
      alert("Please set your trip dates");
      return;
    }
    if (trip.budget <= 0) {
      alert("Please set your budget");
      return;
    }
    setStep(1); // Go to hotels
  };

  return (
    <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-8">
      <h2 className="text-lg font-semibold text-zinc-900">Trip Details</h2>
      <p className="mt-2 text-zinc-600 text-sm">
        Set your travel dates, budget, and preferences.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dates */}
        <div className="rounded-2xl border border-zinc-200 p-5">
          <p className="text-sm font-medium text-zinc-900">Trip Dates</p>
          <div className="mt-3 space-y-3">
            <div>
              <label className="text-xs text-zinc-500">Start Date</label>
              <input
                type="date"
                value={trip.startDate}
                onChange={(e) => updateTrip({ startDate: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">End Date</label>
              <input
                type="date"
                value={trip.endDate}
                onChange={(e) => updateTrip({ endDate: e.target.value })}
                min={trip.startDate || new Date().toISOString().split("T")[0]}
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Budget */}
        <div className="rounded-2xl border border-zinc-200 p-5">
          <p className="text-sm font-medium text-zinc-900">Budget</p>
          <div className="mt-3 space-y-3">
            <div>
              <label className="text-xs text-zinc-500">Currency</label>
              <select
                value={trip.currency}
                onChange={(e) => updateTrip({ currency: e.target.value as any })}
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              >
                <option value="SGD">SGD</option>
                <option value="USD">USD</option>
                <option value="INR">INR</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500">Total Budget</label>
              <input
                type="number"
                value={trip.budget}
                onChange={(e) => updateTrip({ budget: parseFloat(e.target.value) || 0 })}
                min="0"
                step="100"
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Travelers */}
        <div className="rounded-2xl border border-zinc-200 p-5">
          <p className="text-sm font-medium text-zinc-900">Travelers</p>
          <div className="mt-3 space-y-3">
            <div>
              <label className="text-xs text-zinc-500">Adults</label>
              <input
                type="number"
                value={trip.adults}
                onChange={(e) => updateTrip({ adults: parseInt(e.target.value) || 1 })}
                min="1"
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500">Children</label>
              <input
                type="number"
                value={trip.children}
                onChange={(e) => updateTrip({ children: parseInt(e.target.value) || 0 })}
                min="0"
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="rounded-2xl border border-zinc-200 p-5">
          <p className="text-sm font-medium text-zinc-900">Travel Style</p>
          <div className="mt-3 space-y-3">
            <div>
              <label className="text-xs text-zinc-500">Pace</label>
              <select
                value={trip.pace}
                onChange={(e) => updateTrip({ pace: e.target.value as any })}
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              >
                <option value="relaxed">Relaxed</option>
                <option value="balanced">Balanced</option>
                <option value="packed">Packed</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500">Priority</label>
              <select
                value={trip.priority}
                onChange={(e) => updateTrip({ priority: e.target.value as any })}
                className="mt-1 w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7A4A2A] focus:border-transparent"
              >
                <option value="cheapest">Cheapest</option>
                <option value="balanced">Balanced</option>
                <option value="comfort">Comfort</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7 flex justify-end">
        <button
          onClick={handleContinue}
          className="px-6 py-3 rounded-2xl bg-[#7A4A2A] text-white text-sm font-medium hover:opacity-95 transition"
        >
          Continue → Hotels
        </button>
      </div>
    </div>
  );
}

