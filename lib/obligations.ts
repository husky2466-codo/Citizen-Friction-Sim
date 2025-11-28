import type {
  Obligation,
  StateData,
  UserProfile,
  MutableProfile,
  LifeEvent,
} from "./types";
import { checkCompoundEligibility } from "./eligibility";
import obligationsData from "@/data/obligations.json";

/**
 * Get all obligation definitions
 */
export function getObligations(): Obligation[] {
  return obligationsData.obligations as Obligation[];
}

/**
 * Get obligations applicable for a specific year
 */
export function getObligationsForYear(
  profile: UserProfile | MutableProfile,
  age: number,
  yearEvents: LifeEvent[],
  stateData: StateData,
  startAge: number
): Obligation[] {
  const obligations = getObligations();
  const applicableObligations: Obligation[] = [];
  const yearsSinceStart = age - startAge;

  for (const obligation of obligations) {
    // Check eligibility using rule parser
    if (!checkCompoundEligibility(obligation.eligibleIf, profile)) {
      continue;
    }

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
            (event) => event.type === obligation.triggerEvent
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

    // Skip state tax for states without income tax
    if (obligation.id === "state_tax" && !stateData.stateTax.hasStateTax) {
      continue;
    }

    // Skip jury duty most years (random-ish based on profile)
    if (obligation.id === "jury_duty") {
      // Approximate 1 in 4 years
      isApplicableThisYear = yearsSinceStart % 4 === 0;
    }

    if (isApplicableThisYear) {
      // Apply state-specific overrides
      const adjustedObligation = applyStateOverrides(
        obligation,
        stateData
      );
      applicableObligations.push(adjustedObligation);
    }
  }

  return applicableObligations;
}

/**
 * Apply state-specific fee and time overrides to an obligation
 */
function applyStateOverrides(
  obligation: Obligation,
  stateData: StateData
): Obligation {
  const adjusted = { ...obligation };

  switch (obligation.id) {
    case "vehicle_reg":
      adjusted.legacy = {
        ...obligation.legacy,
        baseFee: stateData.vehicleRegistration.baseFee,
        latePenalty: stateData.vehicleRegistration.latePenalty,
      };
      adjusted.modern = {
        ...obligation.modern,
        baseFee: stateData.vehicleRegistration.baseFee,
      };
      // Add smog fee if required
      if (stateData.vehicleRegistration.smogRequired && stateData.vehicleRegistration.smogFee) {
        adjusted.legacy.baseFee += stateData.vehicleRegistration.smogFee;
        adjusted.modern.baseFee += stateData.vehicleRegistration.smogFee;
      }
      // Add inspection fee if required
      if (stateData.vehicleRegistration.inspectionRequired && stateData.vehicleRegistration.inspectionFee) {
        adjusted.legacy.baseFee += stateData.vehicleRegistration.inspectionFee;
        adjusted.modern.baseFee += stateData.vehicleRegistration.inspectionFee;
      }
      break;

    case "drivers_license":
      adjusted.legacy = {
        ...obligation.legacy,
        baseFee: stateData.driversLicense.fee,
      };
      adjusted.modern = {
        ...obligation.modern,
        baseFee: stateData.driversLicense.fee,
      };
      break;

    case "state_tax":
      if (stateData.stateTax.hasStateTax) {
        adjusted.legacy = {
          ...obligation.legacy,
          timeHours: stateData.stateTax.averageTimeHours,
        };
      }
      break;

    case "dog_license":
      if (stateData.petLicense) {
        adjusted.legacy = {
          ...obligation.legacy,
          baseFee: stateData.petLicense.dogLicenseFee,
        };
        adjusted.modern = {
          ...obligation.modern,
          baseFee: stateData.petLicense.dogLicenseFee,
        };
      }
      break;

    case "hunting_license":
      if (stateData.huntingFishing) {
        adjusted.legacy = {
          ...obligation.legacy,
          baseFee: stateData.huntingFishing.residentHuntingLicense,
        };
        adjusted.modern = {
          ...obligation.modern,
          baseFee: stateData.huntingFishing.residentHuntingLicense,
        };
      }
      break;

    case "fishing_license":
      if (stateData.huntingFishing) {
        adjusted.legacy = {
          ...obligation.legacy,
          baseFee: stateData.huntingFishing.residentFishingLicense,
        };
        adjusted.modern = {
          ...obligation.modern,
          baseFee: stateData.huntingFishing.residentFishingLicense,
        };
      }
      break;

    case "boat_registration":
      if (stateData.boatRegistration) {
        adjusted.legacy = {
          ...obligation.legacy,
          baseFee: stateData.boatRegistration.baseFee,
        };
        adjusted.modern = {
          ...obligation.modern,
          baseFee: stateData.boatRegistration.baseFee,
        };
      }
      break;

    case "business_annual_report":
      if (stateData.businessLicense) {
        adjusted.legacy = {
          ...obligation.legacy,
          baseFee: stateData.businessLicense.annualReportFee,
        };
        adjusted.modern = {
          ...obligation.modern,
          baseFee: stateData.businessLicense.annualReportFee,
        };
      }
      break;
  }

  return adjusted;
}

/**
 * Get obligation by ID
 */
export function getObligationById(id: string): Obligation | undefined {
  const obligations = getObligations();
  return obligations.find((o) => o.id === id);
}

/**
 * Check if an obligation is triggered by a life event
 */
export function isObligationTriggered(
  obligation: Obligation,
  yearEvents: LifeEvent[]
): boolean {
  if (obligation.frequency !== "trigger") {
    return false;
  }
  if (!obligation.triggerEvent) {
    return false;
  }
  return yearEvents.some((event) => event.type === obligation.triggerEvent);
}
