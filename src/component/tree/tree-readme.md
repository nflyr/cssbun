<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Document the maintained tree component API, behavior, browser bundle, and related artifacts.
///
-->

# Tree component

The `tree` component renders a VS Code explorer-style navigator from a typed,
ordered data object. Return to the [Component layer](../component-readme.md).

## Artifacts

- Public entry: [index.ts](./index.ts)
- TSX implementation: [tree.tsx](./tree.tsx)
- Stylesheet: [tree.css](./tree.css)
- Browser tests: [tests](./tests/)
- Demo: [Tree demo](../../../demo/component/tree/index.html)

## Import

From the project root:

```ts
import { buildTree } from "./src/component/tree/index.ts";
import type { TreeNode } from "./src/component/tree/index.ts";
```

When using the repository demo server, the browser bundle is served as
`/src/component/tree/tree.js` and the stylesheet as
`/src/component/tree/tree.css`.

The browser bundle is implemented in TSX with the automatic
`@nflyr/js-vanilla` JSX runtime. JSX creates real DOM nodes and requires a
browser `document`; direct evaluation in plain server-side Bun is not
supported.

## Public signature

```ts
buildTree(tree: TreeNode): HTMLElement
```

The public entry also exports `TreeElement`, `TreeLink`, and `TreeNode`.

## Input

```ts
const tree: TreeNode = {
   type: "node",
   name: "Workspace",
   description: "The current project workspace.",
   children: [
      {
         type: "node",
         name: "Source files",
         children: [
            {
               type: "link",
               name: "Open main",
               description: "Opens the application entry point.",
               href: "/src/main.ts",
            },
         ],
      },
      {
         type: "link",
         name: "Open documentation",
         href: "https://example.com/docs",
         pop: true,
      },
      {
         type: "link",
         name: "Run action",
         fn: (event) => {
            console.log("Action activated", event);
         },
      },
   ],
};

document.querySelector("#navigation")?.appendChild(buildTree(tree));
```

- The root is always a `node`.
- Every element has a `type` and `name`.
- A node has an ordered `children` array containing nodes and/or links.
- A link contains exactly one of `href` or `fn`.
- `pop` is valid only for links with `href`; pop-out links receive
  `target="_blank"` and `rel="noopener noreferrer"`.
- Names and descriptions are rendered as text, never interpreted as markup.
- The root begins expanded without a disclosure control.
- Other non-empty nodes begin collapsed; empty nodes are styled as leaves.

Runtime validation rejects malformed elements and cycles. The builder does not
mutate the supplied data.

## Update model

Expansion state changes locally in the returned DOM. `buildTree` does not
provide a public update method. To change structure or content, build another
tree and replace the previous element.

## Accessibility and interaction

The component exposes `tree`, `treeitem`, and `group` roles with roving focus.
Arrow keys navigate and change disclosure, Home and End move to the first and
last visible items, and Enter or Space activates a link or toggles a node.

Descriptions use keyboard-focusable information buttons and tooltips. Enter or
Space toggles a tooltip; Escape closes it, and moving the pointer outside the
row closes an open tooltip.

## Styling

Import [tree.css](./tree.css). Component selectors use the `css-tree` family.
The main custom properties are:

- `--css-tree-indent`
- `--css-tree-row-height`
- `--css-tree-icon-size`
- `--css-tree-hover`
- `--css-tree-focus`
- `--css-tree-text`
- `--css-tree-empty-text`
- `--css-tree-tooltip-background`
- `--css-tree-tooltip-text`
- `--css-tree-info-opacity`

The stylesheet includes reduced-motion handling for disclosure and information
icons.
