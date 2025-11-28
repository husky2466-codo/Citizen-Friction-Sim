"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import TimelineColumn from "./TimelineColumn";
import RunningTotals from "./RunningTotals";
import ErrorEventPopup from "./ErrorEventPopup";
import type { LifetimeSummary, ErrorResult } from "@/lib/types";

interface SimulationViewProps {
  summary: LifetimeSummary;
  onComplete: () => void;
}

type PlaybackSpeed = 0.5 | 1 | 2;

export default function SimulationView({
  summary,
  onComplete,
}: SimulationViewProps) {
  const [currentYearIndex, setCurrentYearIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [selectedError, setSelectedError] = useState<ErrorResult | null>(null);
  const [errorIsLegacy, setErrorIsLegacy] = useState(true);

  const currentYear = summary.yearResults[currentYearIndex];
  const totalYears = summary.yearResults.length;
  const progress = ((currentYearIndex + 1) / totalYears) * 100;

  // Auto-advance years when playing
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(
      () => {
        setCurrentYearIndex((prev) => {
          if (prev >= totalYears - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      },
      1000 / playbackSpeed
    );

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, totalYears]);

  // Check if simulation is complete
  useEffect(() => {
    if (currentYearIndex >= totalYears - 1 && !isPlaying) {
      // Small delay before transitioning to results
      const timer = setTimeout(() => {
        onComplete();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentYearIndex, totalYears, isPlaying, onComplete]);

  const handleErrorClick = useCallback((error: ErrorResult, isLegacy: boolean) => {
    setSelectedError(error);
    setErrorIsLegacy(isLegacy);
  }, []);

  const handlePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleSpeedChange = useCallback((speed: PlaybackSpeed) => {
    setPlaybackSpeed(speed);
  }, []);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setCurrentYearIndex(value);
    setIsPlaying(false);
  }, []);

  const handleSkipToEnd = useCallback(() => {
    setCurrentYearIndex(totalYears - 1);
    setIsPlaying(false);
  }, [totalYears]);

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-2xl font-bold text-white text-glow">
            Citizen Friction Simulation
          </h1>
          <p className="text-slate-300">
            Year {currentYear.year} | Age {currentYear.age}
          </p>
        </header>

        {/* Progress Bar */}
        <div className="glass-card p-3">
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-400 w-20">
              Year {currentYearIndex + 1}/{totalYears}
            </span>
            <div className="flex-1 relative">
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={totalYears - 1}
                value={currentYearIndex}
                onChange={handleSliderChange}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
                aria-label="Simulation progress"
              />
            </div>
            <span className="text-sm text-slate-400 w-16 text-right">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Timeline Columns */}
        <div className="flex flex-col md:flex-row gap-4">
          <TimelineColumn
            systemType="legacy"
            yearResult={currentYear}
            onErrorClick={(error) => handleErrorClick(error, true)}
          />
          <TimelineColumn
            systemType="modern"
            yearResult={currentYear}
            onErrorClick={(error) => handleErrorClick(error, false)}
          />
        </div>

        {/* Running Totals */}
        <RunningTotals
          yearResults={summary.yearResults}
          currentYearIndex={currentYearIndex}
        />

        {/* Playback Controls */}
        <div className="glass-card p-4 flex flex-wrap items-center justify-center gap-4 md:gap-6">
          {/* Play/Pause */}
          <button
            onClick={handlePlayPause}
            className="p-3 rounded-full bg-amber-500 hover:bg-amber-600 text-white transition-colors shadow-lg"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Speed Controls */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400 hidden sm:inline">Speed:</span>
            {([0.5, 1, 2] as PlaybackSpeed[]).map((speed) => (
              <button
                key={speed}
                onClick={() => handleSpeedChange(speed)}
                className={`px-2 sm:px-3 py-1 rounded text-sm transition-colors ${
                  playbackSpeed === speed
                    ? "bg-amber-500 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
                aria-label={`Set speed to ${speed}x`}
                aria-pressed={playbackSpeed === speed}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* Skip to End */}
          <button
            onClick={handleSkipToEnd}
            className="flex items-center gap-1 px-3 sm:px-4 py-2 rounded bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
          >
            <span className="text-sm hidden sm:inline">Skip to Results</span>
            <span className="text-sm sm:hidden">Skip</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 5l7 7-7 7M5 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        {/* Life Events Display */}
        {currentYear.lifeEvents.length > 0 && (
          <div className="glass-card border-amber-500/30 p-3">
            <h4 className="text-sm font-semibold text-amber-400 mb-2">
              Life Events This Year
            </h4>
            <div className="flex flex-wrap gap-2">
              {currentYear.lifeEvents.map((event, index) => (
                <span
                  key={`${event.type}-${index}`}
                  className="px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-sm border border-amber-500/30"
                >
                  {formatLifeEvent(event.type)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error Popup */}
      <ErrorEventPopup
        error={selectedError}
        isLegacy={errorIsLegacy}
        onClose={() => setSelectedError(null)}
      />
    </div>
  );
}

function formatLifeEvent(type: string): string {
  const labels: Record<string, string> = {
    move: "Moved",
    marriage: "Got Married",
    divorce: "Got Divorced",
    child_born: "Had a Child",
    job_change: "Changed Jobs",
    retirement: "Retired",
  };
  return labels[type] || type;
}
