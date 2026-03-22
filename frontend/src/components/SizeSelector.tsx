"use client";

import { useState } from "react";

interface SizeSelectorProps {
  size: string;
  setSize: (size: string) => void;
}

const sizes = [
  { id: "square", label: "Square", dimensions: "1:1", useCase: "Instagram / digital display", icon: "▢" },
  { id: "portrait", label: "Portrait", dimensions: "3:4", useCase: "Standard wall poster", icon: "⬜" },
  { id: "landscape", label: "Landscape", dimensions: "4:3", useCase: "Desktop / wide format", icon: "▭" },
  { id: "a4", label: "A4", dimensions: "A4 ratio", useCase: "Print-ready", icon: "📄" },
];

export function SizeSelector({ size, setSize }: SizeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-300 dark:text-zinc-100">
          Select Size
        </label>
        <div className="grid grid-cols-2 gap-3">
          {sizes.map((s) => (
            <button
              key={s.id}
              onClick={() => setSize(s.id)}
              className={`${size === s.id ? "size-card-selected" : "size-card"} hover:scale-105 active:scale-95 transition-transform duration-300`}
            >
              <div className="text-2xl">{s.icon}</div>
              <div className="flex-1 aspect-[1/1] mb-2 rounded-lg bg-gradient-to-r from-purple-500 via-cyan-400 to-pink-500 opacity-10">
                {/* Size preview would go here */}
              </div>
              <div className="space-y-1 text-center">
                <span className="font-medium text-zinc-300 dark:text-zinc-100">{s.label}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-500">{s.dimensions}</span>
                <span className="text-xs text-zinc-300 dark:text-zinc-200">{s.useCase}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}