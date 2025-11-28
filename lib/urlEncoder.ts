import type { UserProfile } from "./types";
import { hashProfile } from "./random";

/**
 * Default profile values for missing parameters
 */
const DEFAULT_PROFILE: UserProfile = {
  age: 18,
  lifeExpectancy: 78,
  state: "california",
  housing: "rent",
  vehicle: true,
  employment: "employed",
  maritalStatus: "single",
  children: 0,
  licensedProfession: null,
  // Tier 1 attributes
  pets: { dogs: 0, cats: 0 },
  firearms: false,
  huntingFishing: false,
  boat: false,
  businessOwner: false,
  veteranStatus: false,
};

/**
 * Valid values for enum fields
 */
const VALID_VALUES = {
  state: [
    "alabama", "alaska", "arizona", "arkansas", "california",
    "colorado", "connecticut", "delaware", "florida", "georgia",
    "hawaii", "idaho", "illinois", "indiana", "iowa",
    "kansas", "kentucky", "louisiana", "maine", "maryland",
    "massachusetts", "michigan", "minnesota", "mississippi", "missouri",
    "montana", "nebraska", "nevada", "new-hampshire", "new-jersey",
    "new-mexico", "new-york", "north-carolina", "north-dakota", "ohio",
    "oklahoma", "oregon", "pennsylvania", "rhode-island", "south-carolina",
    "south-dakota", "tennessee", "texas", "utah", "vermont",
    "virginia", "washington", "west-virginia", "wisconsin", "wyoming"
  ] as const,
  housing: ["own", "rent"] as const,
  employment: ["employed", "self-employed", "retired"] as const,
  maritalStatus: ["single", "married", "divorced"] as const,
};

/**
 * Encode a user profile into URL query parameters
 */
export function encodeProfile(profile: UserProfile): URLSearchParams {
  const params = new URLSearchParams();

  params.set("age", profile.age.toString());
  params.set("le", profile.lifeExpectancy.toString());
  params.set("state", profile.state);
  params.set("housing", profile.housing);
  params.set("vehicle", profile.vehicle ? "1" : "0");
  params.set("employment", profile.employment);
  params.set("marital", profile.maritalStatus);
  params.set("children", profile.children.toString());

  if (profile.licensedProfession) {
    params.set("profession", profile.licensedProfession);
  }

  // Tier 1 attributes
  params.set("dogs", profile.pets.dogs.toString());
  params.set("cats", profile.pets.cats.toString());
  params.set("firearms", profile.firearms ? "1" : "0");
  params.set("huntfish", profile.huntingFishing ? "1" : "0");
  params.set("boat", profile.boat ? "1" : "0");
  params.set("business", profile.businessOwner ? "1" : "0");
  params.set("veteran", profile.veteranStatus ? "1" : "0");

  // Include seed for reproducibility
  const seed = profile.randomSeed ?? hashProfile(profile);
  params.set("seed", seed.toString());

  return params;
}

/**
 * Create a shareable URL from a profile
 */
export function createShareableUrl(profile: UserProfile, basePath: string = "/results"): string {
  const params = encodeProfile(profile);
  return `${basePath}?${params.toString()}`;
}

/**
 * Decode URL query parameters into a user profile
 */
export function decodeProfile(searchParams: URLSearchParams): UserProfile {
  const profile: UserProfile = { ...DEFAULT_PROFILE };

  // Age
  const age = parseInt(searchParams.get("age") || "", 10);
  if (!isNaN(age) && age >= 18 && age <= 80) {
    profile.age = age;
  }

  // Life expectancy
  const lifeExpectancy = parseInt(searchParams.get("le") || "", 10);
  if (!isNaN(lifeExpectancy) && lifeExpectancy >= profile.age && lifeExpectancy <= 120) {
    profile.lifeExpectancy = lifeExpectancy;
  }

  // State
  const state = searchParams.get("state");
  if (state && VALID_VALUES.state.includes(state as typeof VALID_VALUES.state[number])) {
    profile.state = state as UserProfile["state"];
  }

  // Housing
  const housing = searchParams.get("housing");
  if (housing && VALID_VALUES.housing.includes(housing as typeof VALID_VALUES.housing[number])) {
    profile.housing = housing as UserProfile["housing"];
  }

  // Vehicle
  const vehicle = searchParams.get("vehicle");
  if (vehicle === "1" || vehicle === "true") {
    profile.vehicle = true;
  } else if (vehicle === "0" || vehicle === "false") {
    profile.vehicle = false;
  }

  // Employment
  const employment = searchParams.get("employment");
  if (employment && VALID_VALUES.employment.includes(employment as typeof VALID_VALUES.employment[number])) {
    profile.employment = employment as UserProfile["employment"];
  }

  // Marital status
  const marital = searchParams.get("marital");
  if (marital && VALID_VALUES.maritalStatus.includes(marital as typeof VALID_VALUES.maritalStatus[number])) {
    profile.maritalStatus = marital as UserProfile["maritalStatus"];
  }

  // Children
  const children = parseInt(searchParams.get("children") || "", 10);
  if (!isNaN(children) && children >= 0 && children <= 10) {
    profile.children = children;
  }

  // Licensed profession
  const profession = searchParams.get("profession");
  if (profession && profession.trim().length > 0) {
    profile.licensedProfession = profession.trim();
  }

  // Tier 1 attributes
  const dogs = parseInt(searchParams.get("dogs") || "", 10);
  if (!isNaN(dogs) && dogs >= 0 && dogs <= 10) {
    profile.pets.dogs = dogs;
  }

  const cats = parseInt(searchParams.get("cats") || "", 10);
  if (!isNaN(cats) && cats >= 0 && cats <= 10) {
    profile.pets.cats = cats;
  }

  const firearms = searchParams.get("firearms");
  if (firearms === "1" || firearms === "true") {
    profile.firearms = true;
  }

  const huntfish = searchParams.get("huntfish");
  if (huntfish === "1" || huntfish === "true") {
    profile.huntingFishing = true;
  }

  const boat = searchParams.get("boat");
  if (boat === "1" || boat === "true") {
    profile.boat = true;
  }

  const business = searchParams.get("business");
  if (business === "1" || business === "true") {
    profile.businessOwner = true;
  }

  const veteran = searchParams.get("veteran");
  if (veteran === "1" || veteran === "true") {
    profile.veteranStatus = true;
  }

  // Random seed
  const seed = parseInt(searchParams.get("seed") || "", 10);
  if (!isNaN(seed)) {
    profile.randomSeed = seed;
  }

  return profile;
}

/**
 * Validate a decoded profile
 */
export function validateProfile(profile: UserProfile): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (profile.age < 18 || profile.age > 80) {
    errors.push("Age must be between 18 and 80");
  }

  if (profile.lifeExpectancy < profile.age) {
    errors.push("Life expectancy must be greater than or equal to current age");
  }

  if (!VALID_VALUES.state.includes(profile.state)) {
    errors.push("Invalid state");
  }

  if (!VALID_VALUES.housing.includes(profile.housing)) {
    errors.push("Invalid housing type");
  }

  if (!VALID_VALUES.employment.includes(profile.employment)) {
    errors.push("Invalid employment status");
  }

  if (!VALID_VALUES.maritalStatus.includes(profile.maritalStatus)) {
    errors.push("Invalid marital status");
  }

  if (profile.children < 0 || profile.children > 10) {
    errors.push("Children must be between 0 and 10");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get default profile
 */
export function getDefaultProfile(): UserProfile {
  return { ...DEFAULT_PROFILE };
}
