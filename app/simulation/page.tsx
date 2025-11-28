"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SimulationView from "@/components/SimulationView";
import { decodeProfile, encodeProfile } from "@/lib/urlEncoder";
import { runSimulation } from "@/lib/calculator";
import type { LifetimeSummary, UserProfile } from "@/lib/types";

function SimulationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [summary, setSummary] = useState<LifetimeSummary | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const decodedProfile = decodeProfile(searchParams);
      setProfile(decodedProfile);

      // Run simulation
      const result = runSimulation(decodedProfile);
      setSummary(result);
      setIsLoading(false);
    } catch (err) {
      console.error("Simulation error:", err);
      setError("Failed to run simulation. Please try again.");
      setIsLoading(false);
    }
  }, [searchParams]);

  const handleComplete = useCallback(() => {
    if (profile) {
      const params = encodeProfile(profile);
      router.push(`/results?${params.toString()}`);
    }
  }, [profile, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
        <div className="glass-card p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4" aria-hidden="true" />
          <h2 className="text-xl font-semibold text-white">
            Running Your Simulation...
          </h2>
          <p className="text-slate-400 mt-2">
            Calculating your lifetime of government interactions
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="alert" aria-live="assertive">
        <div className="glass-card p-12 text-center max-w-md mx-auto">
          <div className="bg-red-500/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4" aria-hidden="true">
            <svg
              className="w-8 h-8 text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            Simulation Error
          </h2>
          <p className="text-slate-400 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors focus:ring-2 focus:ring-amber-300 focus:ring-offset-2 focus:ring-offset-slate-900 font-medium"
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  return <SimulationView summary={summary} onComplete={handleComplete} />;
}

export default function SimulationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
          <div className="glass-card p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500" aria-hidden="true" />
            <span className="sr-only">Loading simulation...</span>
          </div>
        </div>
      }
    >
      <SimulationContent />
    </Suspense>
  );
}
