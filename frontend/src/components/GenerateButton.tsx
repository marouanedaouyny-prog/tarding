"use client";

import { useState } from "react";

interface GenerateButtonProps {
  isGenerating: boolean;
  onClick: () => void;
}

export function GenerateButton({ isGenerating, onClick }: GenerateButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 bg-gradient-to-r from-purple-500 via-cyan-400 to-pink-500 text-white font-medium rounded-md hover:bg-gradient-to-br focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 transition-all duration-300 transform hover:scale-105 active:scale-95 ${
        isGenerating ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      disabled={isGenerating}
    >
      {isGenerating ? "Generating..." : "Generate Poster"}
    </button>
  );
}