"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import InputForm from "@/components/InputForm";
import type { UserProfile } from "@/lib/types";
import { encodeProfile } from "@/lib/urlEncoder";

export default function Home() {
  const router = useRouter();

  const handleSubmit = useCallback(
    (profile: UserProfile) => {
      const params = encodeProfile(profile);
      router.push(`/simulation?${params.toString()}`);
    },
    [router]
  );

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4 text-glow">
            Citizen Friction Simulator
          </h1>
          <p className="text-lg text-slate-300 max-w-xl mx-auto leading-relaxed">
            Discover the hidden cost of government bureaucracy over your lifetime.
            Compare the legacy system to what a modern, automated system could look like.
          </p>
        </header>

        {/* Form Card */}
        <div className="glass-card-light p-6 sm:p-8 animate-fade-in">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">
            Tell us about yourself
          </h2>
          <InputForm onSubmit={handleSubmit} />
        </div>

        {/* Info Section */}
        <div className="mt-8 text-center text-sm text-slate-400">
          <p>
            Your data stays in your browser. We don&apos;t collect or store any personal information.
          </p>
        </div>

        {/* How it works */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg
                className="w-6 h-6 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="font-medium text-white mb-1">Enter Your Info</h3>
            <p className="text-sm text-slate-400">
              Basic details about your life situation
            </p>
          </div>
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg
                className="w-6 h-6 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="font-medium text-white mb-1">Watch the Simulation</h3>
            <p className="text-sm text-slate-400">
              See year-by-year comparison of both systems
            </p>
          </div>
          <div className="glass-card p-6 text-center">
            <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg
                className="w-6 h-6 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
            </div>
            <h3 className="font-medium text-white mb-1">Share Your Results</h3>
            <p className="text-sm text-slate-400">
              Download and share your personalized stats
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
