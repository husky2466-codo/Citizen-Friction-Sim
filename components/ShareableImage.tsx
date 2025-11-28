"use client";

import { useRef, useCallback, useState } from "react";
import { toPng } from "html-to-image";
import type { LifetimeSummary } from "@/lib/types";

interface ShareableImageProps {
  summary: LifetimeSummary;
}

export default function ShareableImage({ summary }: ShareableImageProps) {
  const imageRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!imageRef.current) return;

    setIsGenerating(true);
    try {
      const dataUrl = await toPng(imageRef.current, {
        width: 1200,
        height: 630,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });

      const link = document.createElement("a");
      link.download = "citizen-friction-results.png";
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image:", err);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const { legacy, modern, comparison, yearsSimulated } = summary;

  return (
    <div className="space-y-4">
      {/* Preview of shareable image */}
      <div className="border border-gray-200 rounded-lg overflow-hidden shadow-lg">
        <div
          ref={imageRef}
          style={{ width: "600px", height: "315px" }}
          className="bg-white p-6 mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              CITIZEN FRICTION SIMULATOR
            </h2>
            <p className="text-sm text-gray-600">
              Your lifetime government burden ({yearsSimulated} years)
            </p>
          </div>

          {/* Comparison Boxes */}
          <div className="flex gap-4 mb-4">
            {/* Legacy Box */}
            <div className="flex-1 bg-red-50 border-2 border-red-300 rounded-lg p-3">
              <h3 className="text-sm font-bold text-red-900 text-center mb-2">
                LEGACY SYSTEM
              </h3>
              <div className="space-y-1 text-center">
                <div className="text-2xl font-bold text-red-700">
                  {legacy.totalHours.toFixed(0)} hours
                </div>
                <div className="text-lg font-semibold text-red-600">
                  ${(legacy.totalFees + legacy.totalPenalties).toLocaleString()} total
                </div>
                <div className="text-sm text-red-500">
                  {legacy.totalErrors} mistakes
                </div>
              </div>
            </div>

            {/* Modern Box */}
            <div className="flex-1 bg-green-50 border-2 border-green-300 rounded-lg p-3">
              <h3 className="text-sm font-bold text-green-900 text-center mb-2">
                MODERN SYSTEM
              </h3>
              <div className="space-y-1 text-center">
                <div className="text-2xl font-bold text-green-700">
                  {modern.totalHours.toFixed(0)} hours
                </div>
                <div className="text-lg font-semibold text-green-600">
                  ${modern.totalFees.toLocaleString()} total
                </div>
                <div className="text-sm text-green-500">
                  {modern.errorsPrevented} prevented
                </div>
              </div>
            </div>
          </div>

          {/* Savings Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg p-3 text-white text-center">
            <p className="text-sm opacity-90">You would save</p>
            <p className="text-lg font-bold">
              {comparison.hoursSaved.toFixed(0)} hours and ${comparison.moneySaved.toLocaleString()}
            </p>
            <p className="text-sm opacity-90">with a modern system</p>
          </div>

          {/* Footer */}
          <div className="mt-3 text-center text-xs text-gray-500">
            citizenfriction.com
          </div>
        </div>
      </div>

      {/* Download Button */}
      <div className="text-center">
        <button
          onClick={handleDownload}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
              Generating...
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Download Image
            </>
          )}
        </button>
        <p className="mt-2 text-sm text-gray-500">
          1200x630 px - Perfect for social media
        </p>
      </div>
    </div>
  );
}
