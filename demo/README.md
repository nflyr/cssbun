<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Catalogue demos, map them to source artifacts, and mark representative versus experimental pages.
///
-->

# cssbun demos

Demos are browser examples and experiments used during library development.
They are not all representative public APIs. A demo with inline CSS documents
only that experiment until the behavior is moved into a layer source file.

Return to the [documentation index](../docs/README.md).

## Run the server

From the repository root:

```sh
bun run demo
```

Open `http://localhost:8020/demo/index.html`. The command starts
[index.ts](../index.ts), serves `demo/` and `src/`, and compiles the TypeScript
browser modules requested by the demos with Bun's automatic JSX runtime.

Watch mode is available with:

```sh
bun run dev
```

## Demo inventory

| Demo | Purpose and mapped source | Status |
| --- | --- | --- |
| [Home](./index.html) | Navigates to listed Base, Utility, and Layout experiments; uses [index.css](./index.css) and [index.tsx](./index.tsx) | Representative navigation shell, but its menu targets are incomplete |
| [Base layer](./base/index.html) | Intended to show Base color and theme selectors from [base.css](../src/base/base.css); also imports Grid cluster | Partial WIP |
| [Tree component](./component/tree/index.html) | Exercises the public tree API, styles, links, actions, disclosure, and tooltips | Representative component demo |
| [Basic layout](./layout/1-basic.html) | Shows natural flow plus Utility's block gap; requests a currently nonexistent Layout file | Partial |
| [Flex cluster](./layout/2-flex-cluster.html) | Exercises [flex-cluster.css](../src/layout/flex-cluster.css) | Representative class usage, with a broken internal base import |
| [Grid cluster](./layout/3-grid-cluster.html) | Exercises [grid-cluster.css](../src/layout/grid-cluster.css) | Representative class usage, with a broken internal base import |
| [Grid reel](./layout/4-grid-reel.html) | Exercises [grid-reel.css](../src/layout/grid-reel.css), scroll snapping, and view-timeline animation | Representative class usage, with a broken internal base import and browser-feature dependence |
| [Promo list](./layout/5-promo-list.html) | Container-query card-list experiment defined entirely in page-local CSS | Experimental, inline-only |
| [Main and sidebar](./layout/21-main-and-sidebar.html) | Page-local main/sidebar experiment; it does not import the source Layout file | Experimental, inline-only |
| [Prompt UI](./prompt.html) | Standalone UI experiment with inline HTML, CSS, and JavaScript | Experimental, unlinked, not a cssbun layer resource |

The server also hosts the focused
[tree browser test page](../src/component/tree/tests/tree.browser.test.html).

## Source mappings and boundaries

- The [Base guide](../src/base/base-readme.md) maps primitive source and
  documents the partial state of the Base demo.
- The [Utility guide](../src/utility/utility-readme.md) documents the helpers
  used by the demo shell.
- The [Layout guide](../src/layout/layout-readme.md) identifies which pages use
  exported Layout styles and which duplicate behavior inline.
- The [Component guide](../src/component/component-readme.md) links the only
  current component and its tests.

Do not treat classes written only in demo `<style>` elements as library
selectors. When an experiment becomes reusable, a separate implementation
Feature must move it to the appropriate layer and add durable tests or
validation.

## Current limitations

- Several source layout stylesheets and the Basic demo import
  `src/layout/layout.css`, but the actual common file is
  [layout-base.css](../src/layout/layout-base.css).
- The Base demo's outer `load` callback only defines an inner `load` function,
  so it does not currently populate its color maps.
- [color.mts](./base/color.mts) is explicitly marked WIP and has known strict
  TypeScript errors.
- The promo-list and main/sidebar demos do not exercise exported Layout
  styles.
- The home page does not currently link the Base or prompt experiments.

These notes preserve an accurate record of the premature state without
changing CSS or JavaScript behavior.
