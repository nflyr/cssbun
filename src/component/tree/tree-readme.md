<!--
///
/// Updated: 20261206-1959
/// Agent/Model: Copilot SDK / configured model
/// Document the public tree API and its automatic JSX implementation boundary.
///
-->

# Tree component

The `tree` component renders a VS Code explorer-style navigator from a typed, ordered data object.

## Import

```ts
import { buildTree } from "./src/component/tree/index.ts";
import type { TreeNode } from "./src/component/tree/index.ts";
```

When using the repository demo server, the browser bundle is available at `/src/component/tree/tree.js` and the stylesheet at `/src/component/tree/tree.css`.

The browser bundle is implemented in `tree.tsx` with the automatic
`@nflyr/js-vanilla` JSX runtime. JSX evaluation creates real DOM nodes and
requires a browser `document`; direct server-side evaluation in plain Bun is
not supported.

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
- `pop` is valid only for links with `href`; pop-out links also receive `rel="noopener noreferrer"`.
- Names may contain spaces and are always rendered as text.
- Nodes and links may provide an optional `description`. Described rows reveal an SVG info button on hover at the row's right edge; activating it displays the plain-text description.
- The root node begins expanded and has no disclosure control.
- All other non-empty nodes begin collapsed.

## Update model

`buildTree` does not mutate the input and does not expose an update method. Expansion state changes locally in the returned DOM. To change names, links, or structure, call `buildTree` again and replace the previous element.

## Accessibility

The component exposes `tree`, `treeitem`, and `group` roles with roving focus. Arrow keys move and change disclosure state, Home and End move to the first and last visible items, and Enter or Space activates a link or toggles a node. Described-row info buttons are keyboard focusable; Enter or Space toggles the tooltip, while Escape or moving the mouse outside the row closes it when displayed.

## Styling

Import [tree.css](./tree.css). All component selectors use the `css-tree` family and colors, dimensions, indentation, and focus appearance can be changed with `--css-tree-*` custom properties.
