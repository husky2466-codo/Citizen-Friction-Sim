"use client";

import { motion } from "framer-motion";
import type { LifetimeSummary } from "@/lib/types";

interface SummaryCardProps {
  summary: LifetimeSummary;
}

interface PaymentBreakdown {
  name: string;
  totalPaid: number;
}

function aggregatePaymentsByObligation(summary: LifetimeSummary): PaymentBreakdown[] {
  const paymentMap = new Map<string, number>();

  for (const year of summary.yearResults) {
    for (const obligation of year.legacy.obligations) {
      if (obligation.feePaid > 0) {
        const current = paymentMap.get(obligation.name) || 0;
        paymentMap.set(obligation.name, current + obligation.feePaid);
      }
    }
  }

  return Array.from(paymentMap.entries())
    .map(([name, totalPaid]) => ({ name, totalPaid }))
    .sort((a, b) => b.totalPaid - a.totalPaid);
}

export default function SummaryCard({ summary }: SummaryCardProps) {
  const { legacy, modern, comparison, yearsSimulated } = summary;
  const paymentBreakdown = aggregatePaymentsByObligation(summary);

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 sm:px-6 py-6 sm:py-8 text-white text-center">
        <h2 className="text-xl sm:text-2xl font-bold mb-2">Your Lifetime Government Burden</h2>
        <p className="text-blue-100 text-sm sm:text-base">
          Based on {yearsSimulated} years of simulated interactions
        </p>
      </div>

      {/* Comparison Table */}
      <div className="p-4 sm:p-6">
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full" role="table" aria-label="Comparison of legacy vs modern government systems">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th scope="col" className="text-left py-3 px-2 text-gray-600 font-medium">
                  Metric
                </th>
                <th scope="col" className="text-right py-3 px-2 text-legacy-text font-medium">
                  Legacy
                </th>
                <th scope="col" className="text-right py-3 px-2 text-modern-text font-medium">
                  Modern
                </th>
                <th scope="col" className="text-right py-3 px-2 text-green-600 font-medium">
                  You Save
                </th>
              </tr>
            </thead>
            <tbody>
              <ComparisonRow
                label="Total Hours"
                legacy={`${legacy.totalHours.toFixed(0)} hrs`}
                modern={`${modern.totalHours.toFixed(0)} hrs`}
                saved={`${comparison.hoursSaved.toFixed(0)} hrs`}
                delay={0}
              />
              <ComparisonRow
                label="Total Fees"
                legacy={`$${legacy.totalFees.toLocaleString()}`}
                modern={`$${modern.totalFees.toLocaleString()}`}
                saved={`$${(legacy.totalFees - modern.totalFees).toLocaleString()}`}
                delay={0.1}
              />
              <ComparisonRow
                label="Penalties Paid"
                legacy={`$${legacy.totalPenalties.toLocaleString()}`}
                modern="$0"
                saved={`$${legacy.totalPenalties.toLocaleString()}`}
                highlight
                delay={0.2}
              />
              <ComparisonRow
                label="Forms Filed"
                legacy={legacy.totalForms.toString()}
                modern={modern.totalForms.toString()}
                saved={comparison.formsSaved.toString()}
                delay={0.3}
              />
              <ComparisonRow
                label="Office Visits"
                legacy={legacy.totalPhysicalVisits.toString()}
                modern={modern.totalPhysicalVisits.toString()}
                saved={comparison.visitsSaved.toString()}
                delay={0.4}
              />
              <ComparisonRow
                label="Errors/Mistakes"
                legacy={legacy.totalErrors.toString()}
                modern={`0 (${modern.errorsPrevented} prevented)`}
                saved={legacy.totalErrors.toString()}
                highlight
                delay={0.5}
              />
            </tbody>
          </table>
        </div>

        {/* Error Impact Section */}
        {legacy.totalErrors > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200"
          >
            <p className="text-red-800 text-center">
              <span className="font-semibold">
                You made {legacy.totalErrors} normal human mistakes.
              </span>
              <br />
              <span className="text-red-600">
                The legacy system punished you ${legacy.totalPenalties.toLocaleString()}.
              </span>
              <br />
              <span className="text-green-700 font-medium">
                A modern system would have caught all of them.
              </span>
            </p>
          </motion.div>
        )}

        {/* Worst Year Highlight */}
        {legacy.worstYear && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200"
          >
            <h4 className="font-semibold text-yellow-900 mb-1">Your Worst Year</h4>
            <p className="text-yellow-800 text-sm">
              {legacy.worstYear.year} (Age {legacy.worstYear.age}):{" "}
              <span className="font-medium">
                ${(legacy.worstYear.legacy.fees + legacy.worstYear.legacy.penalties).toLocaleString()}
              </span>{" "}
              in fees and penalties,{" "}
              <span className="font-medium">
                {legacy.worstYear.legacy.hours.toFixed(1)} hours
              </span>{" "}
              spent
            </p>
          </motion.div>
        )}

        {/* Worst Error Highlight */}
        {legacy.worstError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200"
          >
            <h4 className="font-semibold text-orange-900 mb-1">Your Costliest Mistake</h4>
            <p className="text-orange-800 text-sm">
              <span className="font-medium">{legacy.worstError.name}:</span>{" "}
              {legacy.worstError.displayMessage}
              <br />
              <span className="text-orange-600">
                Cost: ${legacy.worstError.totalCost} | Time to resolve: {legacy.worstError.totalTime.toFixed(1)} hours
              </span>
            </p>
          </motion.div>
        )}

        {/* Government Payment Breakdown */}
        {paymentBreakdown.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85 }}
            className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200"
          >
            <h4 className="font-semibold text-blue-900 mb-3">Government Fees Paid (Itemized)</h4>
            <div className="space-y-2">
              {paymentBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="flex justify-between items-center text-sm"
                >
                  <span className="text-blue-800">{item.name}</span>
                  <span className="font-mono font-medium text-blue-900">
                    ${item.totalPaid.toLocaleString()}
                  </span>
                </div>
              ))}
              <div className="border-t border-blue-300 pt-2 mt-2 flex justify-between items-center">
                <span className="font-semibold text-blue-900">Total Fees Paid</span>
                <span className="font-mono font-bold text-blue-900">
                  ${legacy.totalFees.toLocaleString()}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Total Savings Summary */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-6 p-4 sm:p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200"
        >
          <h3 className="text-base sm:text-lg font-bold text-green-900 text-center mb-4">
            Total Lifetime Savings with Modern System
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">
                {comparison.hoursSaved.toFixed(0)}
              </div>
              <div className="text-sm text-green-700">Hours Saved</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">
                ${comparison.moneySaved.toLocaleString()}
              </div>
              <div className="text-sm text-green-700">Money Saved</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-green-600">
                {modern.errorsPrevented}
              </div>
              <div className="text-sm text-green-700">Errors Prevented</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface ComparisonRowProps {
  label: string;
  legacy: string;
  modern: string;
  saved: string;
  highlight?: boolean;
  delay?: number;
}

function ComparisonRow({
  label,
  legacy,
  modern,
  saved,
  highlight,
  delay = 0,
}: ComparisonRowProps) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`border-b border-gray-100 ${highlight ? "bg-yellow-50" : ""}`}
    >
      <th scope="row" className="py-3 px-2 text-gray-700 text-left font-normal">{label}</th>
      <td className="py-3 px-2 text-right font-mono text-legacy-text font-medium">
        {legacy}
      </td>
      <td className="py-3 px-2 text-right font-mono text-modern-text font-medium">
        {modern}
      </td>
      <td className="py-3 px-2 text-right font-mono text-green-600 font-bold">
        {saved}
      </td>
    </motion.tr>
  );
}
