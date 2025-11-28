# Project Structure

## Directory Organization

### `/app` - Next.js App Router
- `layout.tsx`: Root layout with metadata and providers
- `page.tsx`: Landing page with input form
- `/simulation/page.tsx`: Animated simulation timeline view
- `/results/page.tsx`: Summary and shareable results page

### `/components` - React Components
- **Form Components**: `InputForm.tsx` for user profile input
- **Simulation Components**: `SimulationView.tsx`, `TimelineColumn.tsx`, `ErrorEventPopup.tsx`, `RunningTotals.tsx`
- **Results Components**: `SummaryCard.tsx`, `ShareableImage.tsx`, `ComparisonChart.tsx`
- **UI Components**: `/ui` subdirectory contains shadcn/ui components (button, card, input, label, select, etc.)

### `/lib` - Business Logic Layer
- `calculator.ts`: Main simulation engine orchestrating all calculations
- `errorEngine.ts`: Error probability calculation and evaluation
- `lifeEvents.ts`: Life event generation (marriage, divorce, children, moves, retirement)
- `eligibility.ts`: Rule evaluation engine for eligibility checks
- `obligations.ts`: Obligation filtering based on frequency and eligibility
- `stateData.ts`: State-specific data loader
- `urlEncoder.ts`: URL parameter encoding/decoding for sharing
- `types.ts`: All TypeScript interfaces and type definitions
- `utils.ts`: Utility functions (cn() helper, etc.)

### `/data` - Static Data Files
- `obligations.json`: Universal government obligations with legacy vs. modern requirements
- `errors.json`: Error event definitions with probabilities and consequences
- `/states/`: State-specific data files
  - `california.json`
  - `texas.json`
  - `florida.json`

### `/public` - Static Assets
- `/assets`: Images, icons, and other static files

## Data Flow

```
User Input (Form)
    ↓
User Profile Creation
    ↓
Simulation Engine (calculator.ts)
    ├→ Life Events Generation (lifeEvents.ts)
    ├→ Obligation Filtering (obligations.ts + eligibility.ts)
    ├→ Error Evaluation (errorEngine.ts)
    └→ Year-by-Year Calculation
    ↓
Lifetime Summary Aggregation
    ↓
Results Display + Shareable URL/Image
```

## Key Architectural Patterns

### Separation of Concerns
- **UI Layer**: React components handle presentation only
- **Business Logic Layer**: Pure functions in `/lib` handle all calculations
- **Data Layer**: Static JSON files define obligations, errors, and state data

### Deterministic Calculations
- All randomness uses seeded RNG from `seedrandom` library
- Same profile + same seed = identical results
- Enables shareable simulations via URL parameters

### Rule-Based System
- Eligibility rules are declarative and JSON-serializable
- Supports simple rules (field operator value) and compound rules (AND/OR)
- Rule engine in `eligibility.ts` evaluates rules against user profiles

### State Management
- React hooks (useState, useReducer, useContext) for local state
- Zustand for cross-component state if needed
- No global mutable state

## File Naming Conventions

- React components: PascalCase (e.g., `InputForm.tsx`)
- Utility modules: camelCase (e.g., `calculator.ts`)
- Data files: lowercase with hyphens (e.g., `obligations.json`)
- Type definitions: Centralized in `types.ts`

## Import Organization

```typescript
// 1. External dependencies
import { useState } from 'react';
import seedrandom from 'seedrandom';

// 2. Internal modules
import { runSimulation } from '@/lib/calculator';
import { UserProfile, LifetimeSummary } from '@/lib/types';

// 3. Components
import { InputForm } from '@/components/InputForm';

// 4. Utilities
import { cn } from '@/lib/utils';
```
