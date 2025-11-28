# Technical Stack

## Framework & Language

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript with strict mode
- **Deployment**: Static export for Vercel free tier (no backend)
- **All calculations run client-side**

## Core Dependencies

### UI & Styling
- **Tailwind CSS**: Utility-first styling
- **shadcn/ui**: Copy-paste components built on Radix UI
- **Headless UI**: Accessible unstyled primitives
- **Framer Motion**: Production-ready animations for timeline

### Data & State
- **React Hook Form**: Performant form validation
- **Zustand**: Lightweight state management (if needed for cross-component state)
- **seedrandom**: Seeded random number generator for reproducible simulations

### Visualization & Sharing
- **Recharts** or **Tremor**: Dashboard charts for comparison visualizations
- **html2canvas** or **html-to-image**: Client-side shareable image generation
- **next-seo**: SEO meta tags and social sharing optimization

## Project Structure

```
/app                    # Next.js App Router pages
  /simulation          # Animated simulation view
  /results             # Summary and share page
/components            # React components
  /ui                  # shadcn/ui components
/lib                   # Business logic
  calculator.ts        # Core simulation engine
  errorEngine.ts       # Error evaluation logic
  lifeEvents.ts        # Life event generation
  eligibility.ts       # Rule evaluation engine
  obligations.ts       # Obligation filtering
  stateData.ts         # State data loader
  types.ts             # TypeScript interfaces
/data                  # Static JSON data
  obligations.json     # Universal obligations
  errors.json          # Error event definitions
  /states              # State-specific data
/public/assets         # Static assets
```

## Data Architecture

### Static JSON Files
- **obligations.json**: Government obligation definitions with frequency, eligibility rules, time/cost for legacy vs. modern
- **errors.json**: Error event definitions with probabilities, modifiers, consequences, and cascade effects
- **states/*.json**: State-specific fees, renewal periods, and requirements (CA, TX, FL)

### Key Algorithms
- **Seeded Random Generation**: Deterministic randomness for reproducible simulations
- **Eligibility Rule Engine**: Declarative rule format (JSON-serializable) with compound AND/OR logic
- **Life Event Generation**: Probabilistic events (move, marriage, divorce, children, retirement) based on age and profile
- **Error Evaluation**: Base probability + conditional modifiers, capped at 25%, with cascade handling

## Common Commands

```bash
# Development
npm run dev              # Start development server (manual - not for automation)

# Build
npm run build           # Build for production (static export)

# Testing
npm test                # Run test suite
npm run test:watch      # Run tests in watch mode (manual)

# Linting
npm run lint            # Run ESLint
```

## Code Conventions

- Use TypeScript strict mode
- All calculations must be deterministic (use seeded random)
- Components should be functional with hooks
- Prefer composition over inheritance
- Keep business logic separate from UI components
- All data models defined in `/lib/types.ts`
