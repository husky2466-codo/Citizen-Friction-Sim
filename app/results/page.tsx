"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import SummaryCard from "@/components/SummaryCard";
import ShareableImage from "@/components/ShareableImage";
import { decodeProfile, createShareableUrl } from "@/lib/urlEncoder";
import { runSimulation } from "@/lib/calculator";
import type { LifetimeSummary, UserProfile } from "@/lib/types";

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [summary, setSummary] = useState<LifetimeSummary | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const decodedProfile = decodeProfile(searchParams);
      setProfile(decodedProfile);

      // Run simulation
      const result = runSimulation(decodedProfile);
      setSummary(result);
      setIsLoading(false);
    } catch (err) {
      console.error("Results error:", err);
      setIsLoading(false);
    }
  }, [searchParams]);

  const handleCopyLink = useCallback(async () => {
    if (!profile) return;

    const url = window.location.origin + createShareableUrl(profile);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }, [profile]);

  const handleRunAgain = useCallback(() => {
    router.push("/");
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
        <div className="glass-card p-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500" aria-hidden="true" />
          <span className="sr-only">Loading results...</span>
        </div>
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-12 text-center">
          <h2 className="text-xl font-semibold text-white">No results found</h2>
          <button
            onClick={handleRunAgain}
            className="mt-4 px-6 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
          >
            Start New Simulation
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center">
          <h1 className="text-3xl font-bold text-white mb-2 text-glow">
            Your Results
          </h1>
          <p className="text-slate-300">
            Here&apos;s what your lifetime of government interactions looks like
          </p>
        </header>

        {/* Summary Card */}
        <SummaryCard summary={summary} />

        {/* Share Section */}
        <div className="glass-card-light p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">
            Share Your Results
          </h3>

          <div className="space-y-6">
            {/* Copy Link Button */}
            <div className="flex justify-center">
              <button
                onClick={handleCopyLink}
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
                  copied
                    ? "bg-green-500 text-white"
                    : "bg-amber-500 hover:bg-amber-600 text-white"
                }`}
              >
                {copied ? (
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
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Link Copied!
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
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    Copy Shareable Link
                  </>
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-sm text-gray-500">or</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            {/* Shareable Image */}
            <ShareableImage summary={summary} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-4">
          <button
            onClick={handleRunAgain}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg transition-colors shadow-lg"
          >
            Run Another Simulation
          </button>
        </div>

        {/* Footer Note */}
        <div className="text-center text-sm text-slate-400">
          <p>
            This simulation is for educational purposes. Results are based on
            estimated averages and may vary.
          </p>
          <p className="mt-1">
            Data stays in your browser - we don&apos;t collect any personal information.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
          <div className="glass-card p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500" aria-hidden="true" />
            <span className="sr-only">Loading results...</span>
          </div>
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
