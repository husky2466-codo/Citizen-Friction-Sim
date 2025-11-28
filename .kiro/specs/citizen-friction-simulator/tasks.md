# Implementation Plan

- [x] 1. Set up project structure and dependencies
  - Initialize Next.js 14 project with App Router and TypeScript
  - Install dependencies: Tailwind CSS, Framer Motion, Recharts, seedrandom, html-to-image, fast-check
  - Configure Next.js for static export
  - Set up directory structure (/app, /components, /lib, /data, /public)
  - Configure TypeScript with strict mode
  - Set up Tailwind CSS with custom design tokens
  - _Requirements: 11.1, 11.5_

- [x] 2. Create core type definitions and data structures
  - Define TypeScript interfaces in lib/types.ts (UserProfile, Obligation, ErrorEvent, StateData, YearResult, LifetimeSummary, etc.)
  - Create eligibility rule types (EligibilityRule, CompoundRule)
  - Create life event types (LifeEvent, LifeEventType)
  - Create result types (ObligationResult, ErrorResult, SystemYearResult, etc.)
  - _Requirements: 1.1, 2.1, 3.1, 5.1_

- [x] 3. Create static data files
  - Create data/obligations.json with universal obligations (federal tax, state tax, vehicle registration, driver's license, etc.)
  - Create data/errors.json with error event definitions (missed registration, late tax, expired license, etc.)
  - Create data/states/california.json with CA-specific data
  - Create data/states/texas.json with TX-specific data
  - Create data/states/florida.json with FL-specific data
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 11.2, 11.3, 11.4_

- [x] 4. Implement eligibility rule evaluation engine
  - Create lib/eligibility.ts with checkEligibility function
  - Implement simple rule evaluation (equals, notEquals, greaterThan, lessThan, exists, notExists)
  - Implement compound rule evaluation (and, or)
  - Handle "always" eligibility case
  - _Requirements: 2.2, 3.1_

- [x] 4.1 Write property test for eligibility rule evaluation
  - **Property: Eligibility evaluation consistency**
  - **Validates: Requirements 2.2**

- [x] 5. Implement seeded random number generation
  - Create lib/random.ts with seeded RNG functions
  - Implement createSeededRNG function using seedrandom library
  - Implement hashProfile function for deterministic seed generation
  - Ensure RNG produces identical sequences for same seed
  - _Requirements: 12.1, 12.2_

- [x] 5.1 Write property test for seeded random generation
  - **Property 4: Deterministic simulation reproducibility**
  - **Property 14: Seed generation consistency**
  - **Validates: Requirements 12.1, 12.2**

- [x] 6. Implement life event generation
  - Create lib/lifeEvents.ts with generateLifeEvents function
  - Implement move event generation (10% renters, 5% owners)
  - Implement marriage event generation (8% ages 22-35, 3% ages 36-45, only if single)
  - Implement divorce event generation (2% if married)
  - Implement child birth event generation (12% if married, ages 25-42, fewer than 3 children)
  - Implement job change event generation (15% if employed)
  - Implement retirement event generation (40% at 65, 25% after 65)
  - Update mutable profile state as events occur
  - _Requirements: 10.1_

- [x] 6.1 Write property test for life event generation
  - **Property 12: Life event consequence application**
  - **Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5**

- [x] 7. Implement obligation filtering logic
  - Create lib/obligations.ts with getObligationsForYear function
  - Filter obligations by eligibility rules
  - Filter obligations by frequency (annual, biennial, once, trigger)
  - Handle special cases (driver's license renewal period, passport 10-year renewal)
  - Match trigger events to life events
  - _Requirements: 2.2_

- [x] 7.1 Write property test for obligation filtering
  - **Property 3: Obligation filtering correctness**
  - **Validates: Requirements 2.2**

- [x] 8. Implement error evaluation engine
  - Create lib/errorEngine.ts with evaluateErrors function
  - Check error eligibility using rule evaluation
  - Calculate error probability (base + modifiers, capped at 0.25)
  - Roll for error occurrence using seeded RNG
  - Calculate error consequences (cost, time, visits)
  - Handle cascade events (50% probability if eligible)
  - _Requirements: 3.1, 3.2, 3.3, 3.5_

- [x] 8.1 Write property test for error probability calculation
  - **Property 5: Error probability calculation correctness**
  - **Validates: Requirements 3.2**

- [x] 8.2 Write property test for modern system error prevention
  - **Property 6: Modern system error prevention**
  - **Validates: Requirements 3.4**

- [x] 9. Implement year result calculation
  - Create calculateYearResult function in lib/calculator.ts
  - Calculate legacy system metrics (hours, fees, penalties, forms, logins, visits, deadlines)
  - Calculate modern system metrics (hours, fees, forms, logins, visits)
  - Create obligation results for both systems
  - Add error costs to legacy system
  - Mark errors as prevented in modern system
  - _Requirements: 2.3_

- [x] 9.1 Write property test for year result calculation
  - **Property 2: Simulation completeness**
  - **Validates: Requirements 2.1, 2.3**

- [x] 10. Implement lifetime summary aggregation
  - Create aggregateLifetimeSummary function in lib/calculator.ts
  - Sum all yearly metrics for legacy system
  - Sum all yearly metrics for modern system
  - Identify worst year (highest fees + penalties)
  - Identify worst error (highest cost)
  - Calculate comparison metrics (hours saved, money saved, etc.)
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 10.1 Write property test for summary aggregation
  - **Property 8: Summary aggregation correctness**
  - **Property 9: Worst year identification correctness**
  - **Property 10: Worst error identification correctness**
  - **Validates: Requirements 5.1, 5.2, 5.3, 5.4**

- [x] 11. Implement main simulation engine
  - Create runSimulation function in lib/calculator.ts
  - Initialize seeded RNG from profile
  - Generate life events
  - Loop through years from current age to life expectancy
  - Update profile based on life events
  - Get applicable obligations for each year
  - Evaluate errors for each year
  - Calculate year results
  - Aggregate lifetime summary
  - Return summary and year results
  - _Requirements: 2.1, 2.2, 2.3, 3.1_

- [x] 11.1 Write property test for simulation determinism
  - **Property 4: Deterministic simulation reproducibility**
  - **Validates: Requirements 3.1, 12.3, 12.4**

- [x] 12. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Implement URL encoding and decoding
  - Create lib/urlEncoder.ts with encodeProfile and decodeProfile functions
  - Encode all profile fields to URL query parameters
  - Include random seed in URL
  - Decode URL parameters back to profile
  - Validate decoded parameters
  - Handle missing or invalid parameters with defaults
  - _Requirements: 6.1, 6.2, 12.5_

- [x] 13.1 Write property test for URL encoding round-trip
  - **Property 11: URL encoding round-trip consistency**
  - **Validates: Requirements 6.1, 6.2, 12.5**

- [x] 14. Create input form component
  - Create components/InputForm.tsx
  - Add form fields: age, state, housing, vehicle, employment, marital status, children, licensed profession
  - Implement field-level validation (age 18-80, required fields, etc.)
  - Display validation errors inline
  - Validate on blur for immediate feedback
  - Handle form submission
  - _Requirements: 1.1, 1.2, 1.4, 1.5_

- [x] 14.1 Write property test for input validation
  - **Property 1: Input validation completeness**
  - **Validates: Requirements 1.2, 1.4**

- [x] 15. Create input page
  - Create app/page.tsx as landing/input page
  - Render InputForm component
  - Handle form submission to create UserProfile
  - Navigate to simulation page with profile in URL parameters
  - Add page metadata and SEO tags
  - _Requirements: 1.3_

- [x] 16. Create timeline column component
  - Create components/TimelineColumn.tsx
  - Accept systemType prop (legacy or modern)
  - Display current year and age
  - Render list of obligations for the year
  - Render error events with appropriate styling (red for legacy, green for modern)
  - Apply system-specific color themes
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 17. Create error event popup component
  - Create components/ErrorEventPopup.tsx
  - Display error name and message
  - Show consequence details for legacy system
  - Show prevention message for modern system
  - Auto-dismiss after 2 seconds or on click
  - Animate entrance and exit with Framer Motion
  - _Requirements: 4.3, 4.4_

- [x] 18. Create running totals component
  - Create components/RunningTotals.tsx
  - Display cumulative metrics for both systems
  - Show hours, fees, penalties, forms, visits, errors
  - Update in real-time as simulation progresses
  - Format numbers with appropriate units
  - _Requirements: 4.5_

- [x] 18.1 Write property test for running totals consistency
  - **Property 7: Running totals consistency**
  - **Validates: Requirements 4.5**

- [x] 19. Create simulation view component
  - Create components/SimulationView.tsx
  - Render two TimelineColumn components (legacy and modern)
  - Implement animation loop through years
  - Add playback controls (play/pause, speed, scrubber)
  - Display current year indicator
  - Render RunningTotals component at bottom
  - Handle animation state and timing
  - _Requirements: 2.4, 2.5, 4.1_

- [x] 20. Create simulation page
  - Create app/simulation/page.tsx
  - Decode profile from URL parameters
  - Run simulation to get results
  - Render SimulationView component with results
  - Navigate to results page when simulation completes
  - Handle loading state during calculation
  - _Requirements: 2.1, 2.4_

- [x] 21. Create summary card component
  - Create components/SummaryCard.tsx
  - Display lifetime summary statistics
  - Show comparison between legacy and modern systems
  - Highlight worst year and worst error
  - Format all numbers with units and labels
  - Create visual comparison (bar charts or simple graphics)
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 22. Create shareable image component
  - Create components/ShareableImage.tsx
  - Generate 1200x630 pixel image using html-to-image
  - Include key statistics (hours, costs, errors prevented)
  - Include application URL
  - Provide download functionality
  - Ensure consistent dimensions across devices
  - _Requirements: 6.3, 6.4, 8.5_

- [x] 22.1 Write property test for shareable image dimensions
  - **Property 13: Shareable image dimension consistency**
  - **Validates: Requirements 8.5**

- [x] 23. Create results page
  - Create app/results/page.tsx
  - Decode profile from URL parameters
  - Run simulation to get results (or retrieve from state)
  - Render SummaryCard component
  - Render ShareableImage component
  - Add share button with copy URL and download image options
  - Add "Run Again" button to return to input form
  - _Requirements: 5.1, 6.1, 6.5_

- [ ] 24. Implement responsive design refinements
  - Review and test SimulationView on mobile - ensure timeline columns stack vertically on screens < 768px
  - Review and test SummaryCard on mobile - ensure statistics reflow properly
  - Review and test ShareableImage on mobile - ensure image generation works on all devices
  - Test TimelineColumn component on narrow screens
  - Verify all touch interactions work properly on mobile devices
  - Test on various screen sizes (320px, 375px, 768px, 1024px, 1440px)
  - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - Note: InputForm already has mobile-optimized layout and input types

- [ ] 25. Enhance accessibility features
  - Add ARIA live regions to SimulationView for year progression announcements
  - Add ARIA labels to playback controls (play/pause, speed, scrubber)
  - Ensure all TimelineColumn items have proper semantic markup
  - Add keyboard shortcuts for simulation controls (space for play/pause, arrow keys for scrubbing)
  - Verify focus indicators are visible on all interactive elements in simulation
  - Implement prefers-reduced-motion support - disable auto-play and reduce animation speeds
  - Test with screen readers (NVDA/JAWS) - verify simulation progress is announced
  - Verify color contrast ratios meet WCAG 2.1 AA standards (4.5:1 for normal text, 3:1 for large text)
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_
  - Note: InputForm and pages already have basic accessibility features (aria-describedby, aria-live, roles)

- [ ] 26. Improve error handling and edge cases
  - Add try-catch around JSON data loading (obligations.json, errors.json, state files) with user-friendly error messages
  - Add error boundary component to catch React rendering errors
  - Test and handle edge cases: profile with age = lifeExpectancy, missing state data, malformed JSON
  - Add retry button for failed simulations
  - Improve error messages to be more specific and actionable
  - Test error states in all components
  - _Requirements: 11.1_
  - Note: Basic error handling already exists in simulation and results pages; URL validation already implemented

- [x] 27. Configure build and deployment
  - Configure next.config.js for static export ✓
  - Set up environment variables
  - Configure Vercel deployment settings
  - Add security headers
  - Test static export locally
  - Verify all pages render correctly as static HTML
  - _Requirements: 11.5_

- [ ] 28. Polish and optimize
  - Review all components for code quality and consistency
  - Optimize bundle size - consider lazy loading Recharts and html-to-image
  - Add loading state for ShareableImage generation (can take 1-2 seconds)
  - Ensure all Framer Motion animations respect prefers-reduced-motion
  - Add smooth transitions between pages
  - Test cross-browser compatibility (Chrome, Firefox, Safari, Edge)
  - Verify all number formatting is consistent (commas, decimals, units)
  - Add meta tags for SEO and social sharing
  - _Requirements: All_

- [ ] 29. Final testing and validation
  - Run full test suite with `npm test`
  - Verify all property-based tests pass with 100+ iterations
  - Test complete user flow: input → simulation → results → share
  - Test URL sharing - verify shared links produce identical results
  - Test image download functionality
  - Verify static build works: `npm run build` and test the `out` directory
  - Fix any failing tests or issues
  - _Requirements: All_

- [ ] 30. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
