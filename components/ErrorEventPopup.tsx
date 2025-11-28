"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ErrorResult } from "@/lib/types";

interface ErrorEventPopupProps {
  error: ErrorResult | null;
  isLegacy: boolean;
  onClose: () => void;
  autoDismissMs?: number;
}

export default function ErrorEventPopup({
  error,
  isLegacy,
  onClose,
  autoDismissMs = 3000,
}: ErrorEventPopupProps) {
  // Auto-dismiss timer
  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      onClose();
    }, autoDismissMs);

    return () => clearTimeout(timer);
  }, [error, autoDismissMs, onClose]);

  // Escape key handler
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && error) {
        onClose();
      }
    },
    [error, onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const bgColor = isLegacy ? "bg-red-50" : "bg-green-50";
  const borderColor = isLegacy ? "border-red-400" : "border-green-400";
  const textColor = isLegacy ? "text-red-900" : "text-green-900";
  const accentColor = isLegacy ? "text-red-600" : "text-green-600";
  const iconBg = isLegacy ? "bg-red-100" : "bg-green-100";

  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md mx-auto px-4`}
        >
          <div
            className={`${bgColor} ${borderColor} border-2 rounded-xl shadow-lg p-4 cursor-pointer`}
            onClick={onClose}
            role="alert"
            aria-live="polite"
          >
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={`${iconBg} rounded-full p-2 flex-shrink-0`}>
                {isLegacy ? (
                  <svg
                    className="w-5 h-5 text-red-600"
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
                ) : (
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                )}
              </div>

              {/* Content */}
              <div className="flex-1">
                <h4 className={`font-semibold ${textColor}`}>
                  {isLegacy ? error.name : `Prevented: ${error.name}`}
                </h4>
                <p className={`text-sm ${accentColor} mt-1`}>
                  {error.displayMessage}
                </p>

                {isLegacy ? (
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {error.totalCost > 0 && (
                      <span className="text-red-700 font-medium">
                        Cost: ${error.totalCost}
                      </span>
                    )}
                    {error.totalTime > 0 && (
                      <span className="text-red-700 font-medium">
                        Time: {error.totalTime.toFixed(1)} hours
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-green-700 font-medium">
                    {error.preventionMessage}
                  </p>
                )}
              </div>

              {/* Close button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                className={`${accentColor} hover:opacity-70 transition-opacity`}
                aria-label="Dismiss notification"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Progress bar for auto-dismiss */}
            <motion.div
              className={`absolute bottom-0 left-0 h-1 ${isLegacy ? "bg-red-400" : "bg-green-400"} rounded-b-xl`}
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: autoDismissMs / 1000, ease: "linear" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
