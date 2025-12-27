"use client";

import { usePlanner } from "@/lib/plannerStore";

const steps = ["Trip", "Hotels", "Food", "Attractions", "Review"];

export default function Stepper() {
  const { state } = usePlanner();

  return (
    <div className="rounded-3xl bg-white border border-zinc-200 shadow-sm p-5">
      <div className="flex flex-wrap gap-2">
        {steps.map((label, i) => {
          const active = i === state.step;
          const done = i < state.step;

          return (
            <div
              key={label}
              className={`px-4 py-2 rounded-2xl text-sm ${
                active
                  ? "bg-zinc-900 text-white"
                  : done
                  ? "bg-zinc-100 text-zinc-700"
                  : "bg-zinc-50 text-zinc-500"
              }`}
            >
              {i + 1}. {label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
