"use client";

import { usePlanner } from "@/lib/plannerStore";
import Stepper from "@/components/planner/Stepper";
import TripStep from "@/components/planner/TripStep";
import FlightsStep from "@/components/planner/FlightsStep";
import HotelsStep from "@/components/planner/HotelsStep";
import FoodStep from "@/components/planner/FoodStep";
import AttractionsStep from "@/components/planner/AttractionsStep";
import ReviewStep from "@/components/planner/ReviewStep";

export default function PlannerPage() {
  const { state } = usePlanner();

  return (
    <div className="min-h-screen bg-[#CDCDCD]">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-semibold text-zinc-900">
          Trip Planner
        </h1>
        <p className="mt-2 text-zinc-600">
          Fill details step-by-step — then Itergo generates your full itinerary.
        </p>

        <div className="mt-6">
          <Stepper />
        </div>

        <div className="mt-6">
          {state.step === 0 && <TripStep />}
          {state.step === 1 && <HotelsStep />}
          {state.step === 2 && <FoodStep />}
          {state.step === 3 && <AttractionsStep />}
          {state.step === 4 && <ReviewStep />}
        </div>
      </div>
    </div>
  );
}
