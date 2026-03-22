"use client";

import { useState } from "react";

interface RadiusSelectorProps {
  radius: string;
  setRadius: (radius: string) => void;
}

const radiusOptions = [
  { id: "neighborhood", label: "Neighborhood", distance: "~5 km" },
  { id: "city_center", label: "City Center", distance: "~10 km", isDefault: true },
  { id: "full_metro", label: "Full Metro", distance: "~18 km" },
  { id: "greater_region", label: "Greater Region", distance: "~25 km" },
];

export function RadiusSelector({ radius, setRadius }: RadiusSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-300 dark:text-zinc-100">
          City Coverage
        </label>
        <div className="flex space-x-3">
          {radiusOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setRadius(option.id)}
              className={`flex-1 px-4 py-2 border border-zinc-300 rounded-md text-sm font-medium transition-colors hover:border-blue-500 hover:bg-blue-50 ${
                radius === option.id
                  ? "border-blue-500 bg-blue-50"
                  : ""
              }`}
            >
              <div className="flex flex-col items-center space-y-1">
                <span className="font-medium text-zinc-300 dark:text-zinc-100">{option.label}</span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">{option.distance}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}