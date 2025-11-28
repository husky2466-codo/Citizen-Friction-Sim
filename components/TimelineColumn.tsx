"use client";

import { motion } from "framer-motion";
import type { YearResult, ErrorResult, ObligationResult } from "@/lib/types";

interface TimelineColumnProps {
  systemType: "legacy" | "modern";
  yearResult: YearResult;
  onErrorClick?: (error: ErrorResult) => void;
}

export default function TimelineColumn({
  systemType,
  yearResult,
  onErrorClick,
}: TimelineColumnProps) {
  const isLegacy = systemType === "legacy";
  const systemData = isLegacy ? yearResult.legacy : yearResult.modern;
  const errors = isLegacy ? yearResult.legacy.errors : yearResult.modern.errorsPrevented;

  const bgColor = isLegacy ? "bg-legacy-bg" : "bg-modern-bg";
  const borderColor = isLegacy ? "border-legacy-border" : "border-modern-border";
  const textColor = isLegacy ? "text-legacy-text" : "text-modern-text";

  return (
    <div className={`flex-1 min-w-0 ${bgColor} rounded-xl p-3 sm:p-4 border-2 ${borderColor}`}>
      {/* Header */}
      <div className={`text-center mb-3 sm:mb-4 pb-2 sm:pb-3 border-b ${borderColor}`}>
        <h3 className={`text-base sm:text-lg font-bold ${textColor}`}>
          {isLegacy ? "Legacy System" : "Modern System"}
        </h3>
        <p className="text-xs sm:text-sm text-gray-600">Age {yearResult.age}</p>
      </div>

      {/* Obligations */}
      <div className="space-y-2 mb-4">
        <h4 className={`text-sm font-semibold ${textColor}`}>
          Obligations ({systemData.obligations.length})
        </h4>
        <div className="space-y-1 max-h-40 overflow-y-auto">
          {systemData.obligations.map((obligation, index) => (
            <ObligationItem
              key={`${obligation.obligationId}-${index}`}
              obligation={obligation}
              isLegacy={isLegacy}
            />
          ))}
        </div>
      </div>

      {/* Errors/Prevented */}
      {errors.length > 0 && (
        <div className="space-y-2 mb-4">
          <h4 className={`text-sm font-semibold ${isLegacy ? "text-red-700" : "text-green-700"}`}>
            {isLegacy ? `Errors (${errors.length})` : `Prevented (${errors.length})`}
          </h4>
          <div className="space-y-1">
            {errors.map((error, index) => (
              <ErrorItem
                key={`${error.errorId}-${index}`}
                error={error}
                isLegacy={isLegacy}
                onClick={() => onErrorClick?.(error)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Year Summary */}
      <div className={`pt-3 border-t ${borderColor}`}>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <SummaryItem
            label="Hours"
            value={systemData.hours.toFixed(1)}
            textColor={textColor}
          />
          <SummaryItem
            label="Fees"
            value={`$${systemData.fees.toFixed(0)}`}
            textColor={textColor}
          />
          {isLegacy && (
            <SummaryItem
              label="Penalties"
              value={`$${systemData.penalties.toFixed(0)}`}
              textColor="text-red-600"
              highlight={systemData.penalties > 0}
            />
          )}
          <SummaryItem
            label="Forms"
            value={systemData.forms.toString()}
            textColor={textColor}
          />
          <SummaryItem
            label="Visits"
            value={systemData.physicalVisits.toString()}
            textColor={textColor}
          />
          {isLegacy && (
            <SummaryItem
              label="Deadlines"
              value={systemData.deadlinesTracked.toString()}
              textColor={textColor}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface ObligationItemProps {
  obligation: ObligationResult;
  isLegacy: boolean;
}

function ObligationItem({ obligation, isLegacy }: ObligationItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: isLegacy ? -10 : 10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between text-xs bg-white/50 rounded px-2 py-1"
    >
      <span className="truncate flex-1">{obligation.name}</span>
      <span className="text-gray-500 ml-2 whitespace-nowrap">
        {obligation.timeSpent > 0 && `${obligation.timeSpent.toFixed(1)}h`}
        {obligation.feePaid > 0 && ` $${obligation.feePaid}`}
      </span>
    </motion.div>
  );
}

interface ErrorItemProps {
  error: ErrorResult;
  isLegacy: boolean;
  onClick?: () => void;
}

function ErrorItem({ error, isLegacy, onClick }: ErrorItemProps) {
  const bgColor = isLegacy ? "bg-red-100" : "bg-green-100";
  const textColor = isLegacy ? "text-red-800" : "text-green-800";
  const borderColor = isLegacy ? "border-red-300" : "border-green-300";

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className={`w-full text-left ${bgColor} ${textColor} border ${borderColor} rounded px-2 py-1 text-xs transition-colors focus:ring-2 focus:ring-offset-1 ${isLegacy ? "focus:ring-red-400" : "focus:ring-green-400"}`}
      aria-label={isLegacy ? `Error: ${error.name}. Click for details.` : `Prevented error: ${error.name}. Click for details.`}
    >
      <div className="font-medium">{error.name}</div>
      {isLegacy ? (
        <div className="text-red-600">
          -${error.totalCost} | {error.totalTime.toFixed(1)}h to resolve
        </div>
      ) : (
        <div className="text-green-600 text-xs">{error.preventionMessage}</div>
      )}
    </motion.button>
  );
}

interface SummaryItemProps {
  label: string;
  value: string;
  textColor: string;
  highlight?: boolean;
}

function SummaryItem({ label, value, textColor, highlight }: SummaryItemProps) {
  return (
    <div
      className={`${highlight ? "bg-red-100 rounded px-1" : ""} ${textColor}`}
    >
      <span className="text-gray-500">{label}: </span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
