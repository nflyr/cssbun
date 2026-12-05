# Implementation handover: 001-001

## Outcome

Feature `001-001` delivers the `tree` component with a typed TypeScript builder, themeable CSS, an explorer-style demo, and browser-native focused tests.

The public entry point is:

```ts
import { buildTree } from "./src/component/tree/index.ts";
import type { TreeNode } from "./src/component/tree/index.ts";
```

The builder signature is:

```ts
buildTree(tree: TreeNode): HTMLElement
```

The returned element is a `ul` with ARIA tree semantics and can be attached with `appendChild`, `append`, or an equivalent DOM API.

## Client object contract

```ts
const tree: TreeNode = {
   type: "node",
   name: "Workspace",
   description: "The current project workspace.",
   children: [
      {
         type: "node",
         name: "Source",
         children: [
            {
               type: "link",
               name: "Open file",
               description: "Opens the selected source file.",
               href: "/src/file.ts",
            },
         ],
      },
      {
         type: "node",
         name: "Empty folder",
         children: [],
      },
      {
         type: "link",
         name: "Documentation",
         href: "https://example.com/docs",
         pop: true,
      },
      {
         type: "link",
         name: "Run action",
         fn: () => {
            console.log("Action executed");
         },
      },
   ],
};
```

- The root is always a node.
- Child order is preserved.
- A link contains exactly one of `href` or `fn`.
- Nodes and links may provide an optional `description` string.
- `pop` is available only to `href` links and produces `target="_blank"` plus `rel="noopener noreferrer"`.
- The source object is not mutated.
- Invalid JavaScript input produces a descriptive `TypeError`; cyclic data is rejected.

## Interaction and accessibility

- The root node starts expanded without a disclosure control and cannot be collapsed.
- Other non-empty nodes start collapsed and use inline SVG chevrons.
- Described rows show a hover-revealed circled-info SVG button at the right edge. Activating it displays the plain-text description; activating it again or pressing Escape closes it.
- Empty nodes use no SVG. They receive `css-tree__row--empty` so consumers can decorate them independently.
- The default empty-node decoration is muted italic text.
- Roving focus and synchronized ARIA state are provided.
- Arrow keys navigate and expand/contract visible tree items.
- Home and End focus the first and last visible item.
- Enter and Space activate links or toggle nodes.

## Styling

Import:

```html
<link rel="stylesheet" href="/src/component/tree/tree.css" />
```

The component-specific classes use the `css-` prefix. The main customization properties are:

- `--css-tree-indent`
- `--css-tree-row-height`
- `--css-tree-icon-size`
- `--css-tree-hover`
- `--css-tree-focus`
- `--css-tree-text`
- `--css-tree-empty-text`
- `--css-tree-tooltip-background`
- `--css-tree-tooltip-text`

## Update model

Expansion state changes inside the returned DOM. Names, links, functions, and tree structure have no public update method. Call `buildTree` again and replace the existing component when source content changes.

## Demonstration and tests

The demo server is started with:

```sh
bun run dev
```

The component demo is available at:

```text
http://localhost:8020/demo/component/tree/index.html
```

Focused browser tests are available at:

```text
http://localhost:8020/src/component/tree/tests/tree.browser.test.html
```

Validation completed:

- Targeted strict TypeScript check passed.
- Browser component bundle passed.
- Server bundle passed.
- Browser behavior suite passed: 8/8.
- Live demo expansion and callback activation passed.
- Empty-node class, computed muted italic style, and absence of an SVG were verified.

The repository-wide TypeScript check still reports unrelated pre-existing errors in `coco-check.ts` and `demo/base/color.mts`; the new component and server integration produce no targeted diagnostics.

**END**
