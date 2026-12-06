# Implementation handover: 002-003

## Outcome

Feature `002-003` migrates the `tree` component's markup construction to the
automatic `@nflyr/js-vanilla` JSX runtime while preserving its public API and
browser behavior.

The public entry point remains:

```ts
import { buildTree } from "./src/component/tree/index.ts";
import type { TreeNode } from "./src/component/tree/index.ts";
```

`buildTree(tree: TreeNode): HTMLElement` still returns a real `ul` element with
the established tree, row, link, action, tooltip, and disclosure DOM contract.

## Implementation

The implementation moved from `src/component/tree/tree.ts` to
`src/component/tree/tree.tsx` so Bun and TypeScript compile it with the
configured automatic JSX runtime.

JSX now constructs:

- the root tree and every item, row, label, control, link, button, and group;
- disclosure and information SVG elements and their SVG children;
- tooltip content;
- package event bindings and dynamic DOM-safe text content.

The package-root `dom.append` helper is used for attaching completed JSX nodes
where insertion is clearer than nested child construction. Explicit event,
focus, keyboard, ARIA-state, hidden-state, and query logic remains native
because the package does not provide clearer equivalents.

Two JSX runtime limitations are handled locally without changing the browser
contract:

- lowercase `tabindex` JSX attributes are used because they produce the valid
  HTML attribute name.
- SVG `viewBox` is assigned through the case-sensitive DOM attribute because
  the package's generic camel-case prop normalization would otherwise produce
  `view-box`.

The browser-targeted entry point in `src/component/tree/index.ts` continues to
resolve through the existing Bun build route. No dependency or lock-file
changes were required.

## Preserved behavior

The migration preserves:

- runtime input validation, cycle rejection, immutable input handling, and
  deterministic child order;
- root disclosure, collapsed branches, leaf and empty-node class hooks;
- safe literal rendering of names and descriptions;
- navigation, pop-out, and action links;
- accessible disclosure, tooltip, and ARIA state behavior;
- roving focus and Arrow, Home, End, Enter, and Space interactions;
- existing CSS class names, data attributes, custom properties, selectors, and
  the absence of a public update API.

Implementation-oriented usage documentation records the TSX source and
browser-only JSX evaluation boundary.

## Focused coverage

The existing browser suite remains under `src/component/tree/tests/` and now
also verifies that JSX creates:

- real HTML list elements;
- namespaced SVG elements and children;
- a case-correct SVG `viewBox`;
- disclosure controls outside the sequential tab order.

## Validation

Passed:

- focused strict type checking for the component entry point;
- production and development automatic JSX runtime validation;
- a production-style Bun browser bundle of the component;
- `git diff --check`;
- the browser suite at 10/10 tests;
- the live tree demo, including its action callback.

The repository-wide `bun run typecheck` still reports seven pre-existing
strictness errors in `coco-check.ts` and `demo/base/color.mts`. The migrated
component passes its focused strict check.

## Usage

The existing demo and usage model are unchanged. Start the server with:

```sh
bun run dev
```

Then open:

- `http://localhost:8020/demo/component/tree/index.html`
- `http://localhost:8020/src/component/tree/tests/tree.browser.test.html`

**END** _(End-of-document personal mark)_
