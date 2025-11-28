import * as fc from "fast-check";
import {
  encodeProfile,
  decodeProfile,
  validateProfile,
  createShareableUrl,
  getDefaultProfile,
} from "../lib/urlEncoder";
import type { UserProfile } from "../lib/types";

// Test profile generator
const profileArb = fc.record({
  age: fc.integer({ min: 18, max: 80 }),
  lifeExpectancy: fc.integer({ min: 60, max: 100 }),
  state: fc.constantFrom("california", "texas", "florida", "indiana") as fc.Arbitrary<
    "california" | "texas" | "florida" | "indiana"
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
  licensedProfession: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: null }),
  randomSeed: fc.option(fc.integer({ min: 0, max: 999999999 }), { nil: undefined }),
  // Tier 1 attributes
  pets: fc.record({
    dogs: fc.integer({ min: 0, max: 10 }),
    cats: fc.integer({ min: 0, max: 10 }),
  }),
  firearms: fc.boolean(),
  huntingFishing: fc.boolean(),
  boat: fc.boolean(),
  businessOwner: fc.boolean(),
  veteranStatus: fc.boolean(),
});

describe("URL Encoding/Decoding", () => {
  describe("encodeProfile/decodeProfile round-trip", () => {
    test("encoding and decoding preserves profile data", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          // Ensure lifeExpectancy >= age
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age),
          } as UserProfile;

          const encoded = encodeProfile(validProfile);
          const decoded = decodeProfile(encoded);

          expect(decoded.age).toBe(validProfile.age);
          expect(decoded.lifeExpectancy).toBe(validProfile.lifeExpectancy);
          expect(decoded.state).toBe(validProfile.state);
          expect(decoded.housing).toBe(validProfile.housing);
          expect(decoded.vehicle).toBe(validProfile.vehicle);
          expect(decoded.employment).toBe(validProfile.employment);
          expect(decoded.maritalStatus).toBe(validProfile.maritalStatus);
          expect(decoded.children).toBe(validProfile.children);

          // Handle profession - encoded only if non-empty
          if (validProfile.licensedProfession && validProfile.licensedProfession.trim().length > 0) {
            expect(decoded.licensedProfession).toBe(validProfile.licensedProfession.trim());
          } else {
            expect(decoded.licensedProfession).toBe(null);
          }
        })
      );
    });

    test("seed is preserved through encoding/decoding", () => {
      fc.assert(
        fc.property(
          profileArb,
          fc.integer({ min: 0, max: 999999999 }),
          (profile, seed) => {
            const validProfile: UserProfile = {
              ...profile,
              lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age),
              randomSeed: seed,
            } as UserProfile;

            const encoded = encodeProfile(validProfile);
            const decoded = decodeProfile(encoded);

            expect(decoded.randomSeed).toBe(seed);
          }
        )
      );
    });
  });

  describe("encodeProfile", () => {
    test("produces valid URL search params", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age),
          } as UserProfile;

          const params = encodeProfile(validProfile);

          // Should be able to convert to string and back
          const str = params.toString();
          const parsed = new URLSearchParams(str);

          expect(parsed.get("age")).toBe(validProfile.age.toString());
          expect(parsed.get("state")).toBe(validProfile.state);
        })
      );
    });
  });

  describe("decodeProfile", () => {
    test("handles empty params with defaults", () => {
      const params = new URLSearchParams();
      const profile = decodeProfile(params);
      const defaults = getDefaultProfile();

      expect(profile.age).toBe(defaults.age);
      expect(profile.state).toBe(defaults.state);
      expect(profile.housing).toBe(defaults.housing);
    });

    test("handles invalid values with defaults", () => {
      const params = new URLSearchParams();
      params.set("age", "invalid");
      params.set("state", "invalid_state");
      params.set("housing", "invalid_housing");

      const profile = decodeProfile(params);
      const defaults = getDefaultProfile();

      expect(profile.age).toBe(defaults.age);
      expect(profile.state).toBe(defaults.state);
      expect(profile.housing).toBe(defaults.housing);
    });

    test("handles out of range values with defaults", () => {
      const params = new URLSearchParams();
      params.set("age", "150"); // Too high
      params.set("children", "-5"); // Too low

      const profile = decodeProfile(params);
      const defaults = getDefaultProfile();

      expect(profile.age).toBe(defaults.age);
      expect(profile.children).toBe(defaults.children);
    });
  });

  describe("validateProfile", () => {
    test("valid profiles pass validation", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age),
          } as UserProfile;

          const result = validateProfile(validProfile);
          expect(result.valid).toBe(true);
          expect(result.errors).toHaveLength(0);
        })
      );
    });

    test("invalid age fails validation", () => {
      const profile = getDefaultProfile();
      profile.age = 10; // Too young

      const result = validateProfile(profile);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Age must be between 18 and 80");
    });

    test("life expectancy < age fails validation", () => {
      const profile = getDefaultProfile();
      profile.age = 50;
      profile.lifeExpectancy = 40;

      const result = validateProfile(profile);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Life expectancy must be greater than or equal to current age");
    });
  });

  describe("createShareableUrl", () => {
    test("creates valid URL strings", () => {
      fc.assert(
        fc.property(profileArb, (profile) => {
          const validProfile: UserProfile = {
            ...profile,
            lifeExpectancy: Math.max(profile.lifeExpectancy, profile.age),
          } as UserProfile;

          const url = createShareableUrl(validProfile);

          expect(url).toMatch(/^\/results\?/);
          expect(url).toContain("age=");
          expect(url).toContain("state=");
        })
      );
    });

    test("allows custom base path", () => {
      const profile = getDefaultProfile();
      const url = createShareableUrl(profile, "/custom/path");

      expect(url).toMatch(/^\/custom\/path\?/);
    });
  });
});
