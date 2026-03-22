"use client";

import { useState } from "react";

interface CityInputProps {
  city: string;
  setCity: (city: string) => void;
  country: string;
  setCountry: (country: string) => void;
}

export function CityInput({ city, setCity, country, setCountry }: CityInputProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // TODO: Implement geocoding and poster generation
    setTimeout(() => setIsLoading(false), 2000); // Simulate API call
  };

  return (
    <div className="space-y-4 hover:scale-105 active:scale-95 transition-transform duration-300">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-300 dark:text-zinc-100">
          Enter a city name
        </label>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="e.g., Paris, Tokyo, New York"
          className="input-glass w-full"
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-300 dark:text-zinc-100">
          Country (optional)
        </label>
        <input
          type="text"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          placeholder="e.g., France, Japan, USA"
          className="input-glass w-full"
          disabled={isLoading}
        />
      </div>

      <button
        type="submit"
        onClick={handleSubmit}
        className={`glow-button w-full ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} hover:scale-105 active:scale-95 transition-transform duration-300`}
        disabled={isLoading}
      >
        {isLoading ? "Generating..." : "Generate Poster"}
      </button>
    </div>
  );
}