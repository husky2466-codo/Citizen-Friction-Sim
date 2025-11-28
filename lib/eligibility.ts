import type {
  UserProfile,
  MutableProfile,
  EligibilityRule,
  CompoundRule,
  EligibilityCondition,
} from "./types";

/**
 * Get a nested field value from an object using dot notation
 */
function getNestedValue(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".");
  let value: unknown = obj;
  for (const part of parts) {
    if (value === null || value === undefined) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

/**
 * Check if a simple eligibility rule is satisfied by the profile
 */
export function checkEligibility(
  rule: EligibilityRule,
  profile: UserProfile | MutableProfile
): boolean {
  // Support nested fields like "pets.dogs" using dot notation
  const fieldValue = rule.field.includes(".")
    ? getNestedValue(profile as unknown as Record<string, unknown>, rule.field)
    : profile[rule.field as keyof typeof profile];

  switch (rule.operator) {
    case "equals":
      return fieldValue === rule.value;
    case "notEquals":
      return fieldValue !== rule.value;
    case "greaterThan":
      return typeof fieldValue === "number" && fieldValue > (rule.value as number);
    case "lessThan":
      return typeof fieldValue === "number" && fieldValue < (rule.value as number);
    case "exists":
      return fieldValue !== null && fieldValue !== undefined;
    case "notExists":
      return fieldValue === null || fieldValue === undefined;
    default:
      return false;
  }
}

/**
 * Check if a compound eligibility rule (AND/OR) is satisfied by the profile
 */
export function checkCompoundEligibility(
  rule: EligibilityCondition,
  profile: UserProfile | MutableProfile
): boolean {
  // Handle "always" case
  if (rule === "always") {
    return true;
  }

  // Handle compound rules (AND/OR)
  if (isCompoundRule(rule)) {
    const results = rule.rules.map((r) => checkCompoundEligibility(r, profile));
    return rule.operator === "and"
      ? results.every(Boolean)
      : results.some(Boolean);
  }

  // Handle simple eligibility rule
  return checkEligibility(rule as EligibilityRule, profile);
}

/**
 * Type guard to check if a rule is a compound rule
 */
function isCompoundRule(
  rule: EligibilityRule | CompoundRule
): rule is CompoundRule {
  return (
    typeof rule === "object" &&
    "operator" in rule &&
    (rule.operator === "and" || rule.operator === "or")
  );
}

/**
 * Validate that an eligibility condition is well-formed
 */
export function validateEligibilityCondition(
  condition: EligibilityCondition
): { valid: boolean; error?: string } {
  if (condition === "always") {
    return { valid: true };
  }

  if (typeof condition !== "object") {
    return { valid: false, error: "Invalid condition type" };
  }

  if (isCompoundRule(condition)) {
    if (!Array.isArray(condition.rules) || condition.rules.length === 0) {
      return { valid: false, error: "Compound rule must have at least one rule" };
    }
    for (const rule of condition.rules) {
      const result = validateEligibilityCondition(rule);
      if (!result.valid) {
        return result;
      }
    }
    return { valid: true };
  }

  // Simple rule validation
  const rule = condition as EligibilityRule;
  const validOperators = [
    "equals",
    "notEquals",
    "greaterThan",
    "lessThan",
    "exists",
    "notExists",
  ];

  if (!validOperators.includes(rule.operator)) {
    return { valid: false, error: `Invalid operator: ${rule.operator}` };
  }

  const validFields: string[] = [
    "age",
    "lifeExpectancy",
    "state",
    "housing",
    "vehicle",
    "employment",
    "maritalStatus",
    "children",
    "licensedProfession",
    "randomSeed",
    // Tier 1 attributes
    "pets",
    "pets.dogs",
    "pets.cats",
    "firearms",
    "huntingFishing",
    "boat",
    "businessOwner",
    "veteranStatus",
  ];

  if (!validFields.includes(rule.field)) {
    return { valid: false, error: `Invalid field: ${rule.field}` };
  }

  return { valid: true };
}
