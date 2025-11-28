// All 50 US States
export type USState =
  | "alabama" | "alaska" | "arizona" | "arkansas" | "california"
  | "colorado" | "connecticut" | "delaware" | "florida" | "georgia"
  | "hawaii" | "idaho" | "illinois" | "indiana" | "iowa"
  | "kansas" | "kentucky" | "louisiana" | "maine" | "maryland"
  | "massachusetts" | "michigan" | "minnesota" | "mississippi" | "missouri"
  | "montana" | "nebraska" | "nevada" | "new-hampshire" | "new-jersey"
  | "new-mexico" | "new-york" | "north-carolina" | "north-dakota" | "ohio"
  | "oklahoma" | "oregon" | "pennsylvania" | "rhode-island" | "south-carolina"
  | "south-dakota" | "tennessee" | "texas" | "utah" | "vermont"
  | "virginia" | "washington" | "west-virginia" | "wisconsin" | "wyoming";

// User Profile Input
export interface UserProfile {
  age: number; // 18-80
  lifeExpectancy: number; // Default: 78
  state: USState;
  housing: "own" | "rent";
  vehicle: boolean;
  employment: "employed" | "self-employed" | "retired";
  maritalStatus: "single" | "married" | "divorced";
  children: number; // 0-10
  licensedProfession: string | null;
  // Tier 1 attributes
  pets: {
    dogs: number;
    cats: number;
  };
  firearms: boolean;
  huntingFishing: boolean;
  boat: boolean;
  businessOwner: boolean;
  veteranStatus: boolean;
  randomSeed?: number; // For reproducible simulations
}

// Mutable profile for simulation (life events can change these)
export interface MutableProfile extends UserProfile {
  maritalStatus: "single" | "married" | "divorced";
  children: number;
  employment: "employed" | "self-employed" | "retired";
  housing: "own" | "rent";
}

// Eligibility Rules
export interface EligibilityRule {
  field: keyof UserProfile | string; // string allows nested fields like "pets.dogs"
  operator: "equals" | "notEquals" | "greaterThan" | "lessThan" | "exists" | "notExists";
  value?: string | number | boolean | null;
}

export interface CompoundRule {
  operator: "and" | "or";
  rules: (EligibilityRule | CompoundRule)[];
}

export type EligibilityCondition = EligibilityRule | CompoundRule | "always";

// Probability Modifier
export interface ProbabilityModifier {
  condition: EligibilityRule | CompoundRule;
  modifier: number;
}

// Life Events
export type LifeEventType = "move" | "marriage" | "divorce" | "child_born" | "job_change" | "retirement";

export interface LifeEvent {
  type: LifeEventType;
  age: number;
  year: number;
}

// Government Obligation
export interface SystemMetrics {
  timeHours: number;
  baseFee: number;
  latePenalty: number;
  physicalVisitRequired: boolean;
  formsCount: number;
  separateLogin: boolean;
  deadlineTracking: boolean;
}

export interface Obligation {
  id: string;
  name: string;
  description: string;
  frequency: "annual" | "biennial" | "once" | "trigger";
  triggerEvent?: LifeEventType;
  eligibleIf: EligibilityCondition;
  legacy: SystemMetrics;
  modern: SystemMetrics;
  errorEligible: boolean;
  errorType?: string;
}

// Error Event
export interface ErrorConsequences {
  immediateFee: number;
  ongoingPenaltyPerMonth: number;
  monthsOfPenalty: number;
  timeToResolveHours: number;
  physicalVisitsRequired: number;
  creditImpact: boolean;
  legalRisk: boolean;
  cascadeEventIds: string[];
}

export interface ErrorEvent {
  id: string;
  name: string;
  description: string;
  displayMessage: string;
  eligibleIf: EligibilityCondition;
  baseProbability: number; // 0.05 - 0.25
  probabilityModifiers: ProbabilityModifier[];
  legacyConsequences: ErrorConsequences;
  modernConsequences: ErrorConsequences;
  modernPreventionMessage: string;
}

// State Data
export interface VehicleRegistrationData {
  frequency: "annual" | "biennial";
  baseFee: number;
  latePenalty: number;
  smogRequired?: boolean;
  smogFee?: number;
  inspectionRequired?: boolean;
  inspectionFee?: number;
}

export interface DriversLicenseData {
  renewalYears: number;
  fee: number;
  realIdFee: number;
}

export interface StateTaxData {
  hasStateTax: boolean;
  complexity: "none" | "low" | "medium" | "high";
  averageTimeHours: number;
}

export interface PropertyTaxData {
  paymentFrequency: "annual" | "biannual";
  averageRate: number;
}

export interface PetLicenseData {
  required: boolean;
  dogLicenseFee: number;
  catLicenseRequired: boolean;
  rabiesRequired: boolean;
  renewalFrequency: "annual" | "biennial" | "triennial";
}

export interface HuntingFishingData {
  residentHuntingLicense: number;
  residentFishingLicense: number;
  comboLicense: number;
  renewalFrequency: "annual";
}

export interface BoatRegistrationData {
  baseFee: number;
  renewalFrequency: "annual" | "biennial" | "triennial";
  titlingRequired: boolean;
  titlingFee: number;
}

export interface FirearmsData {
  permitRequired: boolean;
  permitFee: number;
  constitutionalCarry: boolean;
  backgroundCheckRequired: boolean;
}

export interface BusinessLicenseData {
  stateRequired: boolean;
  localMayRequire: boolean;
  annualReportFee: number;
}

export interface StateData {
  state: "california" | "texas" | "florida" | "indiana";
  vehicleRegistration: VehicleRegistrationData;
  driversLicense: DriversLicenseData;
  stateTax: StateTaxData;
  propertyTax: PropertyTaxData;
  petLicense?: PetLicenseData;
  huntingFishing?: HuntingFishingData;
  boatRegistration?: BoatRegistrationData;
  firearms?: FirearmsData;
  businessLicense?: BusinessLicenseData;
}

// Results
export interface ObligationResult {
  obligationId: string;
  name: string;
  timeSpent: number;
  feePaid: number;
}

export interface ErrorResult {
  errorId: string;
  name: string;
  displayMessage: string;
  totalCost: number;
  totalTime: number;
  cascadeTriggered: string[];
  preventionMessage?: string;
}

export interface SystemYearResult {
  hours: number;
  fees: number;
  penalties: number;
  forms: number;
  logins: number;
  physicalVisits: number;
  deadlinesTracked: number;
  obligations: ObligationResult[];
}

export interface LegacyYearResult extends SystemYearResult {
  errors: ErrorResult[];
}

export interface ModernYearResult extends SystemYearResult {
  errorsPrevented: ErrorResult[];
}

export interface YearResult {
  year: number;
  age: number;
  legacy: LegacyYearResult;
  modern: ModernYearResult;
  lifeEvents: LifeEvent[];
}

// Lifetime Summary
export interface LegacySummary {
  totalHours: number;
  totalFees: number;
  totalPenalties: number;
  totalForms: number;
  totalLogins: number;
  totalPhysicalVisits: number;
  totalErrors: number;
  totalErrorCost: number;
  totalErrorTime: number;
  worstYear: YearResult | null;
  worstError: ErrorResult | null;
}

export interface ModernSummary {
  totalHours: number;
  totalFees: number;
  totalPenalties: number;
  totalForms: number;
  totalLogins: number;
  totalPhysicalVisits: number;
  totalErrors: number;
  totalErrorCost: number;
  totalErrorTime: number;
  errorsPrevented: number;
}

export interface ComparisonSummary {
  hoursSaved: number;
  moneySaved: number;
  formsSaved: number;
  visitsSaved: number;
  errorsPreventedValue: number;
}

export interface LifetimeSummary {
  yearsSimulated: number;
  yearResults: YearResult[];
  legacy: LegacySummary;
  modern: ModernSummary;
  comparison: ComparisonSummary;
}

// Health and Stress Factors
export interface HealthState {
  stressLevel: number; // 0-1: Current stress (resets partially each year)
  chronicStress: number; // 0-1: Accumulated long-term stress
  sleepQuality: number; // 0-1: 1 = well rested, 0 = severe sleep deprivation
  healthStatus: number; // 0-1: 1 = perfect health, 0 = severe health issues
  cognitiveLoad: number; // 0-1: Current mental bandwidth usage
  burnoutRisk: number; // 0-1: Risk of complete administrative paralysis
}

export interface HealthEvent {
  type: HealthEventType;
  age: number;
  year: number;
  severity: number; // 0-1: How severe the event was
  duration: number; // How many years the effects last
}

export type HealthEventType =
  | "illness"
  | "injury"
  | "hospitalization"
  | "chronic_condition"
  | "mental_health_crisis"
  | "sleep_disorder"
  | "caregiver_burden"
  | "job_stress"
  | "financial_stress"
  | "relationship_stress";

// Health impact on error probability
export interface HealthImpact {
  errorMultiplier: number; // Multiplier applied to all error probabilities
  description: string; // Human-readable description of current state
  activeFactors: string[]; // List of factors currently affecting the person
}

// Positive Events and State
export type PositiveEventType =
  | "pay_raise"
  | "job_promotion"
  | "financial_windfall"
  | "hired_tax_professional"
  | "setup_autopay"
  | "got_organized"
  | "stress_relief"
  | "health_improvement"
  | "strong_social_support"
  | "stable_routine"
  | "reduced_work_hours"
  | "completed_major_task";

export interface PositiveEvent {
  type: PositiveEventType;
  age: number;
  year: number;
  magnitude: number;
  duration: number;
}

export interface PositiveState {
  financialSecurity: number;
  organizationLevel: number;
  socialSupport: number;
  workLifeBalance: number;
  proactiveSetup: number;
  overallResilience: number;
}

export interface PositiveImpact {
  errorReductionMultiplier: number;
  description: string;
  protectiveFactors: string[];
}

// Simulation State
export interface SimulationState {
  profile: UserProfile | null;
  yearResults: YearResult[];
  lifetimeSummary: LifetimeSummary | null;
  currentYearIndex: number;
  isPlaying: boolean;
  playbackSpeed: 0.5 | 1 | 2;
  isSimulating: boolean;
}
