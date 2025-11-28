import type {
  ErrorEvent,
  ErrorResult,
  UserProfile,
  MutableProfile,
  Obligation,
} from "./types";
import type { SeededRNG } from "./random";
import { checkCompoundEligibility } from "./eligibility";
import { rollProbability } from "./random";
import errorsData from "@/data/errors.json";

/**
 * Maximum probability cap for any error
 */
const MAX_PROBABILITY = 0.25;

/**
 * Probability that a cascade event triggers
 */
const CASCADE_PROBABILITY = 0.5;

/**
 * Average time per physical visit in hours
 */
const HOURS_PER_VISIT = 1.5;

/**
 * Get all error definitions
 */
export function getErrors(): ErrorEvent[] {
  return errorsData.errors as ErrorEvent[];
}

/**
 * Evaluate which errors occur for a given year
 * @param healthMultiplier - Multiplier from health/stress factors (default 1.0)
 */
export function evaluateErrors(
  profile: UserProfile | MutableProfile,
  age: number,
  obligations: Obligation[],
  rng: SeededRNG,
  healthMultiplier: number = 1.0
): ErrorResult[] {
  const errors: ErrorResult[] = [];
  const errorDefinitions = getErrors();
  const triggeredErrorIds = new Set<string>();

  for (const error of errorDefinitions) {
    // Check eligibility using rule parser
    if (!checkCompoundEligibility(error.eligibleIf, profile)) {
      continue;
    }

    // Calculate probability with modifiers
    let probability = error.baseProbability;

    for (const modifier of error.probabilityModifiers) {
      if (checkCompoundEligibility(modifier.condition, profile)) {
        probability += modifier.modifier;
      }
    }

    // Apply health/stress multiplier
    // This reflects the "Human Capital Catch-22" - stress and health issues
    // significantly increase the likelihood of administrative errors
    probability *= healthMultiplier;

    // Cap probability at maximum
    probability = Math.min(probability, MAX_PROBABILITY);

    // Roll for error occurrence
    if (rollProbability(rng, probability)) {
      // Avoid duplicate errors
      if (triggeredErrorIds.has(error.id)) {
        continue;
      }
      triggeredErrorIds.add(error.id);

      const result = calculateErrorResult(error);
      errors.push(result);

      // Process cascade events
      for (const cascadeId of error.legacyConsequences.cascadeEventIds) {
        // 50% chance cascade triggers
        if (rollProbability(rng, CASCADE_PROBABILITY)) {
          const cascadeError = errorDefinitions.find((e) => e.id === cascadeId);
          if (
            cascadeError &&
            !triggeredErrorIds.has(cascadeId) &&
            checkCompoundEligibility(cascadeError.eligibleIf, profile)
          ) {
            triggeredErrorIds.add(cascadeId);
            const cascadeResult = calculateErrorResult(cascadeError);
            cascadeResult.cascadeTriggered = [error.id];
            errors.push(cascadeResult);

            // Update original error to show cascade was triggered
            result.cascadeTriggered.push(cascadeId);
          }
        }
      }
    }
  }

  return errors;
}

/**
 * Calculate the error result including costs and time
 */
export function calculateErrorResult(error: ErrorEvent): ErrorResult {
  const consequences = error.legacyConsequences;

  const totalCost =
    consequences.immediateFee +
    consequences.ongoingPenaltyPerMonth * consequences.monthsOfPenalty;

  const totalTime =
    consequences.timeToResolveHours +
    consequences.physicalVisitsRequired * HOURS_PER_VISIT;

  return {
    errorId: error.id,
    name: error.name,
    displayMessage: error.displayMessage,
    totalCost,
    totalTime,
    cascadeTriggered: [],
    preventionMessage: error.modernPreventionMessage,
  };
}

/**
 * Get an error definition by ID
 */
export function getErrorById(id: string): ErrorEvent | undefined {
  const errors = getErrors();
  return errors.find((e) => e.id === id);
}

/**
 * Calculate the probability of an error for a profile
 */
export function calculateErrorProbability(
  error: ErrorEvent,
  profile: UserProfile | MutableProfile
): number {
  if (!checkCompoundEligibility(error.eligibleIf, profile)) {
    return 0;
  }

  let probability = error.baseProbability;

  for (const modifier of error.probabilityModifiers) {
    if (checkCompoundEligibility(modifier.condition, profile)) {
      probability += modifier.modifier;
    }
  }

  return Math.min(probability, MAX_PROBABILITY);
}

/**
 * Get errors that are prevented by the modern system
 * (For display purposes - same errors but with prevention messages)
 */
export function getPreventedErrors(errors: ErrorResult[]): ErrorResult[] {
  return errors.map((error) => ({
    ...error,
    totalCost: 0,
    totalTime: 0,
  }));
}
