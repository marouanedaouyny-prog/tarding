"use client";

import { useState } from "react";

interface ThemeSelectorProps {
  theme: string;
  setTheme: (theme: string) => void;
}

const themes = [
  { id: "terracotta", label: "Mediterranean Warmth" },
  { id: "noir", label: "Pure Black & White" },
  { id: "midnight_blue", label: "Navy & Gold" },
  { id: "neon_cyberpunk", label: "Electric Pink & Cyan" },
  { id: "blueprint", label: "Architectural Blueprint" },
  { id: "sunset", label: "Warm Oranges & Pinks" },
  { id: "japanese_ink", label: "Minimalist Ink Wash" },
  { id: "warm_beige", label: "Vintage Sepia" },
  { id: "ocean", label: "Blues & Teals" },
  { id: "forest", label: "Deep Greens & Sage" },
  { id: "emerald", label: "Lush Dark Green" },
  { id: "pastel_dream", label: "Soft Muted Pastels" },
  { id: "contrast_zones", label: "High Contrast Urban" },
  { id: "autumn", label: "Burnt Oranges & Reds" },
  { id: "copper_patina", label: "Oxidized Copper" },
  { id: "monochrome_blue", label: "Single Blue Family" },
  { id: "gradient_roads", label: "Smooth Gradient Shading" },
];

export function ThemeSelector({ theme, setTheme }: ThemeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-300 dark:text-zinc-100">
          Choose a Theme
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`${t.id === theme ? "theme-card-selected" : "theme-card"} hover:scale-105 active:scale-95 transition-transform duration-300`}
            >
              <div className="w-16 h-16 mb-2 rounded-lg bg-gradient-to-r from-purple-500 via-cyan-400 to-pink-500 opacity-20">
                {/* Theme preview would go here */}
              </div>
              <span className="text-xs text-center text-zinc-300 dark:text-zinc-100 hover:-translate-y-0.5 transition-transform duration-300">
                {t.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}