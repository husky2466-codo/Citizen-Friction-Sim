import type {
  UserProfile,
  MutableProfile,
  LifeEvent,
  HealthState,
  HealthEvent,
  HealthEventType,
  HealthImpact,
} from "./types";
import type { SeededRNG } from "./random";
import { rollProbability } from "./random";

/**
 * Health Event Probabilities by Type
 * Based on research: stress, sleep, and health issues significantly impact
 * cognitive function and administrative task completion
 */
const HEALTH_EVENT_PROBABILITIES: Record<HealthEventType, {
  baseProbability: number;
  ageModifier: number; // Added per year over 40
  severityRange: [number, number];
  durationRange: [number, number]; // Years the effect lasts
}> = {
  illness: {
    baseProbability: 0.15,
    ageModifier: 0.005,
    severityRange: [0.1, 0.5],
    durationRange: [0, 0], // Acute, single year
  },
  injury: {
    baseProbability: 0.05,
    ageModifier: 0.002,
    severityRange: [0.2, 0.7],
    durationRange: [0, 1],
  },
  hospitalization: {
    baseProbability: 0.02,
    ageModifier: 0.003,
    severityRange: [0.5, 0.9],
    durationRange: [0, 0],
  },
  chronic_condition: {
    baseProbability: 0.01,
    ageModifier: 0.004,
    severityRange: [0.3, 0.6],
    durationRange: [5, 20], // Long-lasting
  },
  mental_health_crisis: {
    baseProbability: 0.03,
    ageModifier: 0.001,
    severityRange: [0.4, 0.8],
    durationRange: [1, 3],
  },
  sleep_disorder: {
    baseProbability: 0.04,
    ageModifier: 0.002,
    severityRange: [0.2, 0.6],
    durationRange: [1, 5],
  },
  caregiver_burden: {
    baseProbability: 0.02,
    ageModifier: 0.003, // Increases as parents age
    severityRange: [0.3, 0.7],
    durationRange: [2, 10],
  },
  job_stress: {
    baseProbability: 0.08,
    ageModifier: 0.001,
    severityRange: [0.2, 0.6],
    durationRange: [1, 3],
  },
  financial_stress: {
    baseProbability: 0.06,
    ageModifier: 0.0,
    severityRange: [0.3, 0.7],
    durationRange: [1, 5],
  },
  relationship_stress: {
    baseProbability: 0.05,
    ageModifier: 0.0,
    severityRange: [0.2, 0.5],
    durationRange: [0, 2],
  },
};

/**
 * Initialize a default healthy state
 */
export function initializeHealthState(): HealthState {
  return {
    stressLevel: 0.1, // Baseline stress everyone has
    chronicStress: 0,
    sleepQuality: 0.9, // Most people start with decent sleep
    healthStatus: 1.0, // Start healthy
    cognitiveLoad: 0.2, // Baseline cognitive load
    burnoutRisk: 0,
  };
}

/**
 * Generate health events for a year based on profile and RNG
 */
export function generateHealthEventsForYear(
  profile: UserProfile | MutableProfile,
  age: number,
  year: number,
  lifeEvents: LifeEvent[],
  currentHealth: HealthState,
  rng: SeededRNG
): HealthEvent[] {
  const events: HealthEvent[] = [];
  const ageOver40 = Math.max(0, age - 40);

  for (const [type, config] of Object.entries(HEALTH_EVENT_PROBABILITIES)) {
    let probability = config.baseProbability + (config.ageModifier * ageOver40);

    // Modify probability based on current state
    // High stress increases health event probability
    probability *= (1 + currentHealth.stressLevel * 0.5);

    // Poor sleep increases health event probability
    probability *= (1 + (1 - currentHealth.sleepQuality) * 0.3);

    // Life events can trigger certain health events
    const hasStressfulLifeEvent = lifeEvents.some(e =>
      e.age === age && (e.type === "divorce" || e.type === "job_change")
    );
    if (hasStressfulLifeEvent && (type === "mental_health_crisis" || type === "sleep_disorder" || type === "job_stress")) {
      probability *= 2;
    }

    // Children affect sleep and caregiver burden
    if (profile.children > 0 && type === "sleep_disorder") {
      probability *= (1 + profile.children * 0.2);
    }

    // Self-employed have higher job stress
    if (profile.employment === "self-employed" && type === "job_stress") {
      probability *= 1.5;
    }

    // Roll for event
    if (rollProbability(rng, probability)) {
      const severity = config.severityRange[0] +
        (rng() * (config.severityRange[1] - config.severityRange[0]));
      const duration = Math.floor(config.durationRange[0] +
        (rng() * (config.durationRange[1] - config.durationRange[0] + 1)));

      events.push({
        type: type as HealthEventType,
        age,
        year,
        severity,
        duration,
      });
    }
  }

  return events;
}

/**
 * Update health state based on events and natural progression
 */
export function updateHealthState(
  currentState: HealthState,
  profile: UserProfile | MutableProfile,
  age: number,
  healthEvents: HealthEvent[],
  lifeEvents: LifeEvent[],
  activeHealthEvents: HealthEvent[] // Events from previous years still affecting the person
): HealthState {
  const newState = { ...currentState };

  // Natural recovery - stress reduces somewhat each year
  newState.stressLevel = Math.max(0, newState.stressLevel * 0.7);

  // Chronic stress accumulates slowly
  if (newState.stressLevel > 0.5) {
    newState.chronicStress = Math.min(1, newState.chronicStress + 0.05);
  } else {
    newState.chronicStress = Math.max(0, newState.chronicStress - 0.02);
  }

  // Age-related health decline (gradual after 50)
  if (age > 50) {
    const ageDecline = (age - 50) * 0.005;
    newState.healthStatus = Math.max(0.3, 1 - ageDecline);
  }

  // Sleep quality baseline from profile factors
  let baseSleep = 0.9;
  if (profile.children > 0) baseSleep -= 0.1;
  if (profile.children > 2) baseSleep -= 0.1;
  if (age > 60) baseSleep -= 0.1;
  newState.sleepQuality = Math.max(0.3, baseSleep);

  // Process life events impact on health
  for (const event of lifeEvents) {
    if (event.age !== age) continue;

    switch (event.type) {
      case "divorce":
        newState.stressLevel = Math.min(1, newState.stressLevel + 0.4);
        newState.sleepQuality = Math.max(0, newState.sleepQuality - 0.2);
        break;
      case "child_born":
        newState.stressLevel = Math.min(1, newState.stressLevel + 0.2);
        newState.sleepQuality = Math.max(0, newState.sleepQuality - 0.3);
        break;
      case "job_change":
        newState.stressLevel = Math.min(1, newState.stressLevel + 0.25);
        break;
      case "move":
        newState.stressLevel = Math.min(1, newState.stressLevel + 0.15);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + 0.2);
        break;
      case "marriage":
        // Marriage generally reduces stress
        newState.stressLevel = Math.max(0, newState.stressLevel - 0.1);
        break;
      case "retirement":
        // Retirement can be stressful initially but reduces cognitive load
        newState.stressLevel = Math.min(1, newState.stressLevel + 0.1);
        newState.cognitiveLoad = Math.max(0, newState.cognitiveLoad - 0.2);
        break;
    }
  }

  // Process current year health events
  for (const event of healthEvents) {
    switch (event.type) {
      case "illness":
        newState.healthStatus = Math.max(0, newState.healthStatus - event.severity * 0.3);
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.2);
        break;
      case "injury":
        newState.healthStatus = Math.max(0, newState.healthStatus - event.severity * 0.4);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + event.severity * 0.3);
        break;
      case "hospitalization":
        newState.healthStatus = Math.max(0, newState.healthStatus - event.severity * 0.5);
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.4);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + event.severity * 0.5);
        break;
      case "chronic_condition":
        newState.healthStatus = Math.max(0, newState.healthStatus - event.severity * 0.3);
        newState.chronicStress = Math.min(1, newState.chronicStress + event.severity * 0.3);
        break;
      case "mental_health_crisis":
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.5);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + event.severity * 0.4);
        newState.sleepQuality = Math.max(0, newState.sleepQuality - event.severity * 0.3);
        break;
      case "sleep_disorder":
        newState.sleepQuality = Math.max(0, newState.sleepQuality - event.severity * 0.5);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + event.severity * 0.3);
        break;
      case "caregiver_burden":
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.4);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + event.severity * 0.4);
        newState.sleepQuality = Math.max(0, newState.sleepQuality - event.severity * 0.2);
        break;
      case "job_stress":
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.4);
        newState.sleepQuality = Math.max(0, newState.sleepQuality - event.severity * 0.2);
        break;
      case "financial_stress":
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.5);
        newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + event.severity * 0.3);
        break;
      case "relationship_stress":
        newState.stressLevel = Math.min(1, newState.stressLevel + event.severity * 0.3);
        newState.sleepQuality = Math.max(0, newState.sleepQuality - event.severity * 0.15);
        break;
    }
  }

  // Process ongoing effects from previous health events
  for (const event of activeHealthEvents) {
    // Reduced impact for ongoing events (30% of original severity)
    const ongoingImpact = event.severity * 0.3;

    if (event.type === "chronic_condition") {
      newState.healthStatus = Math.max(0, newState.healthStatus - ongoingImpact * 0.2);
      newState.stressLevel = Math.min(1, newState.stressLevel + ongoingImpact * 0.1);
    } else if (event.type === "sleep_disorder") {
      newState.sleepQuality = Math.max(0, newState.sleepQuality - ongoingImpact * 0.3);
    } else if (event.type === "caregiver_burden") {
      newState.stressLevel = Math.min(1, newState.stressLevel + ongoingImpact * 0.2);
      newState.cognitiveLoad = Math.min(1, newState.cognitiveLoad + ongoingImpact * 0.2);
    }
  }

  // Calculate burnout risk based on sustained high stress
  if (newState.stressLevel > 0.7 && newState.chronicStress > 0.3) {
    newState.burnoutRisk = Math.min(1, newState.burnoutRisk + 0.15);
  } else if (newState.stressLevel < 0.3) {
    newState.burnoutRisk = Math.max(0, newState.burnoutRisk - 0.1);
  }

  // Recalculate cognitive load as aggregate
  const baseLoad = 0.2;
  const stressLoad = newState.stressLevel * 0.3;
  const sleepLoad = (1 - newState.sleepQuality) * 0.3;
  const healthLoad = (1 - newState.healthStatus) * 0.2;
  const burnoutLoad = newState.burnoutRisk * 0.2;

  newState.cognitiveLoad = Math.min(1, baseLoad + stressLoad + sleepLoad + healthLoad + burnoutLoad);

  return newState;
}

/**
 * Calculate the error probability multiplier based on health state
 *
 * Based on research: cognitive resources directly impact ability to navigate
 * administrative tasks. The "Human Capital Catch-22" shows that those who
 * need services most are least able to access them due to cognitive constraints.
 *
 * Uses logarithmic scaling to avoid unrealistic multipliers while still
 * capturing the compounding effect of multiple stressors.
 */
export function calculateHealthImpact(healthState: HealthState): HealthImpact {
  const activeFactors: string[] = [];

  // Base multiplier starts at 1.0 (no change)
  let multiplier = 1.0;

  // Stress impact (high stress = more errors)
  // Uses logarithmic scaling: ln(1 + stress * e) gives range of ~1 to ~1.7
  if (healthState.stressLevel > 0.3) {
    const stressMultiplier = 1 + Math.log(1 + healthState.stressLevel * 1.5) * 0.3;
    multiplier *= stressMultiplier;
    if (healthState.stressLevel > 0.5) activeFactors.push("High stress");
    if (healthState.stressLevel > 0.7) activeFactors.push("Severe stress");
  }

  // Chronic stress has compounding effect
  if (healthState.chronicStress > 0.2) {
    const chronicMultiplier = 1 + healthState.chronicStress * 0.4;
    multiplier *= chronicMultiplier;
    activeFactors.push("Chronic stress buildup");
  }

  // Sleep deprivation is particularly impactful on cognitive function
  // Poor sleep can increase error rates by up to 2x
  if (healthState.sleepQuality < 0.7) {
    const sleepImpact = (0.7 - healthState.sleepQuality) / 0.7; // 0 to 1
    const sleepMultiplier = 1 + sleepImpact * 0.8;
    multiplier *= sleepMultiplier;
    if (healthState.sleepQuality < 0.5) activeFactors.push("Sleep deprived");
    else activeFactors.push("Poor sleep");
  }

  // Health status affects ability to handle administrative tasks
  if (healthState.healthStatus < 0.8) {
    const healthImpact = (0.8 - healthState.healthStatus) / 0.8;
    const healthMultiplier = 1 + healthImpact * 0.5;
    multiplier *= healthMultiplier;
    if (healthState.healthStatus < 0.5) activeFactors.push("Health issues");
  }

  // Cognitive load represents current bandwidth
  if (healthState.cognitiveLoad > 0.5) {
    const loadImpact = (healthState.cognitiveLoad - 0.5) / 0.5;
    const loadMultiplier = 1 + loadImpact * 0.4;
    multiplier *= loadMultiplier;
    if (healthState.cognitiveLoad > 0.7) activeFactors.push("Mental overload");
  }

  // Burnout can cause complete administrative paralysis
  if (healthState.burnoutRisk > 0.3) {
    const burnoutMultiplier = 1 + healthState.burnoutRisk * 0.6;
    multiplier *= burnoutMultiplier;
    activeFactors.push("Burnout risk");
  }

  // Cap maximum multiplier at 3x to maintain realism
  multiplier = Math.min(3.0, multiplier);

  // Generate description
  let description: string;
  if (multiplier < 1.1) {
    description = "Good mental and physical health";
  } else if (multiplier < 1.3) {
    description = "Some stress factors affecting focus";
  } else if (multiplier < 1.6) {
    description = "Significant stress impacting administrative capacity";
  } else if (multiplier < 2.0) {
    description = "High stress and health burden reducing cognitive resources";
  } else if (multiplier < 2.5) {
    description = "Severe strain - struggling to keep up with obligations";
  } else {
    description = "Critical overload - administrative tasks feel impossible";
  }

  return {
    errorMultiplier: multiplier,
    description,
    activeFactors,
  };
}

/**
 * Filter active health events (events still affecting the person this year)
 */
export function getActiveHealthEvents(
  allEvents: HealthEvent[],
  currentAge: number
): HealthEvent[] {
  return allEvents.filter(event => {
    const yearsElapsed = currentAge - event.age;
    return yearsElapsed >= 0 && yearsElapsed <= event.duration;
  });
}

/**
 * Get a human-readable summary of health state for display
 */
export function getHealthSummary(healthState: HealthState): string {
  const parts: string[] = [];

  if (healthState.stressLevel > 0.6) {
    parts.push(`High stress (${Math.round(healthState.stressLevel * 100)}%)`);
  }
  if (healthState.sleepQuality < 0.6) {
    parts.push(`Poor sleep (${Math.round(healthState.sleepQuality * 100)}% quality)`);
  }
  if (healthState.healthStatus < 0.7) {
    parts.push(`Health issues (${Math.round(healthState.healthStatus * 100)}% status)`);
  }
  if (healthState.burnoutRisk > 0.4) {
    parts.push(`Burnout risk (${Math.round(healthState.burnoutRisk * 100)}%)`);
  }

  return parts.length > 0 ? parts.join(", ") : "Good overall health";
}
