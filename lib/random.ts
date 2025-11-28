import seedrandom from "seedrandom";
import type { UserProfile } from "./types";

/**
 * Seeded random number generator type
 */
export type SeededRNG = () => number;

/**
 * Create a seeded random number generator
 */
export function createSeededRNG(seed: string | number): SeededRNG {
  return seedrandom(seed.toString());
}

/**
 * Generate a deterministic hash from a user profile
 * Uses djb2 algorithm for consistent hashing
 */
export function hashProfile(profile: UserProfile): number {
  const str = JSON.stringify({
    age: profile.age,
    state: profile.state,
    housing: profile.housing,
    vehicle: profile.vehicle,
    employment: profile.employment,
    maritalStatus: profile.maritalStatus,
    children: profile.children,
    licensedProfession: profile.licensedProfession,
  });

  // djb2 hash algorithm
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }

  return Math.abs(hash);
}

/**
 * Get a random number generator for a simulation
 * Uses provided seed or generates one from the profile
 */
export function getSimulationRNG(profile: UserProfile): {
  rng: SeededRNG;
  seed: number;
} {
  const seed = profile.randomSeed ?? hashProfile(profile);
  const rng = createSeededRNG(seed);
  return { rng, seed };
}

/**
 * Get a random integer between min (inclusive) and max (inclusive)
 */
export function randomInt(rng: SeededRNG, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/**
 * Check if an event occurs based on probability
 */
export function rollProbability(rng: SeededRNG, probability: number): boolean {
  return rng() < probability;
}

/**
 * Pick a random element from an array
 */
export function pickRandom<T>(rng: SeededRNG, array: T[]): T | undefined {
  if (array.length === 0) return undefined;
  const index = randomInt(rng, 0, array.length - 1);
  return array[index];
}
