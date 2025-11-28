import type {
  UserProfile,
  YearResult,
  LifetimeSummary,
  ObligationResult,
  ErrorResult,
  Obligation,
  StateData,
  LifeEvent,
  LegacySummary,
  ModernSummary,
  HealthEvent,
  PositiveEvent,
} from "./types";
import { getSimulationRNG } from "./random";
import { generateLifeEvents, getEventsForYear, getProfileAtAge } from "./lifeEvents";
import { getObligationsForYear } from "./obligations";
import { evaluateErrors, getPreventedErrors } from "./errorEngine";
import {
  initializeHealthState,
  generateHealthEventsForYear,
  updateHealthState,
  calculateHealthImpact,
  getActiveHealthEvents,
} from "./healthEngine";
import {
  initializePositiveState,
  generatePositiveEventsForYear,
  updatePositiveState,
  calculatePositiveImpact,
  getActivePositiveEvents,
  calculateNetErrorMultiplier,
} from "./positiveEventsEngine";

import alabamaData from "@/data/states/alabama.json";
import alaskaData from "@/data/states/alaska.json";
import arizonaData from "@/data/states/arizona.json";
import arkansasData from "@/data/states/arkansas.json";
import californiaData from "@/data/states/california.json";
import coloradoData from "@/data/states/colorado.json";
import connecticutData from "@/data/states/connecticut.json";
import delawareData from "@/data/states/delaware.json";
import floridaData from "@/data/states/florida.json";
import georgiaData from "@/data/states/georgia.json";
import hawaiiData from "@/data/states/hawaii.json";
import idahoData from "@/data/states/idaho.json";
import illinoisData from "@/data/states/illinois.json";
import indianaData from "@/data/states/indiana.json";
import iowaData from "@/data/states/iowa.json";
import kansasData from "@/data/states/kansas.json";
import kentuckyData from "@/data/states/kentucky.json";
import louisianaData from "@/data/states/louisiana.json";
import maineData from "@/data/states/maine.json";
import marylandData from "@/data/states/maryland.json";
import massachusettsData from "@/data/states/massachusetts.json";
import michiganData from "@/data/states/michigan.json";
import minnesotaData from "@/data/states/minnesota.json";
import mississippiData from "@/data/states/mississippi.json";
import missouriData from "@/data/states/missouri.json";
import montanaData from "@/data/states/montana.json";
import nebraskaData from "@/data/states/nebraska.json";
import nevadaData from "@/data/states/nevada.json";
import newHampshireData from "@/data/states/new-hampshire.json";
import newJerseyData from "@/data/states/new-jersey.json";
import newMexicoData from "@/data/states/new-mexico.json";
import newYorkData from "@/data/states/new-york.json";
import northCarolinaData from "@/data/states/north-carolina.json";
import northDakotaData from "@/data/states/north-dakota.json";
import ohioData from "@/data/states/ohio.json";
import oklahomaData from "@/data/states/oklahoma.json";
import oregonData from "@/data/states/oregon.json";
import pennsylvaniaData from "@/data/states/pennsylvania.json";
import rhodeIslandData from "@/data/states/rhode-island.json";
import southCarolinaData from "@/data/states/south-carolina.json";
import southDakotaData from "@/data/states/south-dakota.json";
import tennesseeData from "@/data/states/tennessee.json";
import texasData from "@/data/states/texas.json";
import utahData from "@/data/states/utah.json";
import vermontData from "@/data/states/vermont.json";
import virginiaData from "@/data/states/virginia.json";
import washingtonData from "@/data/states/washington.json";
import westVirginiaData from "@/data/states/west-virginia.json";
import wisconsinData from "@/data/states/wisconsin.json";
import wyomingData from "@/data/states/wyoming.json";

/**
 * State data lookup
 */
const STATE_DATA: Record<string, StateData> = {
  alabama: alabamaData as StateData,
  alaska: alaskaData as StateData,
  arizona: arizonaData as StateData,
  arkansas: arkansasData as StateData,
  california: californiaData as StateData,
  colorado: coloradoData as StateData,
  connecticut: connecticutData as StateData,
  delaware: delawareData as StateData,
  florida: floridaData as StateData,
  georgia: georgiaData as StateData,
  hawaii: hawaiiData as StateData,
  idaho: idahoData as StateData,
  illinois: illinoisData as StateData,
  indiana: indianaData as StateData,
  iowa: iowaData as StateData,
  kansas: kansasData as StateData,
  kentucky: kentuckyData as StateData,
  louisiana: louisianaData as StateData,
  maine: maineData as StateData,
  maryland: marylandData as StateData,
  massachusetts: massachusettsData as StateData,
  michigan: michiganData as StateData,
  minnesota: minnesotaData as StateData,
  mississippi: mississippiData as StateData,
  missouri: missouriData as StateData,
  montana: montanaData as StateData,
  nebraska: nebraskaData as StateData,
  nevada: nevadaData as StateData,
  "new-hampshire": newHampshireData as StateData,
  "new-jersey": newJerseyData as StateData,
  "new-mexico": newMexicoData as StateData,
  "new-york": newYorkData as StateData,
  "north-carolina": northCarolinaData as StateData,
  "north-dakota": northDakotaData as StateData,
  ohio: ohioData as StateData,
  oklahoma: oklahomaData as StateData,
  oregon: oregonData as StateData,
  pennsylvania: pennsylvaniaData as StateData,
  "rhode-island": rhodeIslandData as StateData,
  "south-carolina": southCarolinaData as StateData,
  "south-dakota": southDakotaData as StateData,
  tennessee: tennesseeData as StateData,
  texas: texasData as StateData,
  utah: utahData as StateData,
  vermont: vermontData as StateData,
  virginia: virginiaData as StateData,
  washington: washingtonData as StateData,
  "west-virginia": westVirginiaData as StateData,
  wisconsin: wisconsinData as StateData,
  wyoming: wyomingData as StateData,
};

/**
 * Hourly value for error time calculations
 */
const HOURLY_VALUE = 25;

/**
 * Run the full simulation for a user profile
 */
export function runSimulation(profile: UserProfile): LifetimeSummary {
  const { rng } = getSimulationRNG(profile);
  const years: YearResult[] = [];
  const stateData = STATE_DATA[profile.state];

  if (!stateData) {
    throw new Error(`Unknown state: ${profile.state}`);
  }

  // Generate all life events upfront
  const lifeEvents = generateLifeEvents(profile, rng);

  // Initialize health tracking (negative factors)
  let healthState = initializeHealthState();
  const allHealthEvents: HealthEvent[] = [];

  // Initialize positive state tracking (protective factors)
  let positiveState = initializePositiveState();
  const allPositiveEvents: PositiveEvent[] = [];

  // Simulate each year
  for (let age = profile.age; age <= profile.lifeExpectancy; age++) {
    const year = new Date().getFullYear() + (age - profile.age);
    const yearEvents = getEventsForYear(lifeEvents, age);

    // Get profile state at this age
    const currentProfile = getProfileAtAge(profile, lifeEvents, age);

    // Generate and track health events for this year (negative factors)
    const yearHealthEvents = generateHealthEventsForYear(
      currentProfile,
      age,
      year,
      yearEvents,
      healthState,
      rng
    );
    allHealthEvents.push(...yearHealthEvents);

    // Generate and track positive events for this year (protective factors)
    const yearPositiveEvents = generatePositiveEventsForYear(
      currentProfile,
      age,
      year,
      yearEvents,
      positiveState,
      rng
    );
    allPositiveEvents.push(...yearPositiveEvents);

    // Get active events from previous years still affecting this year
    const activeHealthEvents = getActiveHealthEvents(allHealthEvents, age);
    const activePositiveEvents = getActivePositiveEvents(allPositiveEvents, age);

    // Update health state based on all factors
    healthState = updateHealthState(
      healthState,
      currentProfile,
      age,
      yearHealthEvents,
      yearEvents,
      activeHealthEvents.filter(e => e.age !== age) // Exclude current year events (already processed)
    );

    // Update positive state based on events
    positiveState = updatePositiveState(
      positiveState,
      currentProfile,
      age,
      yearPositiveEvents,
      yearEvents,
      activePositiveEvents.filter(e => e.age !== age)
    );

    // Calculate impacts from both systems
    const healthImpact = calculateHealthImpact(healthState);
    const positiveImpact = calculatePositiveImpact(positiveState);

    // Calculate net error multiplier: health increases errors, positive reduces them
    // Example: healthMultiplier=1.5 (50% more errors) * positiveReduction=0.7 (30% fewer) = 1.05 net
    const netErrorMultiplier = calculateNetErrorMultiplier(
      healthImpact.errorMultiplier,
      positiveImpact.errorReductionMultiplier
    );

    // Get applicable obligations
    const applicableObligations = getObligationsForYear(
      currentProfile,
      age,
      yearEvents,
      stateData,
      profile.age
    );

    // Evaluate errors with combined multiplier
    const errors = evaluateErrors(
      currentProfile,
      age,
      applicableObligations,
      rng,
      netErrorMultiplier
    );

    // Calculate year result
    const yearResult = calculateYearResult(
      age,
      year,
      applicableObligations,
      errors,
      yearEvents
    );

    years.push(yearResult);
  }

  return aggregateLifetimeSummary(years);
}

/**
 * Calculate results for a single year
 */
export function calculateYearResult(
  age: number,
  year: number,
  obligations: Obligation[],
  errors: ErrorResult[],
  lifeEvents: LifeEvent[]
): YearResult {
  const legacyObligations: ObligationResult[] = [];
  const modernObligations: ObligationResult[] = [];

  let legacyHours = 0,
    legacyFees = 0,
    legacyPenalties = 0;
  let legacyForms = 0,
    legacyLogins = 0,
    legacyVisits = 0,
    legacyDeadlines = 0;

  let modernHours = 0,
    modernFees = 0;
  let modernForms = 0,
    modernLogins = 0,
    modernVisits = 0;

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
      feePaid: obligation.legacy.baseFee,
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
      feePaid: obligation.modern.baseFee,
    });
  }

  // Add error costs to legacy system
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
      errors,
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
      errorsPrevented: getPreventedErrors(errors),
    },
    lifeEvents,
  };
}

/**
 * Aggregate all year results into a lifetime summary
 */
export function aggregateLifetimeSummary(years: YearResult[]): LifetimeSummary {
  const legacy: LegacySummary = {
    totalHours: 0,
    totalFees: 0,
    totalPenalties: 0,
    totalForms: 0,
    totalLogins: 0,
    totalPhysicalVisits: 0,
    totalErrors: 0,
    totalErrorCost: 0,
    totalErrorTime: 0,
    worstYear: null,
    worstError: null,
  };

  const modern: ModernSummary = {
    totalHours: 0,
    totalFees: 0,
    totalPenalties: 0,
    totalForms: 0,
    totalLogins: 0,
    totalPhysicalVisits: 0,
    totalErrors: 0,
    totalErrorCost: 0,
    totalErrorTime: 0,
    errorsPrevented: 0,
  };

  let maxYearCost = -1;
  let maxErrorCost = -1;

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

    // Track worst year by total cost (fees + penalties)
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
    yearResults: years,
    legacy,
    modern,
    comparison: {
      hoursSaved: legacy.totalHours - modern.totalHours,
      moneySaved:
        legacy.totalFees + legacy.totalPenalties - modern.totalFees,
      formsSaved: legacy.totalForms - modern.totalForms,
      visitsSaved: legacy.totalPhysicalVisits - modern.totalPhysicalVisits,
      errorsPreventedValue:
        legacy.totalErrorCost + legacy.totalErrorTime * HOURLY_VALUE,
    },
  };
}

/**
 * Get state data for a given state
 */
export function getStateData(state: string): StateData | undefined {
  return STATE_DATA[state];
}
