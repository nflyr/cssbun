# ADR 001: Adopt @nflyr/js-vanilla as a preferred component resource

- **Status**: Accepted
- **Date**: 2026-12-06
- **Scope**: Browser-facing library components and their supporting development resources

## Context

**cssbun** components need consistent DOM construction and browser utilities while remaining framework-independent and distributable as ordinary ESM browser resources.

`@nflyr/js-vanilla` version 2.0.0 is already a runtime dependency. Its public surface includes:

- Automatic and classic JSX;
- DOM helpers;
- Utility functions;
- Logging;
- PubSub;
- Remote requests;
- IndexedDB access.

## Decision

`@nflyr/js-vanilla` is the preferred resource when it provides a documented capability that fits a cssbun component requirement.

Component implementations must use a suitable package API when that choice does not weaken:

- type safety or browser compatibility;
- accessibility and security;
- readability and maintainability;
- testability or diagnostic clarity;
- the established public component contract;
- the ESM browser distribution boundary.

In particular:

- New or refactored component markup must prefer the configured automatic JSX runtime.
- DOM operations must prefer the package's public `dom` helper when it maps directly.
- Other capabilities capabilities must be evaluated against the package before introducing a parallel local abstraction.

Package adoption is capability-based. It does not require consuming unrelated features solely to establish a dependency.

## Exceptions

Use native browser APIs or a small local implementation when:

- The installed package does not provide the required capability;
- The package would obscure event, focus, state, ARIA, or lifecycle behavior;
- The package version cannot guarantee the compatibility the component needs;
- A native API expresses the operation more clearly and safely.

An exception should remain local to the smallest necessary surface and should include a short rationale when its reason is not evident from the code.

## Validation and distribution consequences

JSX evaluation creates real browser DOM nodes and requires a `document`. Components that use JSX are browser-targeted resources and are not supported in a plain server-side Bun evaluation environment.

TypeScript must retain the automatic JSX configuration documented by Feature `002-001`. Browser bundles must resolve only supported `@nflyr/js-vanilla` exports through Bun's ESM build process.

## Consequences

### Benefits

- Component markup becomes more declarative and consistent;
- Browser utilities and future behavior reuse one documented dependency;
- Consumers retain framework independence and ordinary ESM output;
- Implementation reviews have an explicit criterion for choosing package APIs versus native or local code.

### Costs and risks

- Components become coupled to the package's documented public API and JSX runtime behavior;
- Major package changes require deliberate compatibility review;
- Runtime and type declarations must be available in distribution workflows.
- Package limitations may still require narrowly scoped exceptions.
