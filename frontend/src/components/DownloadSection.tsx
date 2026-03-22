"use client";

import { useState } from "react";

interface DownloadSectionProps {
  isGenerated: boolean;
  isPro: boolean;
  onDownload: () => void;
}

export function DownloadSection({ isGenerated, isPro, onDownload }: DownloadSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Download Options
        </label>
        <div className="flex space-x-3">
          <button
            onClick={onDownload}
            className={`flex-1 px-4 py-2 border border-zinc-300 rounded-md text-sm font-medium transition-colors hover:border-blue-500 hover:bg-blue-50 ${
              !isGenerated ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={!isGenerated}
          >
            Download Poster
          </button>
          <button
            onClick={() => {}} // Placeholder for pro upgrade
            className={`flex-1 px-4 py-2 border border-zinc-300 rounded-md text-sm font-medium transition-colors hover:border-blue-500 hover:bg-blue-50 ${
              isPro ? "border-blue-500 bg-blue-50" : ""
            }`}
          >
            {isPro ? "Pro Plan Active" : "Upgrade to Pro"}
          </button>
        </div>
      </div>
    </div>
  );
}