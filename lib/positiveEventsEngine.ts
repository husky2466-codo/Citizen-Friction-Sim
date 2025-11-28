/**
 * Positive Events Engine
 *
 * Models positive life events that reduce error probability and improve
 * administrative capacity. Based on real-world probability statistics.
 *
 * Sources:
 * - Bankrate Pay Raise Survey 2024: 49% of workers received raises
 * - Fit Small Business 2024: 8% promotion rate
 * - IRS Statistics: ~55% use paid tax preparers
 * - CDC Marriage Rate: 6.0 per 1,000 population (0.6%)
 * - BLS Employment Data: Job stability metrics
 */

import type { UserProfile, MutableProfile, LifeEvent } from "./types";
import type { SeededRNG } from "./random";
import { rollProbability } from "./random";

/**
 * Types of positive events that can occur
 */
export type PositiveEventType =
  | "pay_raise"
  | "job_promotion"
  | "financial_windfall"
  | "hired_tax_professional"
  | "setup_autopay"
  | "got_organized"
  | "stress_relief"
  | "health_improvement"
  | "strong_social_support"
  | "stable_routine"
  | "reduced_work_hours"
  | "completed_major_task";

/**
 * Positive event definition
 */
export interface PositiveEvent {
  type: PositiveEventType;
  age: number;
  year: number;
  magnitude: number; // 0-1: How impactful the event was
  duration: number; // How many years the benefit lasts
}

/**
 * Positive event configuration with real-world probabilities
 */
interface PositiveEventConfig {
  baseProbability: number;
  magnitudeRange: [number, number];
  durationRange: [number, number];
  description: string;
  source: string;
}

/**
 * Real-world probability data for positive events
 * All probabilities are annual rates
 */
const POSITIVE_EVENT_CONFIGS: Record<PositiveEventType, PositiveEventConfig> = {
  pay_raise: {
    baseProbability: 0.49, // 49% of workers got a raise (Bankrate 2024)
    magnitudeRange: [0.2, 0.5],
    durationRange: [1, 2],
    description: "Received a pay raise at work",
    source: "Bankrate Pay Raise Survey 2024",
  },
  job_promotion: {
    baseProbability: 0.08, // 8% promotion rate (Fit Small Business 2024)
    magnitudeRange: [0.4, 0.7],
    durationRange: [2, 4],
    description: "Got promoted at work",
    source: "Fit Small Business Employee Promotion Statistics 2024",
  },
  financial_windfall: {
    baseProbability: 0.05, // Inheritance, bonus, tax refund > expected
    magnitudeRange: [0.3, 0.6],
    durationRange: [1, 2],
    description: "Received unexpected financial boost",
    source: "Estimated from tax refund and inheritance statistics",
  },
  hired_tax_professional: {
    baseProbability: 0.10, // ~10% of DIYers switch to professional each year
    magnitudeRange: [0.5, 0.8],
    durationRange: [3, 10], // Once hired, tend to keep using
    description: "Started using a tax professional",
    source: "IRS Statistics - 55% use paid preparers",
  },
  setup_autopay: {
    baseProbability: 0.12, // Estimated adoption rate per year
    magnitudeRange: [0.4, 0.7],
    durationRange: [5, 20], // Long-lasting benefit
    description: "Set up automatic payments for bills",
    source: "Federal Reserve Payments Study",
  },
  got_organized: {
    baseProbability: 0.15, // New Year's resolutions, life changes
    magnitudeRange: [0.2, 0.5],
    durationRange: [1, 3],
    description: "Implemented better organization system",
    source: "Behavioral psychology estimates",
  },
  stress_relief: {
    baseProbability: 0.20, // After stressful periods naturally end
    magnitudeRange: [0.3, 0.6],
    durationRange: [1, 2],
    description: "Major stressor resolved or reduced",
    source: "APA Stress in America Survey",
  },
  health_improvement: {
    baseProbability: 0.15, // Recovery from illness, fitness improvement
    magnitudeRange: [0.2, 0.5],
    durationRange: [1, 3],
    description: "Significant health improvement",
    source: "CDC Health Statistics",
  },
  strong_social_support: {
    baseProbability: 0.10, // New relationship, strengthened family ties
    magnitudeRange: [0.3, 0.5],
    durationRange: [2, 5],
    description: "Strengthened social support network",
    source: "Pew Research Social Connections Survey",
  },
  stable_routine: {
    baseProbability: 0.25, // After major life transitions settle
    magnitudeRange: [0.2, 0.4],
    durationRange: [1, 3],
    description: "Established stable daily routine",
    source: "Behavioral psychology research",
  },
  reduced_work_hours: {
    baseProbability: 0.05, // Switching to less demanding job, partial retirement
    magnitudeRange: [0.3, 0.6],
    durationRange: [2, 5],
    description: "Reduced work hours or demands",
    source: "BLS Employment Statistics",
  },
  completed_major_task: {
    baseProbability: 0.30, // Paid off debt, finished project, etc.
    magnitudeRange: [0.2, 0.4],
    durationRange: [1, 2],
    description: "Completed a major life task or goal",
    source: "General life event research",
  },
};

/**
 * Cumulative positive state tracking
 */
export interface PositiveState {
  financialSecurity: number; // 0-1: Financial stability
  organizationLevel: number; // 0-1: How organized/prepared
  socialSupport: number; // 0-1: Strength of support network
  workLifeBalance: number; // 0-1: Balance between work and personal life
  proactiveSetup: number; // 0-1: Autopay, professionals, systems in place
  overallResilience: number; // 0-1: Aggregate protective factor
}

/**
 * Initialize default positive state
 */
export function initializePositiveState(): PositiveState {
  return {
    financialSecurity: 0.3, // Most people have some baseline security
    organizationLevel: 0.3, // Average organization
    socialSupport: 0.4, // Average social connections
    workLifeBalance: 0.4, // Average balance
    proactiveSetup: 0.2, // Few proactive systems by default
    overallResilience: 0.3, // Calculated aggregate
  };
}

/**
 * Generate positive events for a year
 */
export function generatePositiveEventsForYear(
  profile: UserProfile | MutableProfile,
  age: number,
  year: number,
  lifeEvents: LifeEvent[],
  currentPositiveState: PositiveState,
  rng: SeededRNG
): PositiveEvent[] {
  const events: PositiveEvent[] = [];

  for (const [type, config] of Object.entries(POSITIVE_EVENT_CONFIGS)) {
    let probability = config.baseProbability;

    // Adjust probability based on profile and circumstances
    probability = adjustPositiveEventProbability(
      type as PositiveEventType,
      probability,
      profile,
      age,
      lifeEvents,
      currentPositiveState
    );

    // Roll for event
    if (rollProbability(rng, probability)) {
      const magnitude =
        config.magnitudeRange[0] +
        rng() * (config.magnitudeRange[1] - config.magnitudeRange[0]);
      const duration = Math.floor(
        config.durationRange[0] +
          rng() * (config.durationRange[1] - config.durationRange[0] + 1)
      );

      events.push({
        type: type as PositiveEventType,
        age,
        year,
        magnitude,
        duration,
      });
    }
  }

  return events;
}

/**
 * Adjust positive event probability based on circumstances
 */
function adjustPositiveEventProbability(
  type: PositiveEventType,
  baseProbability: number,
  profile: UserProfile | MutableProfile,
  age: number,
  lifeEvents: LifeEvent[],
  positiveState: PositiveState
): number {
  let probability = baseProbability;

  // Employment-related events only for employed people
  if (type === "pay_raise" || type === "job_promotion") {
    if (profile.employment === "retired") {
      return 0; // Retired people don't get work raises
    }
    if (profile.employment === "self-employed") {
      probability *= 0.7; // Self-employed have different dynamics
    }
  }

  // Reduced work hours more likely for older workers
  if (type === "reduced_work_hours") {
    if (age > 55) probability *= 1.5;
    if (age > 60) probability *= 2.0;
    if (profile.employment === "retired") return 0;
  }

  // Marriage/partnership events affect social support
  const hasMarriageEvent = lifeEvents.some(
    (e) => e.age === age && e.type === "marriage"
  );
  if (type === "strong_social_support" && hasMarriageEvent) {
    probability *= 2.0;
  }

  // Already organized people are more likely to stay organized
  if (type === "got_organized" && positiveState.organizationLevel > 0.5) {
    probability *= 1.3;
  }

  // Financial security compounds
  if (type === "financial_windfall" && positiveState.financialSecurity > 0.6) {
    probability *= 1.2; // Wealth begets wealth
  }

  // People with good proactive setup are more likely to add more
  if (
    (type === "setup_autopay" || type === "hired_tax_professional") &&
    positiveState.proactiveSetup > 0.5
  ) {
    probability *= 1.4;
  }

  // Cap probability at reasonable maximum
  return Math.min(probability, 0.8);
}

/**
 * Update positive state based on events
 */
export function updatePositiveState(
  currentState: PositiveState,
  profile: UserProfile | MutableProfile,
  age: number,
  positiveEvents: PositiveEvent[],
  lifeEvents: LifeEvent[],
  activePositiveEvents: PositiveEvent[]
): PositiveState {
  const newState = { ...currentState };

  // Natural decay - positive states slowly diminish without reinforcement
  newState.financialSecurity = Math.max(0.1, newState.financialSecurity * 0.95);
  newState.organizationLevel = Math.max(0.1, newState.organizationLevel * 0.9);
  newState.socialSupport = Math.max(0.2, newState.socialSupport * 0.95);
  newState.workLifeBalance = Math.max(0.2, newState.workLifeBalance * 0.9);
  // Proactive setup decays very slowly (autopay stays set up)
  newState.proactiveSetup = Math.max(0.1, newState.proactiveSetup * 0.98);

  // Process current positive events
  for (const event of positiveEvents) {
    switch (event.type) {
      case "pay_raise":
      case "job_promotion":
      case "financial_windfall":
        newState.financialSecurity = Math.min(
          1,
          newState.financialSecurity + event.magnitude * 0.3
        );
        break;

      case "hired_tax_professional":
      case "setup_autopay":
        newState.proactiveSetup = Math.min(
          1,
          newState.proactiveSetup + event.magnitude * 0.4
        );
        newState.organizationLevel = Math.min(
          1,
          newState.organizationLevel + event.magnitude * 0.2
        );
        break;

      case "got_organized":
        newState.organizationLevel = Math.min(
          1,
          newState.organizationLevel + event.magnitude * 0.4
        );
        break;

      case "stress_relief":
      case "health_improvement":
        newState.workLifeBalance = Math.min(
          1,
          newState.workLifeBalance + event.magnitude * 0.3
        );
        break;

      case "strong_social_support":
        newState.socialSupport = Math.min(
          1,
          newState.socialSupport + event.magnitude * 0.4
        );
        break;

      case "stable_routine":
        newState.organizationLevel = Math.min(
          1,
          newState.organizationLevel + event.magnitude * 0.2
        );
        newState.workLifeBalance = Math.min(
          1,
          newState.workLifeBalance + event.magnitude * 0.2
        );
        break;

      case "reduced_work_hours":
        newState.workLifeBalance = Math.min(
          1,
          newState.workLifeBalance + event.magnitude * 0.4
        );
        break;

      case "completed_major_task":
        newState.organizationLevel = Math.min(
          1,
          newState.organizationLevel + event.magnitude * 0.2
        );
        newState.financialSecurity = Math.min(
          1,
          newState.financialSecurity + event.magnitude * 0.1
        );
        break;
    }
  }

  // Process life events that affect positive state
  for (const event of lifeEvents) {
    if (event.age !== age) continue;

    switch (event.type) {
      case "marriage":
        newState.socialSupport = Math.min(1, newState.socialSupport + 0.3);
        newState.financialSecurity = Math.min(
          1,
          newState.financialSecurity + 0.1
        ); // Dual income potential
        break;
      case "retirement":
        newState.workLifeBalance = Math.min(1, newState.workLifeBalance + 0.3);
        break;
    }
  }

  // Process ongoing positive events (from previous years)
  for (const event of activePositiveEvents) {
    const ongoingImpact = event.magnitude * 0.15; // Reduced ongoing benefit

    if (
      event.type === "setup_autopay" ||
      event.type === "hired_tax_professional"
    ) {
      newState.proactiveSetup = Math.min(
        1,
        newState.proactiveSetup + ongoingImpact
      );
    }
    if (event.type === "strong_social_support") {
      newState.socialSupport = Math.min(
        1,
        newState.socialSupport + ongoingImpact
      );
    }
  }

  // Calculate overall resilience as weighted average
  newState.overallResilience =
    newState.financialSecurity * 0.25 +
    newState.organizationLevel * 0.25 +
    newState.socialSupport * 0.15 +
    newState.workLifeBalance * 0.15 +
    newState.proactiveSetup * 0.20;

  return newState;
}

/**
 * Calculate error reduction multiplier from positive state
 *
 * This multiplier is applied to reduce error probability.
 * A multiplier of 0.7 means errors are 30% less likely.
 */
export function calculatePositiveImpact(positiveState: PositiveState): {
  errorReductionMultiplier: number;
  description: string;
  protectiveFactors: string[];
} {
  const protectiveFactors: string[] = [];

  // Base multiplier starts at 1.0 (no change)
  let multiplier = 1.0;

  // Financial security reduces stress-related errors
  if (positiveState.financialSecurity > 0.5) {
    const reduction = (positiveState.financialSecurity - 0.5) * 0.3;
    multiplier -= reduction;
    if (positiveState.financialSecurity > 0.6)
      protectiveFactors.push("Financial stability");
  }

  // Organization directly reduces administrative errors
  if (positiveState.organizationLevel > 0.4) {
    const reduction = (positiveState.organizationLevel - 0.4) * 0.4;
    multiplier -= reduction;
    if (positiveState.organizationLevel > 0.5)
      protectiveFactors.push("Good organization");
  }

  // Proactive setup (autopay, professionals) strongly reduces errors
  if (positiveState.proactiveSetup > 0.3) {
    const reduction = (positiveState.proactiveSetup - 0.3) * 0.5;
    multiplier -= reduction;
    if (positiveState.proactiveSetup > 0.5)
      protectiveFactors.push("Proactive systems");
    if (positiveState.proactiveSetup > 0.7)
      protectiveFactors.push("Automated payments");
  }

  // Social support provides backup and reminders
  if (positiveState.socialSupport > 0.5) {
    const reduction = (positiveState.socialSupport - 0.5) * 0.2;
    multiplier -= reduction;
    if (positiveState.socialSupport > 0.6)
      protectiveFactors.push("Strong support network");
  }

  // Work-life balance reduces cognitive overload
  if (positiveState.workLifeBalance > 0.5) {
    const reduction = (positiveState.workLifeBalance - 0.5) * 0.2;
    multiplier -= reduction;
    if (positiveState.workLifeBalance > 0.6)
      protectiveFactors.push("Good work-life balance");
  }

  // Floor the multiplier at 0.3 (max 70% reduction in errors)
  multiplier = Math.max(0.3, multiplier);

  // Generate description
  let description: string;
  if (multiplier > 0.9) {
    description = "Few protective factors in place";
  } else if (multiplier > 0.75) {
    description = "Some protective factors reducing risk";
  } else if (multiplier > 0.6) {
    description = "Good protective factors in place";
  } else if (multiplier > 0.45) {
    description = "Strong protective factors significantly reducing risk";
  } else {
    description = "Excellent protective systems - well protected against errors";
  }

  return {
    errorReductionMultiplier: multiplier,
    description,
    protectiveFactors,
  };
}

/**
 * Get active positive events (events still providing benefit this year)
 */
export function getActivePositiveEvents(
  allEvents: PositiveEvent[],
  currentAge: number
): PositiveEvent[] {
  return allEvents.filter((event) => {
    const yearsElapsed = currentAge - event.age;
    return yearsElapsed >= 0 && yearsElapsed <= event.duration;
  });
}

/**
 * Calculate net error multiplier combining health (negative) and positive factors
 *
 * Formula: netMultiplier = healthMultiplier * positiveReductionMultiplier
 *
 * Example:
 * - High stress gives healthMultiplier of 1.5 (50% more errors)
 * - Good organization gives positiveReductionMultiplier of 0.7 (30% fewer errors)
 * - Net: 1.5 * 0.7 = 1.05 (only 5% more errors)
 */
export function calculateNetErrorMultiplier(
  healthMultiplier: number,
  positiveReductionMultiplier: number
): number {
  return healthMultiplier * positiveReductionMultiplier;
}
