"use client";

import { useState } from "react";

interface PosterPreviewProps {
  isGenerating: boolean;
  previewUrl: string | null;
  isGenerated: boolean;
}

export function PosterPreview({ isGenerating, previewUrl, isGenerated }: PosterPreviewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <label className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Preview
        </label>
        {isGenerating ? (
          <div className="aspect-w-1 aspect-h-1 bg-gray-200 rounded animate-pulse dark:bg-zinc-700 flex items-center justify-center">
            <div className="text-zinc-500 dark:text-zinc-400">Generating...</div>
          </div>
        ) : previewUrl ? (
          <img
            src={previewUrl}
            alt="Poster preview"
            className="rounded-lg shadow-lg"
            style={{ maxWidth: "100%", height: "auto" }}
          />
        ) : (
          <div className="aspect-w-1 aspect-h-1 bg-gray-200 rounded dark:bg-zinc-700 flex items-center justify-center">
            <div className="text-zinc-500 dark:text-zinc-400">Your poster will appear here</div>
          </div>
        )}
      </div>
    </div>
  );
}