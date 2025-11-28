import type { LifeEvent, MutableProfile, UserProfile } from "./types";
import type { SeededRNG } from "./random";
import { rollProbability } from "./random";

/**
 * Life event probability configuration
 */
const LIFE_EVENT_PROBABILITIES = {
  move: {
    renter: 0.10,
    owner: 0.05,
  },
  marriage: {
    young: 0.08, // ages 22-35
    older: 0.03, // ages 36-45
  },
  divorce: 0.02,
  child: 0.12,
  jobChange: 0.15,
  retirement: {
    atSixtyFive: 0.40,
    afterSixtyFive: 0.25,
  },
};

/**
 * Generate all life events for a simulation
 * This function mutates the profile as events occur to maintain state
 */
export function generateLifeEvents(
  initialProfile: UserProfile,
  rng: SeededRNG
): LifeEvent[] {
  const events: LifeEvent[] = [];
  const startYear = new Date().getFullYear();

  // Create a mutable copy of profile state that will be modified as we go
  const profile: MutableProfile = {
    ...initialProfile,
    maritalStatus: initialProfile.maritalStatus,
    children: initialProfile.children,
    employment: initialProfile.employment,
    housing: initialProfile.housing,
  };

  for (let age = initialProfile.age; age <= initialProfile.lifeExpectancy; age++) {
    const year = startYear + (age - initialProfile.age);
    const yearEvents = generateYearEvents(profile, age, year, rng);

    // Apply events to profile state
    for (const event of yearEvents) {
      applyEventToProfile(profile, event);
      events.push(event);
    }
  }

  return events;
}

/**
 * Generate life events for a single year
 */
function generateYearEvents(
  profile: MutableProfile,
  age: number,
  year: number,
  rng: SeededRNG
): LifeEvent[] {
  const events: LifeEvent[] = [];

  // Move probability: ~10% per year for renters, ~5% for owners
  const moveProbability =
    profile.housing === "rent"
      ? LIFE_EVENT_PROBABILITIES.move.renter
      : LIFE_EVENT_PROBABILITIES.move.owner;
  if (rollProbability(rng, moveProbability)) {
    events.push({ type: "move", age, year });
  }

  // Marriage probability: peaks 22-35, lower 36-45, only if single
  if (profile.maritalStatus === "single" && age >= 22 && age <= 45) {
    const marriageProbability =
      age <= 35
        ? LIFE_EVENT_PROBABILITIES.marriage.young
        : LIFE_EVENT_PROBABILITIES.marriage.older;
    if (rollProbability(rng, marriageProbability)) {
      events.push({ type: "marriage", age, year });
    }
  }

  // Divorce probability: ~2% per year if married
  if (
    profile.maritalStatus === "married" &&
    rollProbability(rng, LIFE_EVENT_PROBABILITIES.divorce)
  ) {
    events.push({ type: "divorce", age, year });
  }

  // Child probability: if married, age 25-42, and fewer than 3 children
  if (
    profile.maritalStatus === "married" &&
    age >= 25 &&
    age <= 42 &&
    profile.children < 3
  ) {
    if (rollProbability(rng, LIFE_EVENT_PROBABILITIES.child)) {
      events.push({ type: "child_born", age, year });
    }
  }

  // Job change probability: ~15% per year if employed
  if (
    profile.employment === "employed" &&
    rollProbability(rng, LIFE_EVENT_PROBABILITIES.jobChange)
  ) {
    events.push({ type: "job_change", age, year });
  }

  // Retirement: high probability at 65+
  if (profile.employment !== "retired" && age >= 65) {
    const retirementProbability =
      age === 65
        ? LIFE_EVENT_PROBABILITIES.retirement.atSixtyFive
        : LIFE_EVENT_PROBABILITIES.retirement.afterSixtyFive;
    if (rollProbability(rng, retirementProbability)) {
      events.push({ type: "retirement", age, year });
    }
  }

  return events;
}

/**
 * Apply a life event's consequences to the profile
 */
function applyEventToProfile(profile: MutableProfile, event: LifeEvent): void {
  switch (event.type) {
    case "marriage":
      profile.maritalStatus = "married";
      break;
    case "divorce":
      profile.maritalStatus = "divorced";
      break;
    case "child_born":
      profile.children++;
      break;
    case "retirement":
      profile.employment = "retired";
      break;
    // move and job_change don't change profile state tracked here
    case "move":
    case "job_change":
      break;
  }
}

/**
 * Get life events for a specific year from the full event list
 */
export function getEventsForYear(
  events: LifeEvent[],
  age: number
): LifeEvent[] {
  return events.filter((event) => event.age === age);
}

/**
 * Get the profile state at a specific age by replaying events
 */
export function getProfileAtAge(
  initialProfile: UserProfile,
  events: LifeEvent[],
  targetAge: number
): MutableProfile {
  const profile: MutableProfile = {
    ...initialProfile,
    maritalStatus: initialProfile.maritalStatus,
    children: initialProfile.children,
    employment: initialProfile.employment,
    housing: initialProfile.housing,
  };

  for (const event of events) {
    if (event.age > targetAge) break;
    applyEventToProfile(profile, event);
  }

  return profile;
}
