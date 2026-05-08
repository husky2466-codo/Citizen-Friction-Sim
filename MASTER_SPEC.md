# Citizen Friction Simulator — MASTER_SPEC

**One-liner:** Browser-based personalized lifetime simulator that quantifies the time, money, and stress cost of the legacy US government bureaucratic system versus a hypothetical modern automated equivalent.

**Status:** RETIRED (was archived). This spec consolidates the project. Full pre-wipe history is preserved at the `pre-wipe-final` tag.

**Live demo (was):** https://citizen-friction-sim.vercel.app
**Repo:** https://github.com/husky2466-codo/Citizen-Friction-Sim
**Last push:** 2025-11-28
**Stack:** Next.js 14 (App Router, static export) / TypeScript / Tailwind / Framer Motion / Recharts / Jest

---

## Thesis / Argument

The legacy US administrative state imposes a *quantifiable, personal* tax on every citizen — measured in hours, dollars, forms, logins, and physical visits — that is largely invisible because it is paid in fragmented small increments across a lifetime. A modernized, integrated automated government system (auto-renewal, single sign-on, address propagation, pre-populated tax data) would eliminate the vast majority of this friction *and* prevent the human-error penalty cycles that the current system actively monetizes.

The simulator's job is to make this invisible cost **visceral and personal** by showing the user, with their own life inputs, exactly what their lifetime burden is. Framing is intentionally politically-neutral: "the data speaks, no partisan messaging." Goal is **not** to argue politics — it is to make people feel the loss in their own numbers.

---

## Target Audience

- Civic-minded citizens who suspect government interaction is wasteful but have never seen the number
- Policy wonks, journalists, civic-tech advocates seeking shareable evidence
- Social-media-native viral distribution (shareable PNG card, URL-encoded reproducible result)
- Any US adult age 18-80 across all 50 states

---

## Scenarios Modeled

The simulator runs the user year-by-year from current age to life expectancy (default 78), simulating government interactions in two parallel universes (Legacy vs Modern).

### Universal obligations (every citizen)
- Federal Income Tax (annual)
- State Income Tax (annual, varies by state)
- Voter Registration (triggered on move)
- Address Update across all government systems (triggered on move)
- Jury Duty Response (random)
- Passport Renewal (every 10 years)

### Conditional obligations (eligibility-gated)
- Vehicle Registration + Driver's License Renewal (if vehicle=true; renewal cycle 4-8 years per state)
- Property Tax + insurance verification (if housing=own)
- Self-Employment Tax (quarterly, if employment=self-employed)
- Professional License Renewal (if licensedProfession set)
- Marriage License / Divorce Filing / Birth Certificate / Tax Dependent Update (life-event triggered)
- Child Support Management (if divorced AND children > 0, monthly)

### Tier-1 expansion (added during build)
- Pet licensing (dogs/cats)
- Hunting/fishing licenses
- Boat registration & titling
- Firearms permits (state-dependent)
- Business licensing (if business owner)
- Veteran-status flag (affects some downstream rules)

### Error events (the punitive layer)
Realistic human mistakes the legacy system fines you for; the modern system prevents them entirely:
- `missed_vehicle_reg` — pulled over, fees + court time
- `late_tax_filing` — penalty per month
- `missed_child_support` — credit + legal risk
- `forgot_address_update` — cascades into missed jury duty / vehicle reg notices
- `missed_jury_duty` — bench warrant
- `expired_drivers_license` — fines + traffic stop risk
- `missed_property_tax` — penalty stacking
- `lapsed_prof_license` — can't legally work
- `voter_reg_purged` — provisional ballot, time wasted
- `expired_passport` — discovered before international trip

Each error has a `baseProbability` (0.05–0.25), `probabilityModifiers` (e.g., self-employed +0.05, kids > 2 +0.03, age > 60 +0.05), and `cascadeEventIds` (one error can trigger more — e.g., forgotten address update cascades into missed registration).

---

## Cost Calculation Method

### Per-obligation cost (Legacy and Modern computed independently)
Each obligation carries `SystemMetrics`:
- `timeHours` (e.g., federal tax legacy=8h, modern=0.25h)
- `baseFee` (statutory, identical Legacy vs Modern — fees aren't waived, only penalties are)
- `latePenalty` (legacy non-zero; modern always 0)
- `physicalVisitRequired` (boolean)
- `formsCount`, `separateLogin`, `deadlineTracking`

### Per-error cost (Legacy only; Modern always 0)
```
totalCost = immediateFee + (ongoingPenaltyPerMonth × monthsOfPenalty)
totalTime = timeToResolveHours + (physicalVisitsRequired × 1.5h average)
```

### Year aggregation
For each year: sum all applicable obligations + sum all triggered errors → `YearResult` with separate `legacy` and `modern` blocks (hours, fees, penalties, forms, logins, physicalVisits, deadlinesTracked).

### Lifetime comparison
```
hoursSaved          = legacy.totalHours - modern.totalHours
moneySaved          = (legacy.totalFees + legacy.totalPenalties) - modern.totalFees
formsSaved          = legacy.totalForms - modern.totalForms
visitsSaved         = legacy.totalPhysicalVisits - modern.totalPhysicalVisits
errorsPreventedValue = legacy.totalErrorCost + (legacy.totalErrorTime × HOURLY_VALUE)
```

Where `HOURLY_VALUE = $25/hr` is the assumed opportunity cost of a citizen's time. This is a deliberately **conservative** number (median US wage is higher) chosen to undersell the case and avoid easy partisan rebuttal.

### Reproducibility — seeded RNG
All randomness flows through `seedrandom` keyed off either an explicit `randomSeed` or a hash of the user's profile (djb2). This means **any shared URL produces the exact same simulation** — critical for viral mechanics.

---

## Life-Event Generation

Stochastic life events are pre-generated for the entire simulation lifespan up front, each with annual probabilities:
- Move: 10%/yr (renters), 5%/yr (owners)
- Marriage: 8%/yr at 22-35 if single, 3%/yr at 36-45
- Divorce: 2%/yr if married
- Child born: 12%/yr if married, age 25-42, fewer than 3 children
- Job change: 15%/yr if employed
- Retirement: 40% at age 65, 25%/yr after

The user's profile is mutated annually based on these events (`MutableProfile`) so eligibility rules track marital status / children / employment over time.

### Health & positive-event engines (extension layer)
The codebase grew two parallel engines beyond the original spec:
- `healthEngine.ts` — tracks stressLevel, chronicStress, sleepQuality, healthStatus, cognitiveLoad, burnoutRisk; produces an `errorMultiplier` (more health stress → more administrative errors).
- `positiveEventsEngine.ts` — tracks financialSecurity, organizationLevel, socialSupport, workLifeBalance, proactiveSetup, overallResilience; produces an `errorReductionMultiplier`.

Net error probability = `baseProb × healthMultiplier × positiveReductionMultiplier`. This adds depth but should be considered an experimental layer; the core argument works fine without it.

---

## Data Sources & Assumptions Worth Preserving

### State-specific data (`/data/states/*.json`, all 50 states)
For each state:
- Vehicle registration: frequency (annual/biennial), base fee, late penalty, smog/inspection requirements + fees
- Driver's license: renewal years (4-8), fee, REAL ID fee
- State income tax: hasStateTax, complexity (none/low/medium/high), averageTimeHours
- Property tax: payment frequency, average rate (e.g., CA 0.0073, TX 0.0169, FL 0.0083)
- Optional: pet license, hunting/fishing, boat reg, firearms permit, business license

### Source-of-truth assumptions baked in
- Federal Income Tax: 8h legacy / 0.25h modern (IRS taxpayer burden surveys cited in original prompt)
- Vehicle Reg CA: $60 annual, $30 late penalty, $50 smog
- Vehicle Reg TX: $51 annual, $25 late, $25 inspection
- Vehicle Reg FL: $46 annual, $20 late, no inspection
- Driver's License renewals: CA 5yr/$41, TX 6yr/$33, FL 8yr/$48
- Average physical visit duration: 1.5h (DMV/courthouse/etc.)
- Hourly opportunity cost: $25 (deliberately conservative)

These should all be re-cited and updated against current statutory schedules if rebuilt — fees drift annually.

---

## What Was Built

### Built and shipped
- All 50 state JSON data files
- 17 obligation definitions (universal + conditional + life-event-triggered + Tier-1 expansion)
- 10+ error events with cascade logic
- Core simulation engine (`lib/calculator.ts`) with year-by-year iteration
- Eligibility rule parser (compound AND/OR rules, nested fields like `pets.dogs`)
- Error probability engine with modifiers and cascades
- Health and positive-event engines
- URL encoder/decoder (`lib/urlEncoder.ts`) for shareable links
- Three pages: input form, simulation playback, results summary
- Shareable PNG generator (`html-to-image`, originally specced for `html2canvas`)
- Recharts comparison charts
- Framer Motion timeline animations
- Jest test suite (`__tests__/`): eligibility, simulation, urlEncoder, random
- Deployed to Vercel

### Specced but not in this codebase
- shadcn/ui copy-paste components (inferred — uses raw Tailwind instead)
- Zustand store (spec called for it; codebase appears to use React state directly)
- Tremor charts (Recharts used instead)

### Documentation
- `Citizen Friction Sim.md` — the original 1,628-line master prompt fed to Claude that produced the build. Functions as the canonical spec.
- `.kiro/` — Kiro IDE artifacts: 43 implementation hooks (one per discrete component), product/structure/tech steering docs.

---

## Design Decisions

- **Two-universe simulation, computed in parallel.** Don't compute legacy then "subtract"; run both side-by-side per year so the UI can play them simultaneously in split-screen.
- **Visual language: warm/red = legacy friction, cool/green = modern.** Colors specified in CSS variables.
- **No backend.** All calculations client-side, all data static JSON, deployable as static export to Vercel free tier.
- **Stateless / no accounts.** Reduces friction, increases trust ("Your data stays in your browser").
- **Seeded random keyed off profile.** Reproducibility is a *feature*, not an afterthought — it's what makes shares meaningful.
- **Politically neutral framing.** No partisan rhetoric in copy; let the numbers do the arguing.
- **$25/hr opportunity cost, not median wage.** Deliberately under-sells.
- **Modern penalties always zero.** The thesis is "the modern system doesn't punish humans for being human," so this asymmetry is intentional, not a bug.
- **Cascade events at 50% trigger probability.** One error realistically begets others (forgotten address → missed registration → traffic stop) — captured numerically.

---

## Known Issues / Gaps

- Numbers are point-in-time (2025) and will drift; obligations data needs annual refresh.
- $25/hr hourly value is a single global constant — could be parameterized per-state or per-profession.
- Health/positive engines add complexity that may overshoot the original elevator-pitch goal of "make the burden visceral." Consider toggleable.
- Error probabilities are author-tuned, not empirically calibrated against any survey data. Defensible but not bulletproof against critics.
- All-50-states data was bulk-generated; some less-populous states may have unverified fee schedules.
- No A/B testing of the framing — assumed-viral but never measured.
- Federal-level obligations beyond income tax (Selective Service, FAFSA, etc.) not modeled.

---

## Lessons Learned

- The "split-screen parallel universes" framing is the strongest UX choice; the visceral comparison happens *during* playback, not at the summary.
- Cascade events are essential to the argument. Without them, the legacy-system penalty looks like minor friction. With them, it shows how a single missed update spirals.
- Politically-neutral framing took discipline. Easy to slip into "the government is bad" copy; the spec's "data speaks" rule was a useful guardrail.
- Reproducibility-via-seed is an underrated viral feature. "Try mine: [link]" is the unlock.
- Building all 50 states in JSON before launch was overkill for an MVP — 3 states (CA/TX/FL) was the right v1 boundary the original spec set; the codebase outgrew it.
- Adding the health/positive engines mid-build complicated testing without clearly improving the headline number.

---

## Rebuild Guidance

If rebuilding this from scratch:

1. **Keep the simulation engine pure and testable.** `lib/calculator.ts` is the heart; everything else is presentation. Pure function `runSimulation(profile) → LifetimeSummary`. Hold this line.
2. **Start with 3 states (CA, TX, FL).** Resist the urge to fill all 50 before shipping.
3. **Use the original 10 error events.** They are well-balanced. Don't add more without empirical justification.
4. **Defer the health/positive engines.** They were experiments; ship without them, validate the headline-number argument first.
5. **Modern stack today (2026):** Next.js 15 / React 19 / Tailwind v4 / Vite would be lighter than Next for a static-export-only app. Consider Astro for SEO+static.
6. **Charts:** Recharts works; Tremor is also fine. Avoid heavy D3 unless you need custom geometry.
7. **State management:** Don't bother with Zustand. URL params + React state is sufficient for stateless flow.
8. **Re-source all fee/time numbers.** They drift. Cite them inline so they're auditable.
9. **Add an "Average American" embed widget** — was on Future Expansion, would be the strongest viral hook (news sites can drop in pre-computed averages).
10. **Track shares per completion as the primary success metric.** That's the viral coefficient that determines whether the argument propagates.

---

## References (in this repo at pre-wipe-final tag)

- `Citizen Friction Sim.md` — original 1,628-line master prompt (canonical spec)
- `lib/calculator.ts` — core simulation engine
- `lib/types.ts` — full TypeScript model
- `lib/errorEngine.ts`, `lib/eligibility.ts`, `lib/lifeEvents.ts`, `lib/obligations.ts` — engine modules
- `lib/healthEngine.ts`, `lib/positiveEventsEngine.ts` — extension engines
- `lib/urlEncoder.ts` — shareable URL serialization
- `data/obligations.json`, `data/errors.json`, `data/states/*.json` — all simulation data
- `components/SimulationView.tsx`, `TimelineColumn.tsx`, `ErrorEventPopup.tsx`, `RunningTotals.tsx`, `SummaryCard.tsx`, `ShareableImage.tsx` — UI
- `__tests__/` — Jest tests for calculations, eligibility, RNG, URL encoding
- `.kiro/specs/citizen-friction-simulator/` — Kiro spec docs
- `.kiro/hooks/*.kiro.hook` — 43 component-level implementation hooks

To recover the full working codebase: `git checkout pre-wipe-final`.
