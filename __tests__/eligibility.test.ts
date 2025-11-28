import * as fc from "fast-check";
import {
  checkEligibility,
  checkCompoundEligibility,
  validateEligibilityCondition,
} from "../lib/eligibility";
import type { UserProfile, EligibilityRule, CompoundRule } from "../lib/types";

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

describe("Eligibility Rule Evaluation", () => {
  describe("checkEligibility", () => {
    test("always rule returns true for any profile", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          expect(checkCompoundEligibility("always", profile as UserProfile)).toBe(true);
        })
      );
    });

    test("equals operator works correctly", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const rule: EligibilityRule = {
            field: "housing",
            operator: "equals",
            value: profile.housing,
          };
          expect(checkEligibility(rule, profile as UserProfile)).toBe(true);

          const wrongRule: EligibilityRule = {
            field: "housing",
            operator: "equals",
            value: profile.housing === "own" ? "rent" : "own",
          };
          expect(checkEligibility(wrongRule, profile as UserProfile)).toBe(false);
        })
      );
    });

    test("notEquals operator works correctly", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const rule: EligibilityRule = {
            field: "housing",
            operator: "notEquals",
            value: profile.housing === "own" ? "rent" : "own",
          };
          expect(checkEligibility(rule, profile as UserProfile)).toBe(true);
        })
      );
    });

    test("greaterThan operator works correctly for numbers", () => {
      fc.assert(
        fc.property(profileArb, fc.integer({ min: 0, max: 100 }), (profile, threshold) => {
          const rule: EligibilityRule = {
            field: "age",
            operator: "greaterThan",
            value: threshold,
          };
          expect(checkEligibility(rule, profile as UserProfile)).toBe(profile.age > threshold);
        })
      );
    });

    test("lessThan operator works correctly for numbers", () => {
      fc.assert(
        fc.property(profileArb, fc.integer({ min: 0, max: 100 }), (profile, threshold) => {
          const rule: EligibilityRule = {
            field: "age",
            operator: "lessThan",
            value: threshold,
          };
          expect(checkEligibility(rule, profile as UserProfile)).toBe(profile.age < threshold);
        })
      );
    });

    test("exists operator works correctly", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const rule: EligibilityRule = {
            field: "licensedProfession",
            operator: "exists",
          };
          expect(checkEligibility(rule, profile as UserProfile)).toBe(
            profile.licensedProfession !== null && profile.licensedProfession !== undefined
          );
        })
      );
    });

    test("notExists operator works correctly", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const rule: EligibilityRule = {
            field: "licensedProfession",
            operator: "notExists",
          };
          expect(checkEligibility(rule, profile as UserProfile)).toBe(
            profile.licensedProfession === null || profile.licensedProfession === undefined
          );
        })
      );
    });
  });

  describe("checkCompoundEligibility", () => {
    test("AND rule requires all sub-rules to be true", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const andRule: CompoundRule = {
            operator: "and",
            rules: [
              { field: "housing", operator: "equals", value: profile.housing },
              { field: "vehicle", operator: "equals", value: profile.vehicle },
            ],
          };
          expect(checkCompoundEligibility(andRule, profile as UserProfile)).toBe(true);

          const andRuleFails: CompoundRule = {
            operator: "and",
            rules: [
              { field: "housing", operator: "equals", value: profile.housing },
              {
                field: "housing",
                operator: "equals",
                value: profile.housing === "own" ? "rent" : "own",
              },
            ],
          };
          expect(checkCompoundEligibility(andRuleFails, profile as UserProfile)).toBe(false);
        })
      );
    });

    test("OR rule requires at least one sub-rule to be true", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const orRule: CompoundRule = {
            operator: "or",
            rules: [
              { field: "housing", operator: "equals", value: "own" },
              { field: "housing", operator: "equals", value: "rent" },
            ],
          };
          expect(checkCompoundEligibility(orRule, profile as UserProfile)).toBe(true);
        })
      );
    });

    test("nested compound rules work correctly", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const nestedRule: CompoundRule = {
            operator: "or",
            rules: [
              {
                operator: "and",
                rules: [
                  { field: "housing", operator: "equals", value: "own" },
                  { field: "vehicle", operator: "equals", value: true },
                ],
              },
              {
                operator: "and",
                rules: [
                  { field: "housing", operator: "equals", value: "rent" },
                  { field: "vehicle", operator: "equals", value: false },
                ],
              },
            ],
          };

          const expected =
            (profile.housing === "own" && profile.vehicle === true) ||
            (profile.housing === "rent" && profile.vehicle === false);
          expect(checkCompoundEligibility(nestedRule, profile as UserProfile)).toBe(expected);
        })
      );
    });
  });

  describe("validateEligibilityCondition", () => {
    test("valid conditions pass validation", () => {
      expect(validateEligibilityCondition("always")).toEqual({ valid: true });
      expect(
        validateEligibilityCondition({
          field: "age",
          operator: "greaterThan",
          value: 21,
        })
      ).toEqual({ valid: true });
      expect(
        validateEligibilityCondition({
          operator: "and",
          rules: [{ field: "vehicle", operator: "equals", value: true }],
        })
      ).toEqual({ valid: true });
    });

    test("invalid field fails validation", () => {
      const result = validateEligibilityCondition({
        field: "invalidField" as keyof UserProfile,
        operator: "equals",
        value: true,
      });
      expect(result.valid).toBe(false);
    });

    test("invalid operator fails validation", () => {
      const result = validateEligibilityCondition({
        field: "age",
        operator: "invalidOp" as EligibilityRule["operator"],
        value: 21,
      });
      expect(result.valid).toBe(false);
    });
  });
});
