"use client";

import { motion } from "framer-motion";
import type { YearResult } from "@/lib/types";

interface RunningTotalsProps {
  yearResults: YearResult[];
  currentYearIndex: number;
}

export default function RunningTotals({
  yearResults,
  currentYearIndex,
}: RunningTotalsProps) {
  // Calculate running totals up to current year
  const totals = calculateRunningTotals(yearResults, currentYearIndex);

  return (
    <div className="bg-white rounded-xl shadow-lg p-3 sm:p-4 border border-gray-200">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Legacy Column */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-legacy-text text-center border-b border-legacy-border pb-2">
            Legacy System
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <TotalItem
              label="Hours"
              value={totals.legacy.hours.toFixed(1)}
              unit="hrs"
              color="text-legacy-text"
            />
            <TotalItem
              label="Fees"
              value={`$${totals.legacy.fees.toLocaleString()}`}
              color="text-legacy-text"
            />
            <TotalItem
              label="Penalties"
              value={`$${totals.legacy.penalties.toLocaleString()}`}
              color="text-red-600"
              highlight={totals.legacy.penalties > 0}
            />
            <TotalItem
              label="Errors"
              value={totals.legacy.errors.toString()}
              color="text-red-600"
              highlight={totals.legacy.errors > 0}
            />
            <TotalItem
              label="Forms"
              value={totals.legacy.forms.toString()}
              color="text-legacy-text"
            />
            <TotalItem
              label="Visits"
              value={totals.legacy.visits.toString()}
              color="text-legacy-text"
            />
          </div>
        </div>

        {/* Modern Column */}
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-modern-text text-center border-b border-modern-border pb-2">
            Modern System
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <TotalItem
              label="Hours"
              value={totals.modern.hours.toFixed(1)}
              unit="hrs"
              color="text-modern-text"
            />
            <TotalItem
              label="Fees"
              value={`$${totals.modern.fees.toLocaleString()}`}
              color="text-modern-text"
            />
            <TotalItem
              label="Penalties"
              value="$0"
              color="text-green-600"
            />
            <TotalItem
              label="Prevented"
              value={totals.modern.prevented.toString()}
              color="text-green-600"
              highlight={totals.modern.prevented > 0}
            />
            <TotalItem
              label="Forms"
              value={totals.modern.forms.toString()}
              color="text-modern-text"
            />
            <TotalItem
              label="Visits"
              value={totals.modern.visits.toString()}
              color="text-modern-text"
            />
          </div>
        </div>
      </div>

      {/* Savings Summary */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-sm">
          <SavingsItem
            label="Hours Saved"
            value={(totals.legacy.hours - totals.modern.hours).toFixed(1)}
            unit="hrs"
          />
          <SavingsItem
            label="Money Saved"
            value={`$${(totals.legacy.fees + totals.legacy.penalties - totals.modern.fees).toLocaleString()}`}
          />
          <SavingsItem
            label="Errors Prevented"
            value={totals.modern.prevented.toString()}
          />
        </div>
      </div>
    </div>
  );
}

interface TotalItemProps {
  label: string;
  value: string;
  unit?: string;
  color: string;
  highlight?: boolean;
}

function TotalItem({ label, value, unit, color, highlight }: TotalItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`${highlight ? "font-semibold" : ""}`}
    >
      <span className="text-gray-500 text-xs">{label}</span>
      <div className={`${color} font-medium`}>
        {value}
        {unit && <span className="text-xs ml-0.5">{unit}</span>}
      </div>
    </motion.div>
  );
}

interface SavingsItemProps {
  label: string;
  value: string;
  unit?: string;
}

function SavingsItem({ label, value, unit }: SavingsItemProps) {
  return (
    <div className="text-center">
      <span className="text-gray-500 text-xs block">{label}</span>
      <motion.span
        key={value}
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        className="text-green-600 font-semibold"
      >
        {value}
        {unit && <span className="text-xs ml-0.5">{unit}</span>}
      </motion.span>
    </div>
  );
}

interface RunningTotals {
  legacy: {
    hours: number;
    fees: number;
    penalties: number;
    errors: number;
    forms: number;
    visits: number;
  };
  modern: {
    hours: number;
    fees: number;
    forms: number;
    visits: number;
    prevented: number;
  };
}

function calculateRunningTotals(
  yearResults: YearResult[],
  currentYearIndex: number
): RunningTotals {
  const totals: RunningTotals = {
    legacy: {
      hours: 0,
      fees: 0,
      penalties: 0,
      errors: 0,
      forms: 0,
      visits: 0,
    },
    modern: {
      hours: 0,
      fees: 0,
      forms: 0,
      visits: 0,
      prevented: 0,
    },
  };

  for (let i = 0; i <= currentYearIndex && i < yearResults.length; i++) {
    const year = yearResults[i];

    totals.legacy.hours += year.legacy.hours;
    totals.legacy.fees += year.legacy.fees;
    totals.legacy.penalties += year.legacy.penalties;
    totals.legacy.errors += year.legacy.errors.length;
    totals.legacy.forms += year.legacy.forms;
    totals.legacy.visits += year.legacy.physicalVisits;

    totals.modern.hours += year.modern.hours;
    totals.modern.fees += year.modern.fees;
    totals.modern.forms += year.modern.forms;
    totals.modern.visits += year.modern.physicalVisits;
    totals.modern.prevented += year.modern.errorsPrevented.length;
  }

  return totals;
}
