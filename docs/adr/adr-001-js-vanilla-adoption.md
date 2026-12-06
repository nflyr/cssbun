# ADR 001: Adopt @nflyr/js-vanilla as a preferred component resource

- **Status**: Accepted
- **Date**: 2026-12-06
- **Scope**: Browser-facing library components and their supporting development resources

## Context

cssbun components need consistent DOM construction and browser utilities while
remaining framework-independent and distributable as ordinary ESM browser
resources. Before this decision, components assembled markup imperatively and
relied on local behavior even when a shared package capability could provide a
clearer implementation.

`@nflyr/js-vanilla` version 2.0.0 is already a runtime dependency. Its public
surface includes automatic and classic JSX, DOM helpers, utility functions,
logging, PubSub, remote requests, and IndexedDB access. The package's automatic
JSX runtime creates real DOM nodes rather than a virtual DOM and has exported
production and development entry points for Bun and TypeScript consumers.

The installed major version's public API documentation is the compatibility
reference. Internal package files, undeclared exports, and behavior not covered
by the public declarations or documentation are not supported integration
contracts.

## Decision

`@nflyr/js-vanilla` is the preferred resource when it provides a documented
capability that fits a cssbun component requirement.

Component implementations must use a suitable package API when that choice does
not weaken:

- type safety or browser compatibility;
- accessibility and security;
- readability and maintainability;
- testability or diagnostic clarity;
- the established public component contract;
- the ESM browser distribution boundary.

In particular:

- New or refactored component markup must prefer the configured automatic JSX
  runtime over repetitive imperative element construction.
- DOM operations must prefer the package's public `dom` helper when it maps
  directly to the intent and preserves the required semantics.
- Utility, logging, PubSub, remote, and storage capabilities must be evaluated
  against the package before introducing a parallel local abstraction.
- Imports must use the package root or a documented exported subpath. Source
  code must not depend on the package's internal `build/` files.

Package adoption is capability-based. It does not require consuming unrelated
features solely to establish a dependency.

## Exceptions

Use native browser APIs or a small local implementation when:

- the installed package does not provide the required capability;
- a documented package API has semantics unsuitable for the component;
- the package would obscure event, focus, state, ARIA, or lifecycle behavior;
- the package API conflicts with typing, browser support, security, or public
  API requirements;
- the package version cannot guarantee the compatibility the component needs;
- a native API expresses the operation more clearly and safely.

An exception should remain local to the smallest necessary surface and should
include a short rationale when its reason is not evident from the code.

For example, automatic JSX is preferred for constructing a tree's rows,
controls, labels, anchors, and inline SVG. Direct event listeners, focus
management, keyboard navigation, and ARIA state updates may remain native DOM
code when the package does not offer an equivalent public helper that preserves
their explicit behavior.

## Validation and distribution consequences

JSX evaluation creates real browser DOM nodes and requires a `document`.
Components that use JSX are browser-targeted resources and are not supported
in a plain server-side Bun evaluation environment.

TypeScript must retain the automatic JSX configuration documented by Feature
`002-001`. Browser bundles must resolve only supported `@nflyr/js-vanilla`
exports through Bun's ESM build process.

Changes covered by this decision must:

- pass focused strict type checking for the changed component and support code;
- build successfully with Bun for a browser target;
- validate both production and development JSX runtime resolution when JSX
  configuration changes;
- preserve focused browser tests and existing public component behavior;
- keep tests for code in an asset folder under that asset folder's `tests/`
  directory.

## Consequences

### Benefits

- Component markup becomes more declarative and consistent.
- Browser utilities and future behavior reuse one documented dependency.
- Consumers retain framework independence and ordinary ESM output.
- Implementation reviews have an explicit criterion for choosing package APIs
  versus native or local code.

### Costs and risks

- Components become coupled to the package's documented public API and JSX
  runtime behavior.
- Major package changes require deliberate compatibility review.
- Runtime and type declarations must be available in distribution workflows.
- Package limitations may still require narrowly scoped exceptions.

### Follow-up

Existing components may be migrated incrementally. A migration is required only
when covered by an approved Specification and must preserve the component's
public behavior and accessibility contract.
