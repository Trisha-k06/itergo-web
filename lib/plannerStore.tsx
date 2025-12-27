"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { PlannerState, TripBasics, FoodPrefs, AttractionPrefs, FlightOption, HotelOption, HotelFilters } from "./types";

const STORAGE_KEY = "itergo_planner_state_v1";

const defaultTrip: TripBasics = {
  from: "Chennai",
  to: "Singapore",
  startDate: "",
  endDate: "",
  budget: 1200,
  currency: "SGD",
  adults: 1,
  children: 0,
  pace: "balanced",
  priority: "balanced",
};

const defaultFood: FoodPrefs = {
  dietary: "none",
  cuisines: ["local", "cafes"],
  budgetStyle: "mixed",
  mustTryTags: ["hawker"],
};

const defaultAttractions: AttractionPrefs = {
  interests: ["city views", "nature", "culture"],
  pacePerDay: 3,
  budgetSensitivity: "mixed",
  avoidEarlyMornings: false,
  avoidLateNights: false,
};

const defaultHotelFilters: HotelFilters = {
  areas: [],
  sizes: [],
  priceRange: "all",
};

const defaultState: PlannerState = {
  step: 0,
  trip: defaultTrip,
  foodPrefs: defaultFood,
  attractionPrefs: defaultAttractions,
  selectedAttractions: [],
  hotelFilters: defaultHotelFilters,
  generatedItinerary: undefined,
};

type PlannerActions = {
  state: PlannerState;
  setStep: (s: number) => void;
  updateTrip: (patch: Partial<TripBasics>) => void;
  selectFlight: (f: FlightOption) => void;
  selectHotel: (h: HotelOption) => void;
  updateFood: (patch: Partial<FoodPrefs>) => void;
  updateAttractions: (patch: Partial<AttractionPrefs>) => void;
  toggleAttraction: (id: string) => void;
  setGeneratedAttractions: (options: any[]) => void;
  setGeneratedHotels: (options: any[]) => void;
  setGeneratedFood: (options: any[]) => void;
  updateHotelFilters: (filters: Partial<HotelFilters>) => void;
  setGeneratedItinerary: (itinerary: any[]) => void;
  reset: () => void;
};

const PlannerContext = createContext<PlannerActions | null>(null);

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlannerState>(defaultState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PlannerState;
      setState(parsed);
    } catch {
      // ignore
    }
  }, []);

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const actions = useMemo<PlannerActions>(() => {
    return {
      state,
      setStep: (s) => setState((prev) => ({ ...prev, step: s })),
      updateTrip: (patch) =>
        setState((prev) => ({ ...prev, trip: { ...prev.trip, ...patch } })),
      selectFlight: (f) =>
        setState((prev) => ({ ...prev, flightSelected: f })),
      selectHotel: (h) =>
        setState((prev) => ({ ...prev, hotelSelected: h })),
      updateFood: (patch) =>
        setState((prev) => ({ ...prev, foodPrefs: { ...prev.foodPrefs, ...patch } })),
      updateAttractions: (patch) =>
        setState((prev) => ({
          ...prev,
          attractionPrefs: { ...prev.attractionPrefs, ...patch },
        })),
      toggleAttraction: (id) =>
        setState((prev) => {
          const exists = prev.selectedAttractions.includes(id);
          return {
            ...prev,
            selectedAttractions: exists
              ? prev.selectedAttractions.filter((x) => x !== id)
              : [...prev.selectedAttractions, id],
          };
        }),
      setGeneratedAttractions: (options) =>
        setState((prev) => ({ ...prev, generatedAttractions: options })),
      setGeneratedHotels: (options) =>
        setState((prev) => ({ ...prev, generatedHotels: options })),
      setGeneratedFood: (options) =>
        setState((prev) => ({ ...prev, generatedFood: options })),
      updateHotelFilters: (filters) =>
        setState((prev) => ({
          ...prev,
          hotelFilters: { ...(prev.hotelFilters || defaultHotelFilters), ...filters } as HotelFilters,
        })),
      setGeneratedItinerary: (itinerary) =>
        setState((prev) => ({ ...prev, generatedItinerary: itinerary })),
      reset: () => setState(defaultState),
    };
  }, [state]);

  return <PlannerContext.Provider value={actions}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error("usePlanner must be used within PlannerProvider");
  return ctx;
}
