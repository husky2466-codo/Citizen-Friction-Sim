import * as fc from "fast-check";
import { runSimulation, aggregateLifetimeSummary } from "../lib/calculator";
import { generateLifeEvents, getProfileAtAge } from "../lib/lifeEvents";
import { createSeededRNG, hashProfile } from "../lib/random";
import type { UserProfile, YearResult } from "../lib/types";

// Test profile generator
const profileArb = fc.record({
  age: fc.integer({ min: 18, max: 60 }),
  lifeExpectancy: fc.integer({ min: 70, max: 85 }),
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
  children: fc.integer({ min: 0, max: 3 }),
  licensedProfession: fc.option(fc.string({ minLength: 1 }), { nil: null }),
  randomSeed: fc.option(fc.integer({ min: 0, max: 999999 }), { nil: undefined }),
});

describe("Simulation Engine", () => {
  describe("Deterministic Reproducibility", () => {
    test("same profile produces identical simulation results", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 5),
          } as UserProfile;

          const result1 = runSimulation(validProfile);
          const result2 = runSimulation(validProfile);

          expect(result1.yearsSimulated).toBe(result2.yearsSimulated);
          expect(result1.legacy.totalHours).toBe(result2.legacy.totalHours);
          expect(result1.legacy.totalFees).toBe(result2.legacy.totalFees);
          expect(result1.legacy.totalPenalties).toBe(result2.legacy.totalPenalties);
          expect(result1.legacy.totalErrors).toBe(result2.legacy.totalErrors);
          expect(result1.modern.totalHours).toBe(result2.modern.totalHours);
          expect(result1.modern.errorsPrevented).toBe(result2.modern.errorsPrevented);
        }),
        { numRuns: 20 } // Limit runs due to simulation cost
      );
    });

    test("same seed produces identical results across different profile objects", () => {
      fc.assert(
        fc.property(profileArb, fc.integer({ min: 0, max: 999999 }), (profile, seed) => {
          const validProfile1: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 5),
            randomSeed: seed,
          } as UserProfile;

          const validProfile2: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 5),
            randomSeed: seed,
          } as UserProfile;

          const result1 = runSimulation(validProfile1);
          const result2 = runSimulation(validProfile2);

          expect(result1.legacy.totalErrors).toBe(result2.legacy.totalErrors);
        }),
        { numRuns: 10 }
      );
    });
  });

  describe("Simulation Completeness", () => {
    test("simulates correct number of years", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 1),
          } as UserProfile;

          const result = runSimulation(validProfile);
          const expectedYears = validProfile.lifeExpectancy - validProfile.age + 1;

          expect(result.yearsSimulated).toBe(expectedYears);
          expect(result.yearResults.length).toBe(expectedYears);
        }),
        { numRuns: 20 }
      );
    });

    test("year results cover all ages from start to life expectancy", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 3),
          } as UserProfile;

          const result = runSimulation(validProfile);

          const ages = result.yearResults.map((yr) => yr.age);
          for (let age = validProfile.age; age <= validProfile.lifeExpectancy; age++) {
            expect(ages).toContain(age);
          }
        }),
        { numRuns: 20 }
      );
    });
  });

  describe("Summary Aggregation", () => {
    test("totals match sum of year results", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 3),
          } as UserProfile;

          const result = runSimulation(validProfile);

          const sumLegacyHours = result.yearResults.reduce(
            (sum, yr) => sum + yr.legacy.hours,
            0
          );
          const sumLegacyFees = result.yearResults.reduce(
            (sum, yr) => sum + yr.legacy.fees,
            0
          );
          const sumModernHours = result.yearResults.reduce(
            (sum, yr) => sum + yr.modern.hours,
            0
          );

          expect(result.legacy.totalHours).toBeCloseTo(sumLegacyHours, 5);
          expect(result.legacy.totalFees).toBeCloseTo(sumLegacyFees, 5);
          expect(result.modern.totalHours).toBeCloseTo(sumModernHours, 5);
        }),
        { numRuns: 20 }
      );
    });

    test("comparison metrics are calculated correctly", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 3),
          } as UserProfile;

          const result = runSimulation(validProfile);

          const expectedHoursSaved =
            result.legacy.totalHours - result.modern.totalHours;
          const expectedMoneySaved =
            result.legacy.totalFees +
            result.legacy.totalPenalties -
            result.modern.totalFees;

          expect(result.comparison.hoursSaved).toBeCloseTo(expectedHoursSaved, 5);
          expect(result.comparison.moneySaved).toBeCloseTo(expectedMoneySaved, 5);
        }),
        { numRuns: 20 }
      );
    });

    test("modern system never has penalties", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 3),
          } as UserProfile;

          const result = runSimulation(validProfile);

          expect(result.modern.totalPenalties).toBe(0);
          result.yearResults.forEach((yr) => {
            expect(yr.modern.penalties).toBe(0);
          });
        }),
        { numRuns: 20 }
      );
    });
  });

  describe("Worst Year/Error Identification", () => {
    test("worst year has highest combined fees and penalties", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 5),
          } as UserProfile;

          const result = runSimulation(validProfile);

          if (result.legacy.worstYear) {
            const worstYearCost =
              result.legacy.worstYear.legacy.fees +
              result.legacy.worstYear.legacy.penalties;

            result.yearResults.forEach((yr) => {
              const yearCost = yr.legacy.fees + yr.legacy.penalties;
              expect(yearCost).toBeLessThanOrEqual(worstYearCost);
            });
          }
        }),
        { numRuns: 20 }
      );
    });

    test("worst error has highest cost among all errors", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 10),
          } as UserProfile;

          const result = runSimulation(validProfile);

          if (result.legacy.worstError) {
            const worstErrorCost = result.legacy.worstError.totalCost;

            result.yearResults.forEach((yr) => {
              yr.legacy.errors.forEach((err) => {
                expect(err.totalCost).toBeLessThanOrEqual(worstErrorCost);
              });
            });
          }
        }),
        { numRuns: 20 }
      );
    });
  });
});

describe("Life Event Generation", () => {
  describe("Event Consequence Application", () => {
    test("marriage changes marital status to married", () => {
      const profile: UserProfile = {
        age: 25,
        lifeExpectancy: 78,
        state: "california",
        housing: "rent",
        vehicle: true,
        employment: "employed",
        maritalStatus: "single",
        children: 0,
        licensedProfession: null,
        randomSeed: 12345,
      };

      const rng = createSeededRNG(12345);
      const events = generateLifeEvents(profile, rng);
      const marriageEvent = events.find((e) => e.type === "marriage");

      if (marriageEvent) {
        const profileAfter = getProfileAtAge(profile, events, marriageEvent.age);
        expect(profileAfter.maritalStatus).toBe("married");
      }
    });

    test("child_born increases children count", () => {
      const profile: UserProfile = {
        age: 25,
        lifeExpectancy: 78,
        state: "california",
        housing: "rent",
        vehicle: true,
        employment: "employed",
        maritalStatus: "married",
        children: 0,
        licensedProfession: null,
        randomSeed: 54321,
      };

      const rng = createSeededRNG(54321);
      const events = generateLifeEvents(profile, rng);
      const childEvents = events.filter((e) => e.type === "child_born");

      if (childEvents.length > 0) {
        const lastChild = childEvents[childEvents.length - 1];
        const profileAfter = getProfileAtAge(profile, events, lastChild.age);
        expect(profileAfter.children).toBe(childEvents.length);
      }
    });

    test("retirement changes employment to retired", () => {
      const profile: UserProfile = {
        age: 60,
        lifeExpectancy: 78,
        state: "california",
        housing: "own",
        vehicle: true,
        employment: "employed",
        maritalStatus: "married",
        children: 2,
        licensedProfession: null,
        randomSeed: 99999,
      };

      const rng = createSeededRNG(99999);
      const events = generateLifeEvents(profile, rng);
      const retirementEvent = events.find((e) => e.type === "retirement");

      if (retirementEvent) {
        const profileAfter = getProfileAtAge(profile, events, retirementEvent.age);
        expect(profileAfter.employment).toBe("retired");
      }
    });
  });

  describe("Life Event Probability Constraints", () => {
    test("children only born when profile allows", () => {
      fc.assert(
        fc.property(profileArb, fc.integer({ min: 0, max: 999999 }), (profile, seed) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age + 20),
            randomSeed: seed,
          } as UserProfile;

          const rng = createSeededRNG(seed);
          const events = generateLifeEvents(validProfile, rng);

          // Child events should only happen at appropriate ages and conditions
          events
            .filter((e) => e.type === "child_born")
            .forEach((childEvent) => {
              expect(childEvent.age).toBeGreaterThanOrEqual(25);
              expect(childEvent.age).toBeLessThanOrEqual(42);
            });

          return true;
        }),
        { numRuns: 30 }
      );
    });

    test("retirement only happens at age 65+", () => {
      fc.assert(
        fc.property(profileArb, fc.integer({ min: 0, max: 999999 }), (profile, seed) => {
          const validProfile: UserProfile = {
            ...profile,
            age: 50, // Start before retirement age
            lifeExpectancy: 80,
            employment: "employed",
            randomSeed: seed,
          } as UserProfile;

          const rng = createSeededRNG(seed);
          const events = generateLifeEvents(validProfile, rng);

          events
            .filter((e) => e.type === "retirement")
            .forEach((retireEvent) => {
              expect(retireEvent.age).toBeGreaterThanOrEqual(65);
            });

          return true;
        }),
        { numRuns: 30 }
      );
    });
  });
});
