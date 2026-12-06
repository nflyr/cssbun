# Implementation handover: 002-002

## Outcome

Feature `002-002` establishes an accepted architecture policy for using
`@nflyr/js-vanilla` in cssbun browser components.

The authoritative decision is
[ADR 001](../adr/adr-001-js-vanilla-adoption.md).

## Policy summary

The package is a preferred resource, not a blanket replacement for browser
APIs. Components must use a documented package capability when it fits the
requirement without weakening type safety, compatibility, accessibility,
security, readability, testability, or the public API.

Supported use includes:

- automatic JSX DOM construction;
- public `dom` helpers;
- utility, logging, PubSub, remote, and IndexedDB APIs when they fit;
- package-root or documented subpath imports only.

## Exception summary

Native browser APIs or a small local implementation remain valid when:

- the package lacks the capability;
- its semantics are unsuitable;
- its use obscures event, focus, ARIA, or lifecycle logic;
- it weakens typing, security, compatibility, testability, or the public
  contract;
- clear native code provides a safer and more maintainable implementation.

The ADR includes the tree component as a concrete example: JSX constructs
markup while explicit keyboard, focus, event, and ARIA management may remain
native.

## Project integration

The decision is linked from both:

- the root `README.md` JSX guidance;
- `AGENTS.md` contributor guidance under Component architecture.

The ADR also records that:

- JSX evaluation requires browser `document`;
- imports must use supported package exports;
- changed source must type-check and build for the browser;
- production and development JSX runtime resolution must be validated when
  the compiler integration changes;
- component tests must remain within the asset folder's `tests/` directory.

## Validation

Documentation-only validation completed:

- `git diff --check` passed.
- The ADR exists at the expected project path.
- Both project guidance links resolve to the ADR.
- The planner contains `002-002` as the sole implementing Feature and retains
  `002-003` in scheduled order.

## Scope boundary

This Feature records policy only. It does not migrate existing components or
modify package dependencies. The approved migration of the tree component is
still represented by Feature `002-003`.
