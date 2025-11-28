# Design Document

## Overview

The Citizen Friction Simulator is a Next.js 14 application using the App Router with static export capabilities. The application consists of three main views: an input form, an animated simulation timeline, and a results summary. All computation happens client-side using TypeScript, with data stored in static JSON files. The architecture emphasizes deterministic calculations through seeded random number generation, enabling shareable and reproducible simulations.

The core design principle is to make government friction visceral and personal by showing users their own numbers. The application uses a split-screen visualization to contrast the legacy system (characterized by manual processes, multiple logins, physical visits, and punitive error handling) against a hypothetical modern system (characterized by automation, unified access, and proactive error prevention).

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Next.js App Router                      │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐    │  │
│  │  │   Input    │  │ Simulation │  │  Results   │    │  │
│  │  │    Page    │→ │    Page    │→ │    Page    │    │  │
│  │  └────────────┘  └────────────┘  └────────────┘    │  │
│  │         ↓               ↓               ↓           │  │
│  │  ┌──────────────────────────────────────────────┐  │  │
│  │  │         React Components Layer               │  │  │
│  │  │  • InputForm  • TimelineColumn               │  │  │
│  │  │  • ErrorPopup • RunningTotals                │  │  │
│  │  │  • SummaryCard • ShareableImage              │  │  │
│  │  └──────────────────────────────────────────────┘  │  │
│  │         ↓               ↓               ↓           │  │
│  │  ┌──────────────────────────────────────────────┐  │  │
│  │  │         Business Logic Layer                 │  │  │
│  │  │  • calculator.ts  • errorEngine.ts           │  │  │
│  │  │  • lifeEvents.ts  • eligibility.ts           │  │  │
│  │  └──────────────────────────────────────────────┘  │  │
│  │         ↓               ↓               ↓           │  │
│  │  ┌──────────────────────────────────────────────┐  │  │
│  │  │            Data Layer                        │  │  │
│  │  │  • obligations.json  • errors.json           │  │  │
│  │  │  • california.json   • texas.json            │  │  │
│  │  │  • florida.json                              │  │  │
│  │  └──────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

- **Framework**: Next.js 14 with App Router, configured for static export
- **Language**: TypeScript with strict mode enabled
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: React hooks (useState, useReducer, useContext)
- **Animations**: Framer Motion for timeline animations and transitions
- **Charts**: Recharts for summary visualizations
- **Random Generation**: seedrandom library for deterministic randomness
- **Image Generation**: html-to-image for shareable social cards
- **Deployment**: Vercel free tier with static hosting

### Directory Structure

```
/citizen-friction-simulator
├── /app
│   ├── layout.tsx                 # Root layout with metadata
│   ├── page.tsx                   # Landing/input page
│   ├── /simulation
│   │   └── page.tsx               # Animated simulation view
│   └── /results
│       └── page.tsx               # Summary and share page
├── /components
│   ├── InputForm.tsx              # User profile input form
│   ├── SimulationView.tsx         # Main simulation container
│   ├── TimelineColumn.tsx         # Single system timeline
│   ├── ErrorEventPopup.tsx        # Error notification modal
│   ├── RunningTotals.tsx          # Live cumulative stats
│   ├── SummaryCard.tsx            # Results summary display
│   └── ShareableImage.tsx         # Social media card generator
├── /lib
│   ├── calculator.ts              # Core simulation engine
│   ├── errorEngine.ts             # Error evaluation logic
│   ├── lifeEvents.ts              # Life event generation
│   ├── eligibility.ts             # Rule evaluation engine
│   ├── obligations.ts             # Obligation filtering logic
│   ├── stateData.ts               # State data loader
│   ├── urlEncoder.ts              # URL parameter encoding
│   └── types.ts                   # TypeScript interfaces
├── /data
│   ├── obligations.json           # Universal obligations
│   ├── errors.json                # Error event definitions
│   └── /states
│       ├── california.json        # CA-specific data
│       ├── texas.json             # TX-specific data
│       └── florida.json           # FL-specific data
└── /public
    └── /assets                    # Static assets
```

## Components and Interfaces

### Core Data Types

```typescript
// User profile input
interface UserProfile {
  age: number;                                    // 18-80
  lifeExpectancy: number;                         // Default: 78
  state: "california" | "texas" | "florida";
  housing: "own" | "rent";
  vehicle: boolean;
  employment: "employed" | "self-employed" | "retired";
  maritalStatus: "single" | "married" | "divorced";
  children: number;                               // 0-10
  licensedProfession: string | null;
  randomSeed?: number;
}

// Government obligation definition
interface Obligation {
  id: string;
  name: string;
  description: string;
  frequency: "annual" | "biennial" | "once" | "trigger";
  triggerEvent?: LifeEventType;
  eligibleIf: EligibilityRule | CompoundRule | "always";
  legacy: SystemRequirements;
  modern: SystemRequirements;
  errorEligible: boolean;
  errorType?: string;
}

interface SystemRequirements {
  timeHours: number;
  baseFee: number;
  latePenalty: number;
  physicalVisitRequired: boolean;
  formsCount: number;
  separateLogin: boolean;
  deadlineTracking: boolean;
}

// Error event definition
interface ErrorEvent {
  id: string;
  name: string;
  displayMessage: string;
  eligibleIf: EligibilityRule | CompoundRule | "always";
  baseProbability: number;                        // 0.05 - 0.20
  probabilityModifiers: ProbabilityModifier[];
  legacyConsequences: ErrorConsequences;
  modernConsequences: ErrorConsequences;
  modernPreventionMessage: string;
}

interface ErrorConsequences {
  immediateFee: number;
  ongoingPenaltyPerMonth: number;
  monthsOfPenalty: number;
  timeToResolveHours: number;
  physicalVisitsRequired: number;
  creditImpact: boolean;
  legalRisk: boolean;
  cascadeEventIds: string[];
}

interface ProbabilityModifier {
  condition: EligibilityRule | CompoundRule;
  modifier: number;
}

// Eligibility rule system
interface EligibilityRule {
  field: keyof UserProfile;
  operator: "equals" | "notEquals" | "greaterThan" | "lessThan" | "exists" | "notExists";
  value?: any;
}

interface CompoundRule {
  operator: "and" | "or";
  rules: (EligibilityRule | CompoundRule)[];
}

// Life events
type LifeEventType = "move" | "marriage" | "divorce" | "child_born" | "job_change" | "retirement";

interface LifeEvent {
  type: LifeEventType;
  age: number;
  year: number;
}

// Simulation results
interface YearResult {
  year: number;
  age: number;
  legacy: SystemYearResult;
  modern: SystemYearResult;
}

interface SystemYearResult {
  hours: number;
  fees: number;
  penalties: number;
  forms: number;
  logins: number;
  physicalVisits: number;
  deadlinesTracked: number;
  obligations: ObligationResult[];
  errors: ErrorResult[];
  errorsPrevented?: ErrorResult[];
}

interface ObligationResult {
  obligationId: string;
  name: string;
  timeSpent: number;
  feePaid: number;
}

interface ErrorResult {
  errorId: string;
  name: string;
  displayMessage: string;
  totalCost: number;
  totalTime: number;
  cascadeTriggered: string[];
}

// Lifetime summary
interface LifetimeSummary {
  yearsSimulated: number;
  legacy: SystemLifetimeSummary;
  modern: SystemLifetimeSummary;
  comparison: ComparisonMetrics;
}

interface SystemLifetimeSummary {
  totalHours: number;
  totalFees: number;
  totalPenalties: number;
  totalForms: number;
  totalLogins: number;
  totalPhysicalVisits: number;
  totalErrors: number;
  totalErrorCost: number;
  totalErrorTime: number;
  worstYear?: YearResult;
  worstError?: ErrorResult;
  errorsPrevented?: number;
}

interface ComparisonMetrics {
  hoursSaved: number;
  moneySaved: number;
  formsSaved: number;
  visitsSaved: number;
  errorsPreventedValue: number;
}

// State-specific data
interface StateData {
  state: "california" | "texas" | "florida";
  vehicleRegistration: VehicleRegistrationData;
  driversLicense: DriversLicenseData;
  stateTax: StateTaxData;
  propertyTax: PropertyTaxData;
}

interface VehicleRegistrationData {
  frequency: "annual" | "biennial";
  baseFee: number;
  latePenalty: number;
  smogRequired?: boolean;
  smogFee?: number;
  inspectionRequired?: boolean;
  inspectionFee?: number;
}

interface DriversLicenseData {
  renewalYears: number;
  fee: number;
  realIdFee: number;
}

interface StateTaxData {
  hasStateTax: boolean;
  complexity: "none" | "low" | "medium" | "high";
  averageTimeHours: number;
}

interface PropertyTaxData {
  paymentFrequency: "annual" | "biannual";
  averageRate: number;
}
```

### Component Interfaces

```typescript
// InputForm component
interface InputFormProps {
  onSubmit: (profile: UserProfile) => void;
  initialValues?: Partial<UserProfile>;
}

// SimulationView component
interface SimulationViewProps {
  profile: UserProfile;
  summary: LifetimeSummary;
  yearResults: YearResult[];
}

// TimelineColumn component
interface TimelineColumnProps {
  systemType: "legacy" | "modern";
  currentYear: YearResult;
  isAnimating: boolean;
}

// ErrorEventPopup component
interface ErrorEventPopupProps {
  error: ErrorResult;
  systemType: "legacy" | "modern";
  preventionMessage?: string;
  onDismiss: () => void;
}

// RunningTotals component
interface RunningTotalsProps {
  legacyTotals: Partial<SystemLifetimeSummary>;
  modernTotals: Partial<SystemLifetimeSummary>;
}

// SummaryCard component
interface SummaryCardProps {
  summary: LifetimeSummary;
  profile: UserProfile;
}

// ShareableImage component
interface ShareableImageProps {
  summary: LifetimeSummary;
  onGenerate: (imageBlob: Blob) => void;
}
```

## Data Models

### Obligations Data Structure

The obligations.json file contains an array of obligation definitions. Each obligation specifies:

- Unique identifier and descriptive name
- Frequency of occurrence (annual, biennial, once, or triggered by life events)
- Eligibility rules determining which users must complete this obligation
- Time and cost requirements for both legacy and modern systems
- Whether the obligation is eligible for error events

Example obligations include:
- Federal and state income tax filing
- Vehicle registration and driver's license renewal
- Voter registration and address updates
- Property tax payments
- Professional license renewals
- Life event-triggered obligations (marriage license, birth certificates, etc.)

### Error Events Data Structure

The errors.json file contains an array of error event definitions. Each error specifies:

- Unique identifier and user-facing display message
- Eligibility rules determining which users can experience this error
- Base probability (5-20%) and conditional modifiers
- Consequences in the legacy system (fees, penalties, time, visits, cascades)
- Prevention mechanism in the modern system (always zero cost)

Example errors include:
- Missed vehicle registration renewal
- Late tax filing
- Expired driver's license
- Forgotten address updates leading to missed mail
- Missed jury duty summons
- Lapsed professional licenses
- Late property tax payments

### State-Specific Data Structure

Each state JSON file (california.json, texas.json, florida.json) contains:

- Vehicle registration frequency, fees, and inspection requirements
- Driver's license renewal period and fees
- State tax complexity and average time burden
- Property tax payment frequency and average rates

This data is sourced from official state government websites and DMV documentation.

## Data Models

### Seeded Random Number Generation

The application uses the seedrandom library to generate deterministic random sequences. The seed is either:
1. Provided in the URL query parameter (for shared simulations)
2. Generated by hashing the user profile (for new simulations)

```typescript
import seedrandom from 'seedrandom';

function createSeededRNG(profile: UserProfile): { rng: () => number; seed: number } {
  const seed = profile.randomSeed || hashProfile(profile);
  const rng = seedrandom(seed.toString());
  return { rng, seed };
}

function hashProfile(profile: UserProfile): number {
  const str = JSON.stringify({
    age: profile.age,
    state: profile.state,
    housing: profile.housing,
    vehicle: profile.vehicle,
    employment: profile.employment,
    maritalStatus: profile.maritalStatus,
    children: profile.children,
    licensedProfession: profile.licensedProfession
  });
  
  // djb2 hash algorithm
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}
```

### Eligibility Rule Evaluation

The eligibility system uses a declarative rule format that can be serialized to JSON:

```typescript
function checkEligibility(
  rule: EligibilityRule | CompoundRule | "always",
  profile: UserProfile
): boolean {
  if (rule === "always") return true;
  
  // Handle compound rules (AND/OR)
  if ("operator" in rule && (rule.operator === "and" || rule.operator === "or")) {
    const results = rule.rules.map(r => checkEligibility(r, profile));
    return rule.operator === "and" 
      ? results.every(Boolean) 
      : results.some(Boolean);
  }
  
  // Handle simple rules
  const simpleRule = rule as EligibilityRule;
  const fieldValue = profile[simpleRule.field];
  
  switch (simpleRule.operator) {
    case "equals":
      return fieldValue === simpleRule.value;
    case "notEquals":
      return fieldValue !== simpleRule.value;
    case "greaterThan":
      return typeof fieldValue === "number" && fieldValue > simpleRule.value;
    case "lessThan":
      return typeof fieldValue === "number" && fieldValue < simpleRule.value;
    case "exists":
      return fieldValue !== null && fieldValue !== undefined;
    case "notExists":
      return fieldValue === null || fieldValue === undefined;
    default:
      return false;
  }
}
```

### Life Event Generation

Life events are generated probabilistically based on age and current profile state:

```typescript
function generateLifeEvents(
  profile: UserProfile,
  rng: () => number
): LifeEvent[] {
  const events: LifeEvent[] = [];
  const startYear = new Date().getFullYear();
  const mutableProfile = { ...profile };
  
  for (let age = profile.age; age <= profile.lifeExpectancy; age++) {
    const year = startYear + (age - profile.age);
    
    // Move events (10% renters, 5% owners)
    const moveProbability = mutableProfile.housing === "rent" ? 0.10 : 0.05;
    if (rng() < moveProbability) {
      events.push({ type: "move", age, year });
    }
    
    // Marriage events (8% ages 22-35, 3% ages 36-45, only if single)
    if (mutableProfile.maritalStatus === "single" && age >= 22 && age <= 45) {
      const marriageProbability = age <= 35 ? 0.08 : 0.03;
      if (rng() < marriageProbability) {
        events.push({ type: "marriage", age, year });
        mutableProfile.maritalStatus = "married";
      }
    }
    
    // Divorce events (2% per year if married)
    if (mutableProfile.maritalStatus === "married" && rng() < 0.02) {
      events.push({ type: "divorce", age, year });
      mutableProfile.maritalStatus = "divorced";
    }
    
    // Child birth events (12% if married, ages 25-42, fewer than 3 children)
    if (mutableProfile.maritalStatus === "married" && 
        age >= 25 && age <= 42 && 
        mutableProfile.children < 3) {
      if (rng() < 0.12) {
        events.push({ type: "child_born", age, year });
        mutableProfile.children++;
      }
    }
    
    // Job change events (15% if employed)
    if (mutableProfile.employment === "employed" && rng() < 0.15) {
      events.push({ type: "job_change", age, year });
    }
    
    // Retirement events (40% at 65, 25% after 65)
    if (mutableProfile.employment !== "retired" && age >= 65) {
      const retirementProbability = age === 65 ? 0.40 : 0.25;
      if (rng() < retirementProbability) {
        events.push({ type: "retirement", age, year });
        mutableProfile.employment = "retired";
      }
    }
  }
  
  return events;
}
```

### Obligation Filtering

Obligations are filtered each year based on frequency, eligibility, and life events:

```typescript
function getObligationsForYear(
  profile: UserProfile,
  age: number,
  yearEvents: LifeEvent[],
  stateData: StateData,
  obligations: Obligation[]
): Obligation[] {
  const applicableObligations: Obligation[] = [];
  const yearsSinceStart = age - profile.age;
  
  for (const obligation of obligations) {
    // Check eligibility
    if (!checkEligibility(obligation.eligibleIf, profile)) continue;
    
    // Check frequency
    let isApplicable = false;
    
    switch (obligation.frequency) {
      case "annual":
        isApplicable = true;
        break;
      case "biennial":
        isApplicable = yearsSinceStart % 2 === 0;
        break;
      case "once":
        isApplicable = yearsSinceStart === 0;
        break;
      case "trigger":
        isApplicable = yearEvents.some(e => e.type === obligation.triggerEvent);
        break;
    }
    
    // Special handling for periodic renewals
    if (obligation.id === "drivers_license") {
      isApplicable = yearsSinceStart % stateData.driversLicense.renewalYears === 0;
    }
    if (obligation.id === "passport") {
      isApplicable = yearsSinceStart % 10 === 0;
    }
    
    if (isApplicable) {
      applicableObligations.push(obligation);
    }
  }
  
  return applicableObligations;
}
```

### Error Evaluation

Errors are evaluated each year with probability calculations and cascade handling:

```typescript
function evaluateErrors(
  profile: UserProfile,
  age: number,
  obligations: Obligation[],
  errors: ErrorEvent[],
  rng: () => number
): ErrorResult[] {
  const results: ErrorResult[] = [];
  const maxProbability = 0.25;
  
  for (const error of errors) {
    // Check eligibility
    if (!checkEligibility(error.eligibleIf, profile)) continue;
    
    // Calculate probability
    let probability = error.baseProbability;
    for (const modifier of error.probabilityModifiers) {
      if (checkEligibility(modifier.condition, profile)) {
        probability += modifier.modifier;
      }
    }
    probability = Math.min(probability, maxProbability);
    
    // Roll for error occurrence
    if (rng() < probability) {
      const result = calculateErrorResult(error);
      results.push(result);
      
      // Process cascades
      for (const cascadeId of error.legacyConsequences.cascadeEventIds) {
        if (rng() < 0.5) {
          const cascadeError = errors.find(e => e.id === cascadeId);
          if (cascadeError && checkEligibility(cascadeError.eligibleIf, profile)) {
            const cascadeResult = calculateErrorResult(cascadeError);
            cascadeResult.cascadeTriggered = [error.id];
            results.push(cascadeResult);
          }
        }
      }
    }
  }
  
  return results;
}

function calculateErrorResult(error: ErrorEvent): ErrorResult {
  const consequences = error.legacyConsequences;
  const totalCost = consequences.immediateFee + 
    (consequences.ongoingPenaltyPerMonth * consequences.monthsOfPenalty);
  const totalTime = consequences.timeToResolveHours + 
    (consequences.physicalVisitsRequired * 1.5);
  
  return {
    errorId: error.id,
    name: error.name,
    displayMessage: error.displayMessage,
    totalCost,
    totalTime,
    cascadeTriggered: []
  };
}
```

### Main Simulation Engine

The core simulation function orchestrates all components:

```typescript
function runSimulation(
  profile: UserProfile,
  obligations: Obligation[],
  errors: ErrorEvent[],
  stateData: StateData
): { summary: LifetimeSummary; yearResults: YearResult[] } {
  const { rng, seed } = createSeededRNG(profile);
  profile.randomSeed = seed;
  
  const mutableProfile = { ...profile };
  const lifeEvents = generateLifeEvents(mutableProfile, rng);
  const yearResults: YearResult[] = [];
  
  for (let age = profile.age; age <= profile.lifeExpectancy; age++) {
    const year = new Date().getFullYear() + (age - profile.age);
    const yearEvents = lifeEvents.filter(e => e.age === age);
    
    // Update profile based on life events
    for (const event of yearEvents) {
      if (event.type === "marriage") mutableProfile.maritalStatus = "married";
      if (event.type === "divorce") mutableProfile.maritalStatus = "divorced";
      if (event.type === "child_born") mutableProfile.children++;
      if (event.type === "retirement") mutableProfile.employment = "retired";
    }
    
    const applicableObligations = getObligationsForYear(
      mutableProfile, age, yearEvents, stateData, obligations
    );
    const errorResults = evaluateErrors(
      mutableProfile, age, applicableObligations, errors, rng
    );
    
    const yearResult = calculateYearResult(
      year, age, applicableObligations, errorResults
    );
    yearResults.push(yearResult);
  }
  
  const summary = aggregateLifetimeSummary(yearResults);
  return { summary, yearResults };
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After reviewing all testable criteria from the prework, several properties can be consolidated:

- Properties 1.2, 1.3, 1.4 all test form validation and can be combined into a comprehensive input validation property
- Properties 3.1, 12.2, 12.3, 12.4 all test determinism and can be combined into a single reproducibility property
- Properties 10.2, 10.3, 10.4, 10.5 all test life event consequences and can be combined into a single life event handling property
- Properties 2.2 and 2.3 test obligation processing and can be combined
- Properties 5.2, 5.3, 5.4 test summary calculations and can be combined

The remaining properties provide unique validation value and should be kept separate.

### Core Properties

Property 1: Input validation completeness
*For any* user input, if any required field is missing or any field contains invalid data (age outside 18-80, invalid state, negative children), then form submission should be prevented and appropriate validation errors should be displayed
**Validates: Requirements 1.2, 1.4**

Property 2: Simulation completeness
*For any* valid user profile, the simulation should generate exactly (lifeExpectancy - age + 1) year results, where each year contains all required metrics (hours, fees, penalties, forms, logins, visits) for both legacy and modern systems
**Validates: Requirements 2.1, 2.3**

Property 3: Obligation filtering correctness
*For any* year in the simulation, all returned obligations should satisfy both eligibility rules (based on user profile) and frequency rules (annual, biennial, trigger-based), and no eligible obligations should be omitted
**Validates: Requirements 2.2**

Property 4: Deterministic simulation reproducibility
*For any* user profile and random seed, running the simulation multiple times should produce identical results including the same life events, error events, and all calculated metrics
**Validates: Requirements 3.1, 12.2, 12.3, 12.4**

Property 5: Error probability calculation correctness
*For any* error event and user profile, the calculated probability should equal the base probability plus all applicable modifiers, capped at 0.25, and should never be negative
**Validates: Requirements 3.2**

Property 6: Modern system error prevention
*For any* error event that triggers in the legacy system, the modern system version should have totalCost = 0, totalTime = 0, and a non-empty prevention message
**Validates: Requirements 3.4**

Property 7: Running totals consistency
*For any* point in the simulation timeline, the running totals should equal the sum of all metrics from the start through the current year for both legacy and modern systems
**Validates: Requirements 4.5**

Property 8: Summary aggregation correctness
*For any* completed simulation, the lifetime summary totals should equal the sum of all yearly results, and comparison metrics should equal the difference between legacy and modern totals
**Validates: Requirements 5.1, 5.2**

Property 9: Worst year identification correctness
*For any* completed simulation, the identified worst year should have the maximum value of (fees + penalties) among all years in the legacy system
**Validates: Requirements 5.3**

Property 10: Worst error identification correctness
*For any* completed simulation with at least one error, the identified worst error should have the maximum totalCost among all errors in the legacy system
**Validates: Requirements 5.4**

Property 11: URL encoding round-trip consistency
*For any* user profile, encoding it to a URL and then decoding should produce an equivalent profile that generates an identical simulation (same seed, same results)
**Validates: Requirements 6.1, 6.2, 12.5**

Property 12: Life event consequence application
*For any* life event that occurs (move, marriage, divorce, child birth, retirement), the simulation should update the user profile state, trigger appropriate obligations, and modify error probabilities for subsequent years
**Validates: Requirements 10.2, 10.3, 10.4, 10.5**

Property 13: Shareable image dimension consistency
*For any* completed simulation, the generated shareable image should have dimensions of exactly 1200x630 pixels regardless of device screen size or viewport dimensions
**Validates: Requirements 8.5**

Property 14: Seed generation consistency
*For any* user profile without a provided seed, the generated seed should be deterministic based on the profile data, such that identical profiles always generate the same seed
**Validates: Requirements 12.1**

## Error Handling

### Input Validation Errors

The application validates all user inputs before simulation:

- Age must be a number between 18 and 80 (inclusive)
- State must be one of the three supported states
- Children count must be a non-negative integer between 0 and 10
- All required fields must be non-empty

Validation errors are displayed inline with the form field and prevent submission. Error messages are clear and actionable (e.g., "Age must be between 18 and 80").

### Data Loading Errors

If static JSON files fail to load:

- Display a user-friendly error message
- Provide a retry mechanism
- Log detailed error information to console for debugging
- Prevent simulation from starting with incomplete data

### Calculation Errors

If unexpected errors occur during simulation:

- Catch and log the error with context (profile, current year, etc.)
- Display a user-friendly error message
- Offer to restart the simulation
- Do not crash the application

### URL Decoding Errors

If a shared URL contains invalid parameters:

- Validate all parameters before using them
- Fall back to default values for invalid parameters
- Display a warning message if parameters were corrected
- Allow the user to proceed with corrected values or return to input form

### Image Generation Errors

If shareable image generation fails:

- Display an error message
- Offer alternative sharing options (copy URL only)
- Log the error for debugging
- Do not block other functionality

## Testing Strategy

### Unit Testing

Unit tests will verify individual functions and components:

- **Eligibility rule evaluation**: Test checkEligibility with various rule types and profiles
- **Probability calculations**: Test error probability calculation with various modifiers
- **Life event generation**: Test event generation logic with different profiles and ages
- **Obligation filtering**: Test getObligationsForYear with various profiles and frequencies
- **Error evaluation**: Test evaluateErrors with various error definitions and profiles
- **Aggregation functions**: Test summary calculation and worst year/error identification
- **URL encoding/decoding**: Test round-trip consistency for various profiles
- **Hash function**: Test profile hashing produces consistent results

### Property-Based Testing

Property-based tests will verify universal properties across many randomly generated inputs using **fast-check** (JavaScript property-based testing library):

- Each property-based test will run a minimum of 100 iterations
- Tests will use fast-check's built-in generators and custom generators for domain types
- Each test will be tagged with a comment referencing the design document property

**Custom Generators:**

```typescript
// Generator for valid user profiles
const userProfileArbitrary = fc.record({
  age: fc.integer({ min: 18, max: 80 }),
  lifeExpectancy: fc.integer({ min: 78, max: 100 }),
  state: fc.constantFrom("california", "texas", "florida"),
  housing: fc.constantFrom("own", "rent"),
  vehicle: fc.boolean(),
  employment: fc.constantFrom("employed", "self-employed", "retired"),
  maritalStatus: fc.constantFrom("single", "married", "divorced"),
  children: fc.integer({ min: 0, max: 10 }),
  licensedProfession: fc.option(fc.string(), { nil: null }),
  randomSeed: fc.option(fc.integer({ min: 0 }), { nil: undefined })
});

// Generator for invalid ages
const invalidAgeArbitrary = fc.oneof(
  fc.integer({ max: 17 }),
  fc.integer({ min: 81 }),
  fc.constant(NaN),
  fc.constant(null),
  fc.constant(undefined)
);

// Generator for eligibility rules
const eligibilityRuleArbitrary: fc.Arbitrary<EligibilityRule> = fc.record({
  field: fc.constantFrom("age", "state", "housing", "vehicle", "employment", "maritalStatus", "children"),
  operator: fc.constantFrom("equals", "notEquals", "greaterThan", "lessThan", "exists", "notExists"),
  value: fc.anything()
});
```

**Example Property Test:**

```typescript
// Feature: citizen-friction-simulator, Property 4: Deterministic simulation reproducibility
test("simulation produces identical results for same profile and seed", () => {
  fc.assert(
    fc.property(userProfileArbitrary, fc.integer({ min: 0 }), (profile, seed) => {
      const profileWithSeed = { ...profile, randomSeed: seed };
      
      const result1 = runSimulation(profileWithSeed, obligations, errors, stateData);
      const result2 = runSimulation(profileWithSeed, obligations, errors, stateData);
      
      expect(result1).toEqual(result2);
    }),
    { numRuns: 100 }
  );
});
```

### Integration Testing

Integration tests will verify component interactions:

- Form submission creates correct profile and navigates to simulation
- Simulation view receives profile and renders both timelines
- Timeline components display obligations and errors correctly
- Results view receives summary and renders all statistics
- Share functionality generates correct URLs and images

### Accessibility Testing

Accessibility tests will verify WCAG 2.1 AA compliance:

- Automated testing with axe-core or similar tool
- Keyboard navigation testing (tab order, focus indicators)
- Screen reader testing with NVDA/JAWS
- Color contrast verification
- Reduced motion preference testing

### Visual Regression Testing

Visual tests will verify UI consistency:

- Screenshot comparison for key views
- Responsive layout verification at multiple breakpoints
- Animation and transition verification
- Error state rendering verification

## UI Design Specifications

### Color System

```css
:root {
  /* Legacy System Theme */
  --legacy-bg: #FEF2F2;
  --legacy-primary: #DC2626;
  --legacy-secondary: #F87171;
  --legacy-text: #7F1D1D;
  --legacy-accent: #FCA5A5;
  
  /* Modern System Theme */
  --modern-bg: #F0FDF4;
  --modern-primary: #16A34A;
  --modern-secondary: #4ADE80;
  --modern-text: #14532D;
  --modern-accent: #86EFAC;
  
  /* Neutral Colors */
  --neutral-bg: #F9FAFB;
  --neutral-text: #111827;
  --neutral-muted: #6B7280;
  --neutral-border: #E5E7EB;
  --neutral-white: #FFFFFF;
}
```

### Typography

```css
/* Font Families */
--font-sans: 'Inter', system-ui, -apple-system, sans-serif;
--font-mono: 'JetBrains Mono', 'Courier New', monospace;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Spacing System

```css
/* Spacing Scale (Tailwind-compatible) */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
```

### Component Patterns

**Cards:**
- Border radius: 12px (rounded-xl)
- Shadow: 0 1px 3px rgba(0,0,0,0.1)
- Border: 1px solid var(--neutral-border)
- Padding: 24px

**Buttons:**
- Border radius: 8px (rounded-lg)
- Font weight: 500 (medium)
- Transition: all 200ms ease-out
- Padding: 12px 24px
- Primary: background var(--modern-primary), text white
- Secondary: background transparent, border 1px solid, text var(--neutral-text)

**Inputs:**
- Border radius: 6px (rounded-md)
- Border: 1px solid var(--neutral-border)
- Focus: ring 2px var(--modern-primary), ring-offset 2px
- Padding: 10px 12px
- Font size: 16px (prevents zoom on iOS)

**Animations:**
- Duration: 200-300ms
- Easing: ease-out
- Respect prefers-reduced-motion

### Responsive Breakpoints

```css
/* Mobile First Approach */
--breakpoint-sm: 640px;   /* Small devices */
--breakpoint-md: 768px;   /* Tablets */
--breakpoint-lg: 1024px;  /* Desktops */
--breakpoint-xl: 1280px;  /* Large desktops */
```

### Layout Specifications

**Input Form:**
- Max width: 600px
- Centered on page
- Single column layout
- Progressive disclosure for optional fields

**Simulation View:**
- Full width on desktop (split 50/50)
- Stacked on mobile (legacy first, then modern)
- Fixed bottom bar for running totals
- Sticky year indicator at top

**Results View:**
- Max width: 1200px
- Centered on page
- Grid layout for statistics (2 columns on desktop, 1 on mobile)
- Prominent comparison visualization

## Performance Considerations

### Optimization Strategies

1. **Static Generation**: Use Next.js static export to pre-render all pages at build time
2. **Code Splitting**: Lazy load simulation and results pages to reduce initial bundle size
3. **Memoization**: Use React.memo and useMemo for expensive calculations
4. **Virtual Scrolling**: If timeline becomes long, implement virtual scrolling for year list
5. **Web Workers**: Consider moving simulation calculation to web worker for large simulations
6. **Image Optimization**: Use Next.js Image component for optimized asset loading

### Bundle Size Targets

- Initial page load: < 100KB (gzipped)
- Total JavaScript: < 300KB (gzipped)
- CSS: < 50KB (gzipped)
- Time to Interactive: < 3 seconds on 3G

### Calculation Performance

- Simulation calculation should complete in < 500ms for typical profiles (60 years)
- UI should remain responsive during calculation
- Consider showing progress indicator for simulations > 200ms

## Deployment Configuration

### Next.js Configuration

```javascript
// next.config.js
module.exports = {
  output: 'export',
  images: {
    unoptimized: true // Required for static export
  },
  trailingSlash: true,
  basePath: process.env.BASE_PATH || '',
  assetPrefix: process.env.ASSET_PREFIX || ''
};
```

### Vercel Configuration

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "out",
  "framework": "nextjs",
  "regions": ["iad1"],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

### Environment Variables

```
NEXT_PUBLIC_APP_URL=https://citizenfriction.com
NEXT_PUBLIC_ANALYTICS_ID=<optional>
```

## Future Enhancements

### Post-MVP Features

1. **Additional States**: Expand from 3 MVP states to all 50 states
2. **Custom Life Events**: Allow users to inject specific life events at specific ages
3. **Historical Mode**: Run simulation from a past year to show "what if"
4. **Comparison Mode**: Compare two different profiles side-by-side
5. **Aggregate Statistics**: Show "average American" statistics based on demographic data
6. **Embed Widget**: Provide embeddable widget for news sites and blogs
7. **API Access**: Provide JSON API for researchers and data journalists
8. **Detailed Citations**: Link each fee and penalty to source documentation
9. **Export Options**: Allow export of results as PDF or CSV
10. **Social Features**: Allow users to see anonymized aggregate data from other users

### Technical Improvements

1. **Progressive Web App**: Add service worker for offline functionality
2. **Internationalization**: Support multiple languages
3. **Advanced Analytics**: Track user behavior and simulation patterns
4. **A/B Testing**: Test different UI variations for engagement
5. **Performance Monitoring**: Add real user monitoring (RUM)
6. **Error Tracking**: Integrate Sentry or similar for error tracking

## Success Metrics

### Primary Metrics

- **Simulation Completions**: Number of users who complete a full simulation
- **Time on Site**: Average time spent on the application
- **Share Rate**: Percentage of users who share their results
- **Viral Coefficient**: Average number of new users per shared result

### Secondary Metrics

- **Return Visits**: Percentage of users who return within 7 days
- **State Coverage Requests**: Number of requests for additional states
- **Mobile vs Desktop**: Usage breakdown by device type
- **Completion Rate**: Percentage of users who start vs complete simulation

### Technical Metrics

- **Page Load Time**: Time to first contentful paint
- **Simulation Performance**: Average calculation time
- **Error Rate**: Percentage of sessions with JavaScript errors
- **Bounce Rate**: Percentage of users who leave without interacting

## Constraints and Assumptions

### Technical Constraints

- No backend infrastructure (all client-side)
- No user accounts or authentication
- No persistent storage (stateless)
- Static hosting only (no server-side rendering)
- Must work on modern browsers (last 2 versions)

### Data Constraints

- All fees and penalties must be sourceable from official government websites
- Probabilities must be realistic and defensible
- State data limited to MVP states initially
- Life event probabilities based on demographic research

### Design Constraints

- Politically neutral framing (data-driven, no partisan messaging)
- Mobile-first responsive design
- WCAG 2.1 AA accessibility compliance
- Must work without JavaScript (graceful degradation for form)

### Assumptions

- Users have basic understanding of government obligations
- Users are willing to provide accurate demographic information
- Users understand this is a simulation, not a guarantee
- Users have modern browsers with JavaScript enabled
- Life expectancy default of 78 is reasonable for most users
- Error probabilities are representative of real-world experiences
