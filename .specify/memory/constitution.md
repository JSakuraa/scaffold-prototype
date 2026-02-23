<!--
SYNC IMPACT REPORT
==================
Version change: (new) → 1.0.0
Bump type: N/A — initial ratification

Modified principles: N/A (initial creation)

Added sections:
- Core Principles: I. Code Quality, II. Testing Standards,
  III. User Experience Consistency, IV. Performance Requirements
- Development Workflow
- Quality Gates
- Governance

Removed sections: N/A (initial creation)

Templates evaluated for consistency:
✅ .specify/templates/plan-template.md    — Constitution Check is a placeholder filled at
                                            plan time; compatible with all four principles
✅ .specify/templates/spec-template.md    — Success Criteria section naturally captures
                                            performance (SC-002) and UX (SC-003) outcomes
✅ .specify/templates/tasks-template.md   — Polish phase already includes performance,
                                            testing, and security task slots; compatible
✅ .specify/templates/agent-file-template.md — Generic guidelines template; compatible
✅ .specify/templates/checklist-template.md  — Generic checklist template; compatible

Deferred TODOs: None
-->

# Scaffold Prototype Constitution

## Core Principles

### I. Code Quality

All code merged into `main` MUST pass TypeScript type checking and ESLint with zero errors.
Components and modules MUST be small and focused on a single responsibility. TypeScript `any`
types are PROHIBITED except where genuinely unavoidable; each use MUST include an inline
justification comment. File naming MUST follow kebab-case; React component files MUST use
PascalCase. All code changes MUST be reviewed by at least one developer before merge.
Dead code and unused imports MUST be removed before a PR is opened.

**Rationale**: Consistent code quality reduces cognitive load, prevents regressions, and
enables confident refactoring as the project scales. A review gate ensures knowledge sharing
and catches issues that automated tools cannot.

### II. Testing Standards

Tests MUST be written before or alongside new functionality (Test-Driven Development preferred).
Business logic MUST maintain a minimum of 80% line coverage. Every user story MUST have
acceptance tests defined and failing before implementation begins. CI MUST execute the full
test suite — unit, integration, and end-to-end — and all tests MUST pass before any branch
is merged to `main`. The Red-Green-Refactor cycle is the enforced implementation loop.
Mocks MUST be scoped to the boundary they represent; over-mocking that hides real integration
failures is PROHIBITED.

**Rationale**: Tests are the primary quality signal and the principal regression guard.
Untested code is incomplete code. Mandatory red-before-green prevents tests that pass without
exercising the implementation.

### III. User Experience Consistency

All interactive UI MUST conform to the established design system: spacing scale, color tokens,
and typography. Interactive elements MUST be keyboard-accessible and MUST meet WCAG 2.1 AA
contrast requirements. Every data-dependent view MUST implement loading, error, and empty
states. Responsive layouts MUST be verified at three canonical breakpoints: mobile (320 px),
tablet (768 px), and desktop (1200 px+). User-facing error messages MUST be written in plain
language — stack traces and internal identifiers MUST NOT be exposed to end users.

**Rationale**: Inconsistent UX erodes user trust and increases support burden. Systematic
accessibility and responsive coverage ensures the product is usable by all users across all
contexts and devices.

### IV. Performance Requirements

Core Web Vitals MUST meet Google's "Good" thresholds at production: LCP < 2.5 s, INP < 200 ms,
CLS < 0.1. Any PR that increases the gzipped JavaScript bundle by more than 10 KB MUST include
a written justification in the PR description. Images MUST use the Next.js `<Image>` component
for automatic format conversion and lazy loading. API routes MUST respond within 200 ms at p95
under expected load. Synchronous blocking operations in the render critical path are PROHIBITED.

**Rationale**: Performance IS user experience. A slow product that satisfies every other
standard still fails its users. These thresholds align with industry benchmarks for user
retention and Core Web Vitals-driven SEO ranking.

## Development Workflow

Feature work MUST be developed on short-lived branches cut from `main` and merged via pull
request. Commits MUST follow the Conventional Commits format (`feat:`, `fix:`, `chore:`,
`docs:`, `test:`, `perf:`, `refactor:`). Releases MUST use Semantic Versioning (MAJOR.MINOR.PATCH).
PR descriptions MUST reference the associated feature spec or issue number. Branches MUST be
deleted after successful merge to keep the repository clean.

## Quality Gates

The following gates MUST be satisfied before any branch merges to `main`:

1. **TypeScript** — zero type errors (`tsc --noEmit`)
2. **Lint** — zero ESLint errors or warnings
3. **Tests** — full test suite passes; coverage threshold met (≥ 80% for business logic)
4. **Performance budget** — no JS bundle size regression > 10 KB gzipped without written
   justification in the PR
5. **Peer review** — at least one approving review from a project contributor

Before production deployment, an additional gate applies:

6. **End-to-end validation** — all e2e tests pass against the staging environment
7. **Manual QA sign-off** — a reviewer confirms primary user flows on staging before promoting

## Governance

This constitution supersedes all other development practices, guidelines, and ad-hoc
preferences. Any conflict between this document and informal decisions MUST be resolved in
favor of this constitution.

**Amendment procedure**: Submit a PR modifying `.specify/memory/constitution.md`. The PR MUST
document the rationale for the change and a migration plan for any existing code or feature
specs affected. At least one reviewer MUST approve before merge.

**Versioning policy**:
- MAJOR — removal or backward-incompatible redefinition of an existing principle
- MINOR — new principle or section added, or materially expanded guidance
- PATCH — clarification, wording refinement, or typo fix

**Compliance review**: Every feature plan MUST include a Constitution Check gate (see
`.specify/templates/plan-template.md`). If a feature requires a temporary exception to any
principle, the exception MUST be documented in the Complexity Tracking table of `plan.md`
with explicit justification. Compliance is reviewed at PR time by the assigned reviewer.

**Version**: 1.0.0 | **Ratified**: 2026-02-23 | **Last Amended**: 2026-02-23
