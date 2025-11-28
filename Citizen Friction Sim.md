```markdown
# Master Prompt: Citizen Friction Simulator

## Project Identity

You are building a browser-based simulation tool called **Citizen Friction Simulator**. This tool demonstrates the quantifiable cost difference between the current legacy US government system and a hypothetical modernized automated government system through personalized lifetime simulation.

## Core Purpose

Show users — through their own data — how much time, money, and stress the current government system costs them over a lifetime versus what a modern automated system would cost. Include realistic human error scenarios that the legacy system punishes but a modern system would prevent.

---

## Technical Stack

### Core Framework
- **Framework:** Next.js 14 (App Router) with static export
- **Styling:** Tailwind CSS
- **Hosting:** Vercel (free tier)
- **No backend required** — all calculations client-side

### UI Components
- **shadcn/ui** — Copy-paste components built on Radix UI + Tailwind (forms, cards, buttons)
- **Headless UI** — Accessible unstyled primitives for custom components

### State & Forms
- **Zustand** — Lightweight state management for cross-component state
- **React Hook Form** — Performant form validation with minimal re-renders

### Animations & Visualization
- **Framer Motion** — Production-ready animations for timeline and transitions
- **Tremor** — Tailwind-native dashboard charts (alternative: Recharts)
- **Recharts** — React + D3 charts for comparison visualizations

### Utilities
- **seedrandom** — Seeded random number generator for reproducible simulations
- **html2canvas** — Client-side image generation for shareable results
- **next-seo** — SEO meta tags and social sharing optimization

---

## Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "framer-motion": "^10.16.0",
    "recharts": "^2.10.0",
    "@tremor/react": "^3.11.0",
    "zustand": "^4.4.0",
    "react-hook-form": "^7.48.0",
    "seedrandom": "^3.0.5",
    "html2canvas": "^1.4.1",
    "next-seo": "^6.4.0",
    "@radix-ui/react-slot": "^1.0.2",
    "@radix-ui/react-label": "^2.0.2",
    "@radix-ui/react-select": "^2.0.0",
    "@radix-ui/react-switch": "^1.0.3",
    "@radix-ui/react-radio-group": "^1.1.3",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/seedrandom": "^3.0.8",
    "typescript": "^5.0.0"
  }
}
```

---

## Application Structure

```
/citizen-friction-simulator
├── /app
│   ├── layout.tsx                  # Root layout with providers
│   ├── page.tsx                    # Landing/input page
│   ├── /simulation
│   │   └── page.tsx                # Main simulation view
│   └── /results
│       └── page.tsx                # Summary and share page
├── /components
│   ├── InputForm.tsx               # User profile form (React Hook Form)
│   ├── SimulationView.tsx          # Main simulation container
│   ├── TimelineColumn.tsx          # Legacy/modern timeline column
│   ├── ErrorEventPopup.tsx         # Error event notification
│   ├── RunningTotals.tsx           # Bottom totals bar
│   ├── SummaryCard.tsx             # Results summary display
│   ├── ShareableImage.tsx          # html2canvas image generator
│   └── ComparisonChart.tsx         # Tremor/Recharts comparison bars
├── /components/ui                  # shadcn/ui components
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── label.tsx
│   ├── select.tsx
│   ├── switch.tsx
│   ├── radio-group.tsx
│   └── slider.tsx
├── /lib
│   ├── calculator.ts               # Core calculation engine
│   ├── errorEngine.ts              # Chaos/error injection logic
│   ├── eligibility.ts              # Rule parser for eligibility checks
│   ├── obligations.ts              # Government obligation definitions
│   ├── stateData.ts                # State-specific fees and rules
│   ├── lifeEvents.ts               # Life event triggers
│   ├── types.ts                    # TypeScript interfaces
│   └── utils.ts                    # cn() helper and utilities
├── /store
│   └── simulationStore.ts          # Zustand store for simulation state
├── /data
│   ├── obligations.json
│   ├── errors.json
│   └── states/
│       ├── california.json
│       ├── texas.json
│       └── florida.json
├── /public
│   └── /assets
├── tailwind.config.ts
├── components.json                 # shadcn/ui configuration
└── package.json
```

---

## Data Models

### User Profile Input

```typescript
interface UserProfile {
  age: number;                                    // 18-80
  lifeExpectancy: number;                         // Default: 78
  state: "california" | "texas" | "florida";      // MVP states
  housing: "own" | "rent";
  vehicle: boolean;
  employment: "employed" | "self-employed" | "retired";
  maritalStatus: "single" | "married" | "divorced";
  children: number;                               // 0-10
  licensedProfession: string | null;              // Optional
  randomSeed?: number;                            // For reproducible simulations
}
```

### Government Obligation

```typescript
interface Obligation {
  id: string;
  name: string;
  description: string;
  frequency: "annual" | "biennial" | "once" | "trigger";
  triggerEvent?: string;                          // Life event that triggers this
  eligibleIf: EligibilityRule | CompoundRule | "always";
  legacy: {
    timeHours: number;
    baseFee: number;
    latePenalty: number;
    physicalVisitRequired: boolean;
    formsCount: number;
    separateLogin: boolean;
    deadlineTracking: boolean;
  };
  modern: {
    timeHours: number;
    baseFee: number;
    latePenalty: number;                          // Always 0
    physicalVisitRequired: boolean;
    formsCount: number;
    separateLogin: boolean;                       // Always false
    deadlineTracking: boolean;                    // Always false
  };
  errorEligible: boolean;
  errorType?: string;
}
```

### Error Event

```typescript
interface ErrorEvent {
  id: string;
  name: string;
  description: string;
  displayMessage: string;                         // User-facing description
  eligibleIf: EligibilityRule | CompoundRule | "always";
  baseProbability: number;                        // 0.05 - 0.25
  probabilityModifiers: ProbabilityModifier[];
  legacyConsequences: {
    immediateFee: number;
    ongoingPenaltyPerMonth: number;
    monthsOfPenalty: number;
    timeToResolveHours: number;
    physicalVisitsRequired: number;
    creditImpact: boolean;
    legalRisk: boolean;
    cascadeEventIds: string[];
  };
  modernConsequences: {
    immediateFee: number;                 // Always 0 - no punitive fees
    ongoingPenaltyPerMonth: number;       // Always 0
    monthsOfPenalty: number;              // Always 0
    timeToResolveHours: number;           // Always 0 - auto-prevented
    physicalVisitsRequired: number;       // Always 0
    creditImpact: boolean;                // Always false
    legalRisk: boolean;                   // Always false
    cascadeEventIds: string[];            // Always empty
  };
  modernPreventionMessage: string;                // "Auto-renewed before expiration"
}

interface ProbabilityModifier {
  condition: EligibilityRule | CompoundRule;      // Rule to check
  modifier: number;                               // Added to base probability
}
```

### State Data

```typescript
interface StateData {
  state: "california" | "texas" | "florida";
  vehicleRegistration: {
    frequency: "annual" | "biennial";
    baseFee: number;
    latePenalty: number;
    smogRequired?: boolean;
    smogFee?: number;
    inspectionRequired?: boolean;
    inspectionFee?: number;
  };
  driversLicense: {
    renewalYears: number;
    fee: number;
    realIdFee: number;
  };
  stateTax: {
    hasStateTax: boolean;
    complexity: "none" | "low" | "medium" | "high";
    averageTimeHours: number;
  };
  propertyTax: {
    paymentFrequency: "annual" | "biannual";
    averageRate: number;
  };
}
```

### Year Result

```typescript
interface YearResult {
  year: number;
  age: number;
  legacy: {
    hours: number;
    fees: number;
    penalties: number;
    forms: number;
    logins: number;
    physicalVisits: number;
    deadlinesTracked: number;
    obligations: ObligationResult[];
    errors: ErrorResult[];
  };
  modern: {
    hours: number;
    fees: number;
    penalties: number;
    forms: number;
    logins: number;
    physicalVisits: number;
    deadlinesTracked: number;
    obligations: ObligationResult[];
    errorsPrevented: ErrorResult[];
  };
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
```

### Lifetime Summary

```typescript
interface LifetimeSummary {
  yearsSimulated: number;
  yearResults: YearResult[];                      // All year data for playback
  legacy: {
    totalHours: number;
    totalFees: number;
    totalPenalties: number;
    totalForms: number;
    totalLogins: number;
    totalPhysicalVisits: number;
    totalErrors: number;
    totalErrorCost: number;
    totalErrorTime: number;
    worstYear: YearResult;
    worstError: ErrorResult | null;
  };
  modern: {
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
  };
  comparison: {
    hoursSaved: number;
    moneySaved: number;
    formsSaved: number;
    visitsSaved: number;
    errorsPreventedValue: number;
  };
}
```

---

## Obligation Data (MVP Set)

Include these obligations for all MVP states:

### Universal Obligations

| ID | Name | Frequency | Time (Legacy) | Time (Modern) | Error Eligible |
|----|------|-----------|---------------|---------------|----------------|
| fed_tax | Federal Income Tax | Annual | 8 hours | 0.25 hours | Yes |
| state_tax | State Income Tax | Annual | 3 hours | 0 hours | Yes |
| vehicle_reg | Vehicle Registration | Annual/Biennial | 1.5 hours | 0 hours | Yes |
| drivers_license | Driver's License Renewal | Every 4-8 years | 2 hours | 0.25 hours | Yes |
| voter_reg | Voter Registration | Trigger (move) | 0.5 hours | 0 hours | Yes |
| address_update | Address Update (all systems) | Trigger (move) | 4 hours | 0.25 hours | Yes |
| property_tax | Property Tax | Annual | 2 hours | 0 hours | Yes |
| vehicle_insurance_verify | Insurance Verification | Annual | 0.5 hours | 0 hours | No |
| jury_duty | Jury Duty Response | Random | 1 hour | 0.1 hours | Yes |
| passport | Passport Renewal | Every 10 years | 3 hours | 0.5 hours | Yes |

### Conditional Obligations

| ID | Name | Condition | Frequency | Time (Legacy) | Time (Modern) | Error Eligible |
|----|------|-----------|-----------|---------------|---------------|----------------|
| child_support | Child Support Management | divorced + children | Monthly | 1 hour/month | 0 hours | Yes |
| self_emp_tax | Self-Employment Tax | self-employed | Quarterly | 4 hours | 0.25 hours | Yes |
| prof_license | Professional License Renewal | licensedProfession | Annual/Biennial | 3 hours | 0 hours | Yes |
| marriage_license | Marriage License | Trigger (marriage) | Once | 2 hours | 0.25 hours | No |
| divorce_filing | Divorce Filing | Trigger (divorce) | Once | 10 hours | 2 hours | No |
| birth_cert | Birth Certificate (child) | Trigger (child born) | Once | 3 hours | 0 hours | No |
| dependent_update | Tax Dependent Update | Trigger (child) | Once | 1 hour | 0 hours | No |

---

## Error Events (MVP Set)

### Error Probability Rules

- Base probability: 5-20% per eligible event per year
- Maximum probability after modifiers: 25%
- Use seeded random number generator for reproducibility

### Eligibility Rule Format

Since JSON cannot contain functions, eligibility rules use a structured format that gets parsed at runtime:

```typescript
// Rule format: { field: string, operator: string, value: any }
// Supported operators: "equals", "notEquals", "greaterThan", "lessThan", "exists", "notExists"

interface EligibilityRule {
  field: keyof UserProfile;
  operator: "equals" | "notEquals" | "greaterThan" | "lessThan" | "exists" | "notExists";
  value?: any;
}

// Parser function
function checkEligibility(rule: EligibilityRule | "always", profile: UserProfile): boolean {
  if (rule === "always") return true;

  const fieldValue = profile[rule.field];

  switch (rule.operator) {
    case "equals":
      return fieldValue === rule.value;
    case "notEquals":
      return fieldValue !== rule.value;
    case "greaterThan":
      return typeof fieldValue === "number" && fieldValue > rule.value;
    case "lessThan":
      return typeof fieldValue === "number" && fieldValue < rule.value;
    case "exists":
      return fieldValue !== null && fieldValue !== undefined;
    case "notExists":
      return fieldValue === null || fieldValue === undefined;
    default:
      return false;
  }
}

// For compound rules (AND/OR)
interface CompoundRule {
  operator: "and" | "or";
  rules: (EligibilityRule | CompoundRule)[];
}

function checkCompoundEligibility(
  rule: EligibilityRule | CompoundRule | "always",
  profile: UserProfile
): boolean {
  if (rule === "always") return true;

  if ("operator" in rule && (rule.operator === "and" || rule.operator === "or")) {
    const results = rule.rules.map(r => checkCompoundEligibility(r, profile));
    return rule.operator === "and"
      ? results.every(Boolean)
      : results.some(Boolean);
  }

  return checkEligibility(rule as EligibilityRule, profile);
}
```

### Error Definitions

```json
{
  "errors": [
    {
      "id": "missed_vehicle_reg",
      "name": "Missed Vehicle Registration",
      "displayMessage": "You forgot to renew your vehicle registration. Got pulled over.",
      "eligibleIf": { "field": "vehicle", "operator": "equals", "value": true },
      "baseProbability": 0.12,
      "probabilityModifiers": [
        { "condition": { "field": "children", "operator": "greaterThan", "value": 0 }, "modifier": 0.05 },
        { "condition": { "field": "employment", "operator": "equals", "value": "self-employed" }, "modifier": 0.03 }
      ],
      "legacyConsequences": {
        "immediateFee": 150,
        "ongoingPenaltyPerMonth": 25,
        "monthsOfPenalty": 2,
        "timeToResolveHours": 4,
        "physicalVisitsRequired": 1,
        "creditImpact": false,
        "legalRisk": true,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Auto-renewed 30 days before expiration"
    },
    {
      "id": "late_tax_filing",
      "name": "Late Tax Filing",
      "displayMessage": "You filed your taxes 3 weeks late.",
      "eligibleIf": "always",
      "baseProbability": 0.08,
      "probabilityModifiers": [
        { "condition": { "field": "employment", "operator": "equals", "value": "self-employed" }, "modifier": 0.07 },
        { "condition": { "field": "children", "operator": "greaterThan", "value": 2 }, "modifier": 0.05 }
      ],
      "legacyConsequences": {
        "immediateFee": 0,
        "ongoingPenaltyPerMonth": 50,
        "monthsOfPenalty": 1,
        "timeToResolveHours": 2,
        "physicalVisitsRequired": 0,
        "creditImpact": false,
        "legalRisk": false,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Auto-filed with pre-populated data"
    },
    {
      "id": "missed_child_support",
      "name": "Missed Child Support Payment",
      "displayMessage": "Your child support payment bounced due to insufficient funds notification delay.",
      "eligibleIf": {
        "operator": "and",
        "rules": [
          { "field": "maritalStatus", "operator": "equals", "value": "divorced" },
          { "field": "children", "operator": "greaterThan", "value": 0 }
        ]
      },
      "baseProbability": 0.10,
      "probabilityModifiers": [
        { "condition": { "field": "employment", "operator": "equals", "value": "self-employed" }, "modifier": 0.05 }
      ],
      "legacyConsequences": {
        "immediateFee": 100,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 6,
        "physicalVisitsRequired": 1,
        "creditImpact": true,
        "legalRisk": true,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Auto-deducted with 48-hour low balance warning"
    },
    {
      "id": "forgot_address_update",
      "name": "Forgot to Update Address",
      "displayMessage": "You moved but forgot to update your address. Missed important government mail.",
      "eligibleIf": "always",
      "baseProbability": 0.15,
      "probabilityModifiers": [],
      "legacyConsequences": {
        "immediateFee": 0,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 8,
        "physicalVisitsRequired": 2,
        "creditImpact": false,
        "legalRisk": false,
        "cascadeEventIds": ["missed_vehicle_reg", "missed_jury_duty"]
      },
      "modernPreventionMessage": "Single address update propagated to all systems"
    },
    {
      "id": "missed_jury_duty",
      "name": "Missed Jury Duty Summons",
      "displayMessage": "You never received your jury duty summons (wrong address). Bench warrant issued.",
      "eligibleIf": "always",
      "baseProbability": 0.05,
      "probabilityModifiers": [],
      "legacyConsequences": {
        "immediateFee": 250,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 8,
        "physicalVisitsRequired": 2,
        "creditImpact": false,
        "legalRisk": true,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Digital notification with read receipt confirmation"
    },
    {
      "id": "expired_drivers_license",
      "name": "Drove with Expired License",
      "displayMessage": "Your driver's license expired last month. You didn't realize until a traffic stop.",
      "eligibleIf": { "field": "vehicle", "operator": "equals", "value": true },
      "baseProbability": 0.08,
      "probabilityModifiers": [
        { "condition": { "field": "age", "operator": "greaterThan", "value": 60 }, "modifier": 0.05 }
      ],
      "legacyConsequences": {
        "immediateFee": 200,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 4,
        "physicalVisitsRequired": 1,
        "creditImpact": false,
        "legalRisk": true,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Auto-renewed with new card mailed before expiration"
    },
    {
      "id": "missed_property_tax",
      "name": "Late Property Tax Payment",
      "displayMessage": "You missed the property tax deadline while on vacation.",
      "eligibleIf": { "field": "housing", "operator": "equals", "value": "own" },
      "baseProbability": 0.07,
      "probabilityModifiers": [],
      "legacyConsequences": {
        "immediateFee": 0,
        "ongoingPenaltyPerMonth": 100,
        "monthsOfPenalty": 2,
        "timeToResolveHours": 2,
        "physicalVisitsRequired": 0,
        "creditImpact": false,
        "legalRisk": false,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Auto-paid from escrow or 30/60/90 day reminders"
    },
    {
      "id": "lapsed_prof_license",
      "name": "Professional License Lapsed",
      "displayMessage": "Your professional license lapsed. You can't legally work until reinstated.",
      "eligibleIf": { "field": "licensedProfession", "operator": "exists" },
      "baseProbability": 0.10,
      "probabilityModifiers": [],
      "legacyConsequences": {
        "immediateFee": 300,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 10,
        "physicalVisitsRequired": 1,
        "creditImpact": false,
        "legalRisk": true,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Auto-renewed with digital CE tracking"
    },
    {
      "id": "voter_reg_purged",
      "name": "Voter Registration Purged",
      "displayMessage": "You showed up to vote but your registration was purged. Had to cast provisional ballot.",
      "eligibleIf": "always",
      "baseProbability": 0.06,
      "probabilityModifiers": [],
      "legacyConsequences": {
        "immediateFee": 0,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 3,
        "physicalVisitsRequired": 1,
        "creditImpact": false,
        "legalRisk": false,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Automatic registration maintained with address updates"
    },
    {
      "id": "expired_passport",
      "name": "Passport Expired Before Trip",
      "displayMessage": "Your passport expired. Discovered 2 weeks before international trip.",
      "eligibleIf": "always",
      "baseProbability": 0.05,
      "probabilityModifiers": [],
      "legacyConsequences": {
        "immediateFee": 200,
        "ongoingPenaltyPerMonth": 0,
        "monthsOfPenalty": 0,
        "timeToResolveHours": 6,
        "physicalVisitsRequired": 1,
        "creditImpact": false,
        "legalRisk": false,
        "cascadeEventIds": []
      },
      "modernPreventionMessage": "Renewal reminder 6 months before expiration, auto-renewal option"
    }
  ]
}
```

---

## State-Specific Data (MVP)

### California

```json
{
  "state": "california",
  "vehicleRegistration": {
    "frequency": "annual",
    "baseFee": 60,
    "latePenalty": 30,
    "smogRequired": true,
    "smogFee": 50
  },
  "driversLicense": {
    "renewalYears": 5,
    "fee": 41,
    "realIdFee": 41
  },
  "stateTax": {
    "hasStateTax": true,
    "complexity": "high",
    "averageTimeHours": 4
  },
  "propertyTax": {
    "paymentFrequency": "biannual",
    "averageRate": 0.0073
  }
}
```

### Texas

```json
{
  "state": "texas",
  "vehicleRegistration": {
    "frequency": "annual",
    "baseFee": 51,
    "latePenalty": 25,
    "inspectionRequired": true,
    "inspectionFee": 25
  },
  "driversLicense": {
    "renewalYears": 6,
    "fee": 33,
    "realIdFee": 33
  },
  "stateTax": {
    "hasStateTax": false,
    "complexity": "none",
    "averageTimeHours": 0
  },
  "propertyTax": {
    "paymentFrequency": "annual",
    "averageRate": 0.0169
  }
}
```

### Florida

```json
{
  "state": "florida",
  "vehicleRegistration": {
    "frequency": "annual",
    "baseFee": 46,
    "latePenalty": 20,
    "inspectionRequired": false
  },
  "driversLicense": {
    "renewalYears": 8,
    "fee": 48,
    "realIdFee": 48
  },
  "stateTax": {
    "hasStateTax": false,
    "complexity": "none",
    "averageTimeHours": 0
  },
  "propertyTax": {
    "paymentFrequency": "annual",
    "averageRate": 0.0083
  }
}
```

---

## Calculation Engine Logic

### Main Simulation Function

```typescript
import seedrandom from 'seedrandom';
import { STATE_DATA } from './stateData';

function runSimulation(profile: UserProfile): LifetimeSummary {
  const rng = seedrandom(profile.randomSeed?.toString() || Date.now().toString());
  const years: YearResult[] = [];
  const stateData = STATE_DATA[profile.state];

  // Clone profile to avoid mutating original during life events
  const simulationProfile = { ...profile };
  const lifeEvents = generateLifeEvents(simulationProfile, rng);

  for (let age = profile.age; age <= profile.lifeExpectancy; age++) {
    const year = new Date().getFullYear() + (age - profile.age);
    const yearEvents = lifeEvents.filter(e => e.age === age);
    const applicableObligations = getObligationsForYear(simulationProfile, age, yearEvents, stateData);
    const errors = evaluateErrors(simulationProfile, age, applicableObligations, rng);

    years.push(calculateYearResult(simulationProfile, age, year, applicableObligations, errors, stateData));
  }

  return aggregateLifetimeSummary(years);
}
```

### Error Evaluation Function

```typescript
function evaluateErrors(
  profile: UserProfile,
  age: number,
  obligations: Obligation[],
  rng: () => number
): ErrorResult[] {
  const errors: ErrorResult[] = [];
  const maxProbability = 0.25;

  for (const error of ERROR_DEFINITIONS) {
    // Check eligibility using rule parser
    if (!checkCompoundEligibility(error.eligibleIf, profile)) continue;

    let probability = error.baseProbability;

    // Apply probability modifiers
    for (const modifier of error.probabilityModifiers) {
      if (checkCompoundEligibility(modifier.condition, profile)) {
        probability += modifier.modifier;
      }
    }

    probability = Math.min(probability, maxProbability);

    if (rng() < probability) {
      const result = calculateErrorResult(error, profile);
      errors.push(result);

      // Process cascade events
      for (const cascadeId of error.legacyConsequences.cascadeEventIds) {
        if (rng() < 0.5) { // 50% chance cascade triggers
          const cascadeError = ERROR_DEFINITIONS.find(e => e.id === cascadeId);
          if (cascadeError && checkCompoundEligibility(cascadeError.eligibleIf, profile)) {
            errors.push(calculateErrorResult(cascadeError, profile));
          }
        }
      }
    }
  }

  return errors;
}
```

### Life Events Generation Function

```typescript
interface LifeEvent {
  type: "move" | "marriage" | "divorce" | "child_born" | "job_change" | "retirement";
  age: number;
  year: number;
}

function generateLifeEvents(profile: UserProfile, rng: () => number): LifeEvent[] {
  const events: LifeEvent[] = [];
  const startYear = new Date().getFullYear();

  for (let age = profile.age; age <= profile.lifeExpectancy; age++) {
    const year = startYear + (age - profile.age);

    // Move probability: ~10% per year for renters, ~5% for owners
    const moveProbability = profile.housing === "rent" ? 0.10 : 0.05;
    if (rng() < moveProbability) {
      events.push({ type: "move", age, year });
    }

    // Marriage probability: peaks 25-35, only if single
    if (profile.maritalStatus === "single" && age >= 22 && age <= 45) {
      const marriageProbability = age <= 35 ? 0.08 : 0.03;
      if (rng() < marriageProbability) {
        events.push({ type: "marriage", age, year });
        profile.maritalStatus = "married"; // Update profile state
      }
    }

    // Divorce probability: ~2% per year if married
    if (profile.maritalStatus === "married" && rng() < 0.02) {
      events.push({ type: "divorce", age, year });
      profile.maritalStatus = "divorced";
    }

    // Child probability: if married, age 25-42, and fewer than 3 children
    if (profile.maritalStatus === "married" && age >= 25 && age <= 42 && profile.children < 3) {
      const childProbability = 0.12;
      if (rng() < childProbability) {
        events.push({ type: "child_born", age, year });
        profile.children++;
      }
    }

    // Job change probability: ~15% per year if employed
    if (profile.employment === "employed" && rng() < 0.15) {
      events.push({ type: "job_change", age, year });
    }

    // Retirement: high probability at 65+
    if (profile.employment !== "retired" && age >= 65) {
      const retirementProbability = age === 65 ? 0.40 : 0.25;
      if (rng() < retirementProbability) {
        events.push({ type: "retirement", age, year });
        profile.employment = "retired";
      }
    }
  }

  return events;
}
```

### Obligations Filter Function

```typescript
function getObligationsForYear(
  profile: UserProfile,
  age: number,
  yearEvents: LifeEvent[],
  stateData: StateData
): Obligation[] {
  const applicableObligations: Obligation[] = [];
  const yearsSinceStart = age - profile.age;

  for (const obligation of OBLIGATION_DEFINITIONS) {
    // Check eligibility using rule parser
    if (!checkCompoundEligibility(obligation.eligibleIf, profile)) continue;

    // Check frequency
    let isApplicableThisYear = false;

    switch (obligation.frequency) {
      case "annual":
        isApplicableThisYear = true;
        break;
      case "biennial":
        isApplicableThisYear = yearsSinceStart % 2 === 0;
        break;
      case "once":
        // Only in first year unless triggered
        isApplicableThisYear = yearsSinceStart === 0;
        break;
      case "trigger":
        // Check if any year event matches the trigger
        if (obligation.triggerEvent) {
          isApplicableThisYear = yearEvents.some(
            event => event.type === obligation.triggerEvent
          );
        }
        break;
    }

    // Special handling for periodic renewals (driver's license, passport)
    if (obligation.id === "drivers_license") {
      const renewalYears = stateData.driversLicense.renewalYears;
      isApplicableThisYear = yearsSinceStart % renewalYears === 0;
    }
    if (obligation.id === "passport") {
      isApplicableThisYear = yearsSinceStart % 10 === 0;
    }

    if (isApplicableThisYear) {
      applicableObligations.push(obligation);
    }
  }

  return applicableObligations;
}
```

### Year Result Calculation Function

```typescript
function calculateYearResult(
  profile: UserProfile,
  age: number,
  year: number,
  obligations: Obligation[],
  errors: ErrorResult[],
  stateData: StateData
): YearResult {
  const legacyObligations: ObligationResult[] = [];
  const modernObligations: ObligationResult[] = [];

  let legacyHours = 0, legacyFees = 0, legacyPenalties = 0;
  let legacyForms = 0, legacyLogins = 0, legacyVisits = 0, legacyDeadlines = 0;

  let modernHours = 0, modernFees = 0;
  let modernForms = 0, modernLogins = 0, modernVisits = 0;

  for (const obligation of obligations) {
    // Legacy calculations
    legacyHours += obligation.legacy.timeHours;
    legacyFees += obligation.legacy.baseFee;
    legacyForms += obligation.legacy.formsCount;
    if (obligation.legacy.separateLogin) legacyLogins++;
    if (obligation.legacy.physicalVisitRequired) legacyVisits++;
    if (obligation.legacy.deadlineTracking) legacyDeadlines++;

    legacyObligations.push({
      obligationId: obligation.id,
      name: obligation.name,
      timeSpent: obligation.legacy.timeHours,
      feePaid: obligation.legacy.baseFee
    });

    // Modern calculations
    modernHours += obligation.modern.timeHours;
    modernFees += obligation.modern.baseFee;
    modernForms += obligation.modern.formsCount;
    if (obligation.modern.separateLogin) modernLogins++;
    if (obligation.modern.physicalVisitRequired) modernVisits++;

    modernObligations.push({
      obligationId: obligation.id,
      name: obligation.name,
      timeSpent: obligation.modern.timeHours,
      feePaid: obligation.modern.baseFee
    });
  }

  // Add error costs to legacy
  for (const error of errors) {
    legacyHours += error.totalTime;
    legacyPenalties += error.totalCost;
  }

  return {
    year,
    age,
    legacy: {
      hours: legacyHours,
      fees: legacyFees,
      penalties: legacyPenalties,
      forms: legacyForms,
      logins: legacyLogins,
      physicalVisits: legacyVisits,
      deadlinesTracked: legacyDeadlines,
      obligations: legacyObligations,
      errors
    },
    modern: {
      hours: modernHours,
      fees: modernFees,
      penalties: 0,
      forms: modernForms,
      logins: modernLogins,
      physicalVisits: modernVisits,
      deadlinesTracked: 0,
      obligations: modernObligations,
      errorsPrevented: errors // Same errors, but prevented
    }
  };
}
```

### Error Result Calculation Function

```typescript
function calculateErrorResult(error: ErrorEvent, profile: UserProfile): ErrorResult {
  const consequences = error.legacyConsequences;

  const totalCost =
    consequences.immediateFee +
    (consequences.ongoingPenaltyPerMonth * consequences.monthsOfPenalty);

  const totalTime =
    consequences.timeToResolveHours +
    (consequences.physicalVisitsRequired * 1.5); // 1.5 hours per visit average

  return {
    errorId: error.id,
    name: error.name,
    displayMessage: error.displayMessage,
    totalCost,
    totalTime,
    cascadeTriggered: [] // Populated by caller if cascades occur
  };
}
```

### Lifetime Summary Aggregation Function

```typescript
function aggregateLifetimeSummary(years: YearResult[]): LifetimeSummary {
  const legacy = {
    totalHours: 0,
    totalFees: 0,
    totalPenalties: 0,
    totalForms: 0,
    totalLogins: 0,
    totalPhysicalVisits: 0,
    totalErrors: 0,
    totalErrorCost: 0,
    totalErrorTime: 0,
    worstYear: years[0],
    worstError: null as ErrorResult | null
  };

  const modern = {
    totalHours: 0,
    totalFees: 0,
    totalPenalties: 0,
    totalForms: 0,
    totalLogins: 0,
    totalPhysicalVisits: 0,
    totalErrors: 0,
    totalErrorCost: 0,
    totalErrorTime: 0,
    errorsPrevented: 0
  };

  let maxYearCost = 0;
  let maxErrorCost = 0;

  for (const year of years) {
    // Legacy totals
    legacy.totalHours += year.legacy.hours;
    legacy.totalFees += year.legacy.fees;
    legacy.totalPenalties += year.legacy.penalties;
    legacy.totalForms += year.legacy.forms;
    legacy.totalLogins += year.legacy.logins;
    legacy.totalPhysicalVisits += year.legacy.physicalVisits;
    legacy.totalErrors += year.legacy.errors.length;

    for (const error of year.legacy.errors) {
      legacy.totalErrorCost += error.totalCost;
      legacy.totalErrorTime += error.totalTime;

      if (error.totalCost > maxErrorCost) {
        maxErrorCost = error.totalCost;
        legacy.worstError = error;
      }
    }

    // Track worst year
    const yearTotalCost = year.legacy.fees + year.legacy.penalties;
    if (yearTotalCost > maxYearCost) {
      maxYearCost = yearTotalCost;
      legacy.worstYear = year;
    }

    // Modern totals
    modern.totalHours += year.modern.hours;
    modern.totalFees += year.modern.fees;
    modern.totalForms += year.modern.forms;
    modern.totalLogins += year.modern.logins;
    modern.totalPhysicalVisits += year.modern.physicalVisits;
    modern.errorsPrevented += year.modern.errorsPrevented.length;
  }

  return {
    yearsSimulated: years.length,
    yearResults: years,                           // Include all years for playback
    legacy,
    modern,
    comparison: {
      hoursSaved: legacy.totalHours - modern.totalHours,
      moneySaved: (legacy.totalFees + legacy.totalPenalties) - modern.totalFees,
      formsSaved: legacy.totalForms - modern.totalForms,
      visitsSaved: legacy.totalPhysicalVisits - modern.totalPhysicalVisits,
      errorsPreventedValue: legacy.totalErrorCost + (legacy.totalErrorTime * 25) // $25/hour value
    }
  };
}
```

### Profile Hash Function (for Seeded Random)

```typescript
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

  // Simple string hash (djb2 algorithm)
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }

  return Math.abs(hash);
}
```

---

## State Management (Zustand Store)

### Simulation Store

```typescript
// store/simulationStore.ts
import { create } from 'zustand';
import { UserProfile, YearResult, LifetimeSummary } from '@/lib/types';

interface SimulationState {
  // User profile
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;

  // Simulation results
  yearResults: YearResult[];
  setYearResults: (results: YearResult[]) => void;

  lifetimeSummary: LifetimeSummary | null;
  setLifetimeSummary: (summary: LifetimeSummary) => void;

  // Playback state
  currentYearIndex: number;
  setCurrentYearIndex: (index: number) => void;

  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;

  playbackSpeed: 0.5 | 1 | 2;
  setPlaybackSpeed: (speed: 0.5 | 1 | 2) => void;

  // Simulation status
  isSimulating: boolean;
  setIsSimulating: (simulating: boolean) => void;

  // Actions
  runSimulation: () => void;
  resetSimulation: () => void;
  nextYear: () => void;
  previousYear: () => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  // Initial state
  profile: null,
  yearResults: [],
  lifetimeSummary: null,
  currentYearIndex: 0,
  isPlaying: false,
  playbackSpeed: 1,
  isSimulating: false,

  // Setters
  setProfile: (profile) => set({ profile }),
  setYearResults: (yearResults) => set({ yearResults }),
  setLifetimeSummary: (lifetimeSummary) => set({ lifetimeSummary }),
  setCurrentYearIndex: (currentYearIndex) => set({ currentYearIndex }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  setIsSimulating: (isSimulating) => set({ isSimulating }),

  // Actions
  runSimulation: () => {
    const { profile } = get();
    if (!profile) return;

    set({ isSimulating: true });

    // Import and run simulation engine
    import('@/lib/calculator').then(({ runSimulation }) => {
      const summary = runSimulation(profile);
      set({
        lifetimeSummary: summary,
        yearResults: summary.yearResults,
        currentYearIndex: 0,
        isSimulating: false,
        isPlaying: true
      });
    });
  },

  resetSimulation: () => set({
    profile: null,
    yearResults: [],
    lifetimeSummary: null,
    currentYearIndex: 0,
    isPlaying: false,
    isSimulating: false
  }),

  nextYear: () => {
    const { currentYearIndex, yearResults } = get();
    if (currentYearIndex < yearResults.length - 1) {
      set({ currentYearIndex: currentYearIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  previousYear: () => {
    const { currentYearIndex } = get();
    if (currentYearIndex > 0) {
      set({ currentYearIndex: currentYearIndex - 1 });
    }
  }
}));
```

### Usage in Components

```typescript
// In any component
import { useSimulationStore } from '@/store/simulationStore';

function SimulationView() {
  const {
    yearResults,
    currentYearIndex,
    isPlaying,
    playbackSpeed,
    setIsPlaying,
    nextYear
  } = useSimulationStore();

  // Auto-advance years when playing
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      nextYear();
    }, 1000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, nextYear]);

  const currentYear = yearResults[currentYearIndex];
  // ... render
}
```

---

## UI Components Specification

### 1. Input Form (page.tsx)

**Layout:**
- Clean, centered card
- Progressive disclosure — start with required fields, expand for optional
- Real-time validation
- Single CTA button: "Run My Simulation"

**Fields:**
1. Age (number input, 18-80)
2. State (dropdown: California, Texas, Florida)
3. Housing (radio: Own / Rent)
4. Vehicle (toggle: Yes / No)
5. Employment (radio: Employed / Self-Employed / Retired)
6. Marital Status (radio: Single / Married / Divorced)
7. Children (number input, 0-10)
8. Licensed Profession (optional text input with suggestions)

**Interaction:**
- Form validates on blur
- Submit triggers navigation to /simulation with profile in URL params or state

---

### 2. Simulation View (simulation/page.tsx)

**Layout:**
- Full-width split screen
- Left column: Legacy System (warm/red tones)
- Right column: Modern System (cool/green tones)
- Center divider with current year/age
- Bottom bar: Running totals

**Timeline Animation:**
- Auto-plays through years (1 year per 0.5-1 second)
- Pause/play control
- Scrubber to jump to specific year
- Speed control (0.5x, 1x, 2x)

**Year Display (each column):**
- Year header
- List of obligations processed this year
- Error events (legacy: red alert, modern: green "prevented")
- Running subtotals

**Error Event Treatment:**
- Legacy: Red pulse, popup with consequence details, sound optional
- Modern: Green pulse, popup showing "Auto-prevented: [reason]"
- Error popups auto-dismiss after 2 seconds or on click

**Running Totals Bar:**
```
Legacy                                          Modern
Hours: 127        Fees: $3,240                 Hours: 8         Fees: $2,100
Penalties: $890   Errors: 4                    Penalties: $0    Errors Prevented: 4
```

---

### 3. Summary View (results/page.tsx)

**Layout:**
- Summary card with key stats
- Comparison visualization (bar charts or simple visual)
- Shareable image generator
- "Run Again" and "Share" CTAs

**Key Stats Display:**
```
YOUR LIFETIME GOVERNMENT BURDEN

                    Legacy          Modern          You Save
Total Hours         847 hrs         52 hrs          795 hrs
Total Fees          $12,400         $9,200          $3,200
Penalties Paid      $2,100          $0              $2,100
Forms Filed         312             24              288
Office Visits       47              3               44
Errors/Mistakes     6               0 (prevented)   6

"You made 6 normal human mistakes. The legacy system punished you $2,100.
A modern system would have caught all of them."
```

**Shareable Image:**
- Auto-generated card (1200x630 for social)
- Key stats + comparison
- URL to try simulator
- "Generate Image" button → downloads PNG

---

## Visual Design System

### Colors

```css
:root {
  /* Legacy System */
  --legacy-bg: #FEF2F2;
  --legacy-primary: #DC2626;
  --legacy-secondary: #F87171;
  --legacy-text: #7F1D1D;
  --legacy-accent: #FCA5A5;
  
  /* Modern System */
  --modern-bg: #F0FDF4;
  --modern-primary: #16A34A;
  --modern-secondary: #4ADE80;
  --modern-text: #14532D;
  --modern-accent: #86EFAC;
  
  /* Neutral */
  --neutral-bg: #F9FAFB;
  --neutral-text: #111827;
  --neutral-muted: #6B7280;
  --neutral-border: #E5E7EB;
}
```

### Typography

```css
/* Headings */
font-family: 'Inter', system-ui, sans-serif;
font-weight: 700;

/* Body */
font-family: 'Inter', system-ui, sans-serif;
font-weight: 400;

/* Numbers/Stats */
font-family: 'JetBrains Mono', monospace;
font-weight: 500;
```

### Component Patterns

- Cards: rounded-xl, shadow-sm, border
- Buttons: rounded-lg, font-medium, transition-colors
- Inputs: rounded-md, border, focus:ring-2
- Animations: ease-out, 200-300ms duration

---

## Seeded Random for Shareability

Use a seeded random number generator so users can share their exact simulation:

```typescript
import seedrandom from 'seedrandom';

function createSimulation(profile: UserProfile) {
  // Generate seed from profile if not provided
  const seed = profile.randomSeed || hashProfile(profile);
  const rng = seedrandom(seed.toString());
  
  // Store seed in URL for sharing
  // /results?seed=12345&age=35&state=california...
  
  return { rng, seed };
}
```

Users sharing their result link will see the exact same simulation.

---

## Shareable Output Specification

### URL Structure

```
https://citizenfriction.com/results?
  age=35&
  state=california&
  housing=own&
  vehicle=true&
  employment=employed&
  marital=married&
  children=2&
  seed=8472947
```

### Generated Image Content

```
┌────────────────────────────────────────────────────────────┐
│                                                            │
│  CITIZEN FRICTION SIMULATOR                                │
│                                                            │
│  Your lifetime government burden:                          │
│                                                            │
│  ┌─────────────────────┐    ┌─────────────────────┐       │
│  │    LEGACY SYSTEM    │    │   MODERN SYSTEM     │       │
│  │                     │    │                     │       │
│  │   847 hours         │    │   52 hours          │       │
│  │   $14,500 total     │    │   $9,200 total      │       │
│  │   6 mistakes        │    │   0 mistakes        │       │
│  └─────────────────────┘    └─────────────────────┘       │
│                                                            │
│  You would save 795 hours and $5,300 with a modern system. │
│                                                            │
│  citizenfriction.com                                       │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## Build Phases

### Phase 1: Core Engine (Days 1-3)
- [ ] TypeScript types and interfaces
- [ ] Obligation data JSON files
- [ ] Error event data JSON files
- [ ] State-specific data JSON files
- [ ] Calculation engine (calculator.ts)
- [ ] Error injection engine (errorEngine.ts)
- [ ] Unit tests for calculation accuracy

### Phase 2: Input UI (Days 4-5)
- [ ] Input form component
- [ ] Form validation
- [ ] State management for profile
- [ ] Navigation to simulation

### Phase 3: Simulation UI (Days 6-9)
- [ ] Split-screen layout
- [ ] Timeline animation system
- [ ] Year-by-year rendering
- [ ] Error event popups
- [ ] Running totals component
- [ ] Playback controls

### Phase 4: Results UI (Days 10-11)
- [ ] Summary card component
- [ ] Comparison visualization
- [ ] Shareable image generation (html2canvas or similar)
- [ ] Social sharing integration
- [ ] URL parameter encoding/decoding

### Phase 5: Polish (Days 12-14)
- [ ] Responsive design (mobile)
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] Error handling
- [ ] Analytics integration (optional)
- [ ] SEO metadata

---

## Success Metrics

- **Primary:** Time on site, simulation completions, shares
- **Secondary:** Return visits, state coverage requests
- **Viral coefficient:** Shares per completion

---

## Future Expansion (Post-MVP)

- All 50 states
- Federal obligations detail
- Life event injection (user can add: "I'm getting married in 2026")
- Historical mode (run simulation from a past year)
- Comparison mode (compare two profiles)
- Aggregate statistics ("Average American loses X hours")
- Embed widget for news sites
- API for researchers

---

## Constraints

- No backend — all client-side
- No user accounts — stateless
- Data must be sourceable (cite fees, penalties)
- Politically neutral framing — data speaks, no partisan messaging
- Mobile-first responsive
- Accessible (WCAG 2.1 AA)

---

## Final Deliverable

A production-ready web application that:

1. Accepts minimal user input
2. Simulates a lifetime of government interactions
3. Injects realistic human error scenarios
4. Shows side-by-side comparison of legacy vs. modern systems
5. Quantifies the personal cost of bureaucratic friction
6. Generates shareable results for viral distribution
7. Makes the invisible cost of government inefficiency visceral and personal

**The goal is not to argue politics. The goal is to make people feel what they're losing — in their own numbers, from their own life.**
```

---

Ready to paste into a new Claude session. Want me to adjust scope, add sections, or modify any specifications?