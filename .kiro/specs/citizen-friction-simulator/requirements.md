# Requirements Document

## Introduction

The Citizen Friction Simulator is a browser-based tool that demonstrates the quantifiable lifetime cost difference between the current US government system and a hypothetical modernized automated system. Through personalized simulation, users experience how much time, money, and stress the legacy system costs them versus a modern automated alternative. The tool includes realistic human error scenarios that legacy systems punish but modern systems would prevent, making the invisible cost of government inefficiency visceral and personal through the user's own data.

## Glossary

- **Legacy System**: The current US government administrative system characterized by manual processes, separate logins, physical visits, paper forms, and deadline tracking requirements
- **Modern System**: A hypothetical automated government system with unified digital access, automatic renewals, proactive notifications, and error prevention
- **User Profile**: The demographic and situational data provided by the user to personalize the simulation
- **Obligation**: A required government interaction such as tax filing, license renewal, or registration
- **Error Event**: A realistic human mistake (missed deadline, forgotten renewal, etc.) that occurs probabilistically during simulation
- **Simulation Engine**: The client-side calculation system that processes user profiles and generates lifetime projections
- **Lifetime Summary**: The aggregated results showing total time, money, and friction across all simulated years
- **Seeded Random**: A deterministic random number generator that produces identical results for the same input, enabling shareable simulations
- **Cascade Event**: A secondary error triggered by an initial error (e.g., missed address update leading to missed jury duty)

## Requirements

### Requirement 1

**User Story:** As a user, I want to input my basic demographic information, so that the simulation reflects my personal government interaction profile.

#### Acceptance Criteria

1. WHEN a user accesses the input form THEN the Simulation Engine SHALL display fields for age (18-80), state (California, Texas, Florida), housing status (own/rent), vehicle ownership, employment type, marital status, children count, and optional licensed profession
2. WHEN a user enters an age outside the range 18-80 THEN the Simulation Engine SHALL display a validation error and prevent form submission
3. WHEN a user submits the form with all required fields completed THEN the Simulation Engine SHALL create a User Profile and navigate to the simulation view
4. WHEN a user leaves a required field empty THEN the Simulation Engine SHALL display field-level validation errors
5. WHEN a user modifies any input field THEN the Simulation Engine SHALL validate the field on blur and display immediate feedback

### Requirement 2

**User Story:** As a user, I want to see a year-by-year simulation of my government interactions, so that I can understand the cumulative burden over my lifetime.

#### Acceptance Criteria

1. WHEN the simulation begins THEN the Simulation Engine SHALL generate a complete lifetime projection from current age to life expectancy (default 78 years)
2. WHEN processing each year THEN the Simulation Engine SHALL identify all applicable Obligations based on User Profile, frequency rules, and life events
3. WHEN calculating yearly costs THEN the Simulation Engine SHALL compute time spent, fees paid, forms filed, physical visits, and separate logins for both Legacy System and Modern System
4. WHEN displaying simulation progress THEN the Simulation Engine SHALL animate through years at a configurable rate (0.5-2x speed)
5. WHEN a user pauses the simulation THEN the Simulation Engine SHALL freeze at the current year and allow scrubbing to any year in the timeline

### Requirement 3

**User Story:** As a user, I want to see realistic human errors occur during the simulation, so that I understand how the legacy system punishes normal mistakes.

#### Acceptance Criteria

1. WHEN evaluating Error Events for each year THEN the Simulation Engine SHALL use Seeded Random generation to determine which errors occur based on eligibility rules and probability calculations
2. WHEN an Error Event is eligible THEN the Simulation Engine SHALL calculate final probability by adding base probability and all applicable probability modifiers, capped at 25%
3. WHEN an Error Event triggers in the Legacy System THEN the Simulation Engine SHALL apply immediate fees, ongoing penalties, resolution time, physical visits, and potential Cascade Events
4. WHEN an Error Event would trigger in the Modern System THEN the Simulation Engine SHALL mark it as prevented with zero cost and display the prevention mechanism
5. WHEN a Cascade Event is triggered THEN the Simulation Engine SHALL evaluate secondary errors with 50% probability if eligibility conditions are met

### Requirement 4

**User Story:** As a user, I want to see side-by-side comparison of legacy versus modern systems, so that I can understand the difference in burden.

#### Acceptance Criteria

1. WHEN displaying the simulation view THEN the Simulation Engine SHALL render two parallel timelines showing Legacy System on the left and Modern System on the right
2. WHEN an Obligation is processed THEN the Simulation Engine SHALL display it in both columns with respective time costs, fees, and requirements
3. WHEN an Error Event occurs in the Legacy System THEN the Simulation Engine SHALL display a red alert with consequence details in the legacy column
4. WHEN an Error Event is prevented in the Modern System THEN the Simulation Engine SHALL display a green notification with prevention message in the modern column
5. WHEN updating running totals THEN the Simulation Engine SHALL continuously display cumulative hours, fees, penalties, forms, visits, and errors for both systems

### Requirement 5

**User Story:** As a user, I want to see a comprehensive lifetime summary, so that I can understand the total impact of government friction on my life.

#### Acceptance Criteria

1. WHEN the simulation completes THEN the Simulation Engine SHALL generate a Lifetime Summary containing total hours, fees, penalties, forms, visits, and errors for both systems
2. WHEN calculating comparison metrics THEN the Simulation Engine SHALL compute hours saved, money saved, forms saved, visits saved, and total value of errors prevented
3. WHEN displaying the worst year THEN the Simulation Engine SHALL identify and highlight the year with the highest combined fees and penalties in the Legacy System
4. WHEN displaying the worst error THEN the Simulation Engine SHALL identify and highlight the single Error Event with the highest total cost
5. WHEN presenting summary statistics THEN the Simulation Engine SHALL format all numbers with appropriate units (hours, dollars, counts) and clear labels

### Requirement 6

**User Story:** As a user, I want to share my simulation results, so that others can see the impact and try their own simulation.

#### Acceptance Criteria

1. WHEN a user completes a simulation THEN the Simulation Engine SHALL generate a unique shareable URL containing all User Profile parameters and the random seed
2. WHEN another user accesses a shared URL THEN the Simulation Engine SHALL reconstruct the exact same simulation with identical Error Events and results
3. WHEN a user requests a shareable image THEN the Simulation Engine SHALL generate a 1200x630 pixel image containing key comparison statistics
4. WHEN generating the shareable image THEN the Simulation Engine SHALL include total hours, total costs, errors prevented, and the application URL
5. WHEN a user clicks the share button THEN the Simulation Engine SHALL provide options to copy the URL or download the generated image

### Requirement 7

**User Story:** As a user, I want the simulation to use accurate, sourceable data, so that I can trust the results are realistic.

#### Acceptance Criteria

1. WHEN defining Obligations THEN the Simulation Engine SHALL use state-specific fees, renewal periods, and requirements sourced from official government websites
2. WHEN calculating vehicle registration costs THEN the Simulation Engine SHALL apply state-specific base fees, late penalties, and inspection requirements (California smog, Texas inspection, Florida none)
3. WHEN calculating driver's license renewal THEN the Simulation Engine SHALL use state-specific renewal periods (California 5 years, Texas 6 years, Florida 8 years) and fees
4. WHEN calculating state tax burden THEN the Simulation Engine SHALL apply state-specific tax complexity (California high, Texas none, Florida none)
5. WHEN defining Error Event probabilities THEN the Simulation Engine SHALL use realistic base probabilities (5-20%) informed by research on common government interaction failures

### Requirement 8

**User Story:** As a user, I want the application to work on mobile devices, so that I can run simulations on any device.

#### Acceptance Criteria

1. WHEN accessing the application on a mobile device THEN the Simulation Engine SHALL render a responsive layout optimized for screen widths below 768 pixels
2. WHEN viewing the simulation on mobile THEN the Simulation Engine SHALL stack the Legacy System and Modern System columns vertically instead of side-by-side
3. WHEN interacting with form inputs on mobile THEN the Simulation Engine SHALL display appropriate mobile keyboards (numeric for age, standard for text)
4. WHEN viewing the summary on mobile THEN the Simulation Engine SHALL reflow comparison tables and charts to fit narrow screens
5. WHEN generating shareable images on mobile THEN the Simulation Engine SHALL maintain image quality and dimensions regardless of device screen size

### Requirement 9

**User Story:** As a user with accessibility needs, I want the application to be fully accessible, so that I can use it regardless of disability.

#### Acceptance Criteria

1. WHEN navigating with keyboard only THEN the Simulation Engine SHALL provide visible focus indicators on all interactive elements and logical tab order
2. WHEN using a screen reader THEN the Simulation Engine SHALL provide appropriate ARIA labels, roles, and live regions for dynamic content updates
3. WHEN viewing the interface THEN the Simulation Engine SHALL maintain color contrast ratios of at least 4.5:1 for normal text and 3:1 for large text (WCAG 2.1 AA)
4. WHEN animations play THEN the Simulation Engine SHALL respect the prefers-reduced-motion media query and provide non-animated alternatives
5. WHEN form errors occur THEN the Simulation Engine SHALL associate error messages with form fields using aria-describedby and announce errors to screen readers

### Requirement 10

**User Story:** As a user, I want the simulation to include realistic life events, so that the projection accounts for major life changes.

#### Acceptance Criteria

1. WHEN generating the lifetime simulation THEN the Simulation Engine SHALL probabilistically inject life events including moves, marriage, divorce, children, job changes, and retirement
2. WHEN a move event occurs THEN the Simulation Engine SHALL trigger address update Obligations and increase probability of address-related Error Events
3. WHEN a marriage event occurs THEN the Simulation Engine SHALL update marital status and trigger marriage license Obligations
4. WHEN a child birth event occurs THEN the Simulation Engine SHALL increment children count and trigger birth certificate and tax dependent update Obligations
5. WHEN a retirement event occurs THEN the Simulation Engine SHALL update employment status and modify applicable Obligations for subsequent years

### Requirement 11

**User Story:** As a developer, I want all calculations to run client-side, so that the application requires no backend infrastructure.

#### Acceptance Criteria

1. WHEN a user runs a simulation THEN the Simulation Engine SHALL perform all calculations in the browser using JavaScript without server requests
2. WHEN storing Obligation definitions THEN the Simulation Engine SHALL load data from static JSON files bundled with the application
3. WHEN storing Error Event definitions THEN the Simulation Engine SHALL load data from static JSON files bundled with the application
4. WHEN storing state-specific data THEN the Simulation Engine SHALL load data from static JSON files bundled with the application
5. WHEN deploying the application THEN the Simulation Engine SHALL export as a static site compatible with hosting platforms that serve only HTML, CSS, and JavaScript

### Requirement 12

**User Story:** As a user, I want the simulation to be deterministic based on my inputs, so that I get consistent results when sharing.

#### Acceptance Criteria

1. WHEN creating a simulation THEN the Simulation Engine SHALL generate a random seed from the User Profile if not provided in the URL
2. WHEN using a Seeded Random generator THEN the Simulation Engine SHALL produce identical sequences of random numbers for the same seed value
3. WHEN evaluating Error Event probabilities THEN the Simulation Engine SHALL use the Seeded Random generator to ensure reproducible results
4. WHEN generating life events THEN the Simulation Engine SHALL use the Seeded Random generator to ensure reproducible event timing
5. WHEN encoding the shareable URL THEN the Simulation Engine SHALL include the random seed as a parameter to enable exact result reproduction
