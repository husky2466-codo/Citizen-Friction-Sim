import * as fc from "fast-check";
import {
  createSeededRNG,
  hashProfile,
  getSimulationRNG,
  randomInt,
  rollProbability,
} from "../lib/random";
import type { UserProfile } from "../lib/types";

// Test profile generator
const profileArb = fc.record({
  age: fc.integer({ min: 18, max: 80 }),
  lifeExpectancy: fc.integer({ min: 60, max: 100 }),
  state: fc.constantFrom("california", "texas", "florida") as fc.Arbitrary<
    "california" | "texas" | "florida"
  >,
  housing: fc.constantFrom("own", "rent") as fc.Arbitrary<"own" | "rent">,
  vehicle: fc.boolean(),
  employment: fc.constantFrom("employed", "self-employed", "retired") as fc.Arbitrary<
    "employed" | "self-employed" | "retired"
  >,
  maritalStatus: fc.constantFrom("single", "married", "divorced") as fc.Arbitrary<
    "single" | "married" | "divorced"
  >,
  children: fc.integer({ min: 0, max: 10 }),
  licensedProfession: fc.option(fc.string({ minLength: 1 }), { nil: null }),
  randomSeed: fc.option(fc.integer(), { nil: undefined }),
});

describe("Seeded Random Number Generation", () => {
  describe("createSeededRNG", () => {
    test("same seed produces same sequence", () => {
      fc.assert(
        fc.property(fc.integer(), (seed) => {
          const rng1 = createSeededRNG(seed);
          const rng2 = createSeededRNG(seed);

          // Generate 10 numbers from each RNG
          const seq1 = Array.from({ length: 10 }, () => rng1());
          const seq2 = Array.from({ length: 10 }, () => rng2());

          expect(seq1).toEqual(seq2);
        })
      );
    });

    test("different seeds produce different sequences", () => {
      fc.assert(
        fc.property(
          fc.integer(),
          fc.integer().filter((n) => n !== 0),
          (seed1, offset) => {
            const seed2 = seed1 + offset;
            const rng1 = createSeededRNG(seed1);
            const rng2 = createSeededRNG(seed2);

            // Generate 5 numbers from each RNG
            const seq1 = Array.from({ length: 5 }, () => rng1());
            const seq2 = Array.from({ length: 5 }, () => rng2());

            // Sequences should differ (with very high probability)
            return !seq1.every((v, i) => v === seq2[i]);
          }
        )
      );
    });

    test("RNG produces values between 0 and 1", () => {
      fc.assert(
        fc.property(fc.integer(), (seed) => {
          const rng = createSeededRNG(seed);
          const values = Array.from({ length: 100 }, () => rng());

          return values.every((v) => v >= 0 && v < 1);
        })
      );
    });
  });

  describe("hashProfile", () => {
    test("same profile produces same hash", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const hash1 = hashProfile(profile as UserProfile);
          const hash2 = hashProfile(profile as UserProfile);

          expect(hash1).toBe(hash2);
        })
      );
    });

    test("hash is always a non-negative number", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const hash = hashProfile(profile as UserProfile);
          expect(hash).toBeGreaterThanOrEqual(0);
          expect(Number.isInteger(hash)).toBe(true);
        })
      );
    });

    test("different profiles usually produce different hashes", () => {
      fc.assert(
        fc.property(profileArb, profileArb, (profile1, profile2) => {
          // Skip if profiles are identical
          if (JSON.stringify(profile1) === JSON.stringify(profile2)) {
            return true;
          }

          const hash1 = hashProfile(profile1 as UserProfile);
          const hash2 = hashProfile(profile2 as UserProfile);

          // With high probability, hashes should differ
          // This might occasionally fail due to collisions, which is acceptable
          return hash1 !== hash2;
        }),
        { numRuns: 50 } // Reduce runs since collisions can happen
      );
    });
  });

  describe("getSimulationRNG", () => {
    test("returns consistent RNG for same profile", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const { rng: rng1, seed: seed1 } = getSimulationRNG(profile as UserProfile);
          const { rng: rng2, seed: seed2 } = getSimulationRNG(profile as UserProfile);

          expect(seed1).toBe(seed2);

          // Generate sequences
          const seq1 = Array.from({ length: 10 }, () => rng1());
          const seq2 = Array.from({ length: 10 }, () => rng2());

          expect(seq1).toEqual(seq2);
        })
      );
    });

    test("uses provided randomSeed when available", () => {
      const profile: UserProfile = {
        age: 35,
        lifeExpectancy: 78,
        state: "california",
        housing: "own",
        vehicle: true,
        employment: "employed",
        maritalStatus: "single",
        children: 0,
        licensedProfession: null,
        randomSeed: 12345,
      };

      const { seed } = getSimulationRNG(profile);
      expect(seed).toBe(12345);
    });

    test("generates seed from profile hash when not provided", () => {
      const profile: UserProfile = {
        age: 35,
        lifeExpectancy: 78,
        state: "california",
        housing: "own",
        vehicle: true,
        employment: "employed",
        maritalStatus: "single",
        children: 0,
        licensedProfession: null,
      };

      const { seed } = getSimulationRNG(profile);
      const expectedSeed = hashProfile(profile);
      expect(seed).toBe(expectedSeed);
    });
  });

  describe("randomInt", () => {
    test("produces integers within range", () => {
      fc.assert(
        fc.property(
          fc.integer(),
          fc.integer({ min: 0, max: 100 }),
          fc.integer({ min: 1, max: 100 }),
          (seed, min, range) => {
            const max = min + range;
            const rng = createSeededRNG(seed);

            const values = Array.from({ length: 50 }, () => randomInt(rng, min, max));

            return values.every((v) => v >= min && v <= max && Number.isInteger(v));
          }
        )
      );
    });
  });

  describe("rollProbability", () => {
    test("probability of 0 never succeeds", () => {
      fc.assert(
        fc.property(fc.integer(), (seed) => {
          const rng = createSeededRNG(seed);
          const results = Array.from({ length: 100 }, () => rollProbability(rng, 0));
          return results.every((r) => r === false);
        })
      );
    });

    test("probability of 1 always succeeds", () => {
      fc.assert(
        fc.property(fc.integer(), (seed) => {
          const rng = createSeededRNG(seed);
          const results = Array.from({ length: 100 }, () => rollProbability(rng, 1));
          return results.every((r) => r === true);
        })
      );
    });

    test("probability roughly matches expected ratio", () => {
      fc.assert(
        fc.property(fc.integer(), fc.double({ min: 0.2, max: 0.8, noNaN: true }), (seed, probability) => {
          const rng = createSeededRNG(seed);
          const trials = 1000;
          const successes = Array.from({ length: trials }, () => rollProbability(rng, probability)).filter(Boolean).length;

          const ratio = successes / trials;
          // Allow 15% deviation from expected
          return Math.abs(ratio - probability) < 0.15;
        }),
        { numRuns: 20 }
      );
    });
  });
});
