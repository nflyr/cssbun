<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Define the Component layer boundary and inventory its browser-facing assets.
///
-->

# Component layer

Components are independently consumed browser-facing resources. A component
may combine CSS, TypeScript, TSX, public types, browser behavior, and focused
tests.

Return to the [documentation index](../../docs/README.md).

## Boundary

Components may compose [Base](../base/base-readme.md),
[Utility](../utility/utility-readme.md), and
[Layout](../layout/layout-readme.md) resources, but they own:

- their component-prefixed selectors;
- their exported runtime and data contract;
- behavior and accessibility guarantees;
- focused browser tests under the component's own `tests/` directory;
- usage documentation and a representative demo where one exists.

Component selector and state naming must not be inferred from demo-only
classes.

## Browser and JSX policy

`@nflyr/js-vanilla` is the preferred package when a documented capability fits
without weakening compatibility, accessibility, security, readability,
testability, or the public contract. Automatic JSX is preferred for component
markup; native DOM APIs remain valid for events, focus, ARIA, and operations
without a clearer package helper.

JSX creates real DOM nodes and requires a browser `document`. Components using
it are not supported by plain server-side Bun evaluation.

See [ADR 001](../../docs/adr/adr-001-js-vanilla-adoption.md) and
[tsconfig.json](../../tsconfig.json).

## Current components

### Tree

The [Tree component guide](./tree/tree-readme.md) documents its public input
types, `buildTree` entry point, interaction model, styling, and update model.

- Public entry: [index.ts](./tree/index.ts)
- Implementation: [tree.tsx](./tree/tree.tsx)
- Styles: [tree.css](./tree/tree.css)
- Focused browser tests: [tests](./tree/tests/)
- Demo: [Tree demo](../../demo/component/tree/index.html)

The local server in [index.ts](../../index.ts) builds the source entry for
`/src/component/tree/tree.js`. There is currently no committed `dist/`
component package or additional component in the repository.
