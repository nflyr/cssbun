# Implementation handover: 003-001

## Outcome

Feature `003-001` replaces the incomplete project documentation with a
navigable, artifact-checked system for the current premature state of cssbun.
No CSS, component API, dependency, or demo behavior was changed.

## Documentation hierarchy

The [root README](../../README.md) is now the concise project entry point. It
links to the [documentation index](../README.md), layer guides, demo guidance,
commands, and architecture policy.

The documentation index defines:

- source artifacts as authoritative when prose disagrees with code;
- responsibilities for project, layer, component, demo, ADR, and Specification
  documents;
- `docs/adr/` as the architecture record location;
- `docs/spec/` as the immutable historical product record;
- the expectation that incomplete, experimental, and inconsistent artifacts
  remain explicitly identified.

## Layer and asset documentation

The following guides were created or rewritten from current source:

- [Base layer](../../src/base/base-readme.md)
- [Utility layer](../../src/utility/utility-readme.md)
- [Layout layer](../../src/layout/layout-readme.md)
- [Component layer](../../src/component/component-readme.md)
- [Tree component](../../src/component/tree/tree-readme.md)

The guides document actual selectors, properties, imports, exports, source
boundaries, and relationships instead of repeating the old placeholder
inventories. The Layout and Component layers now have their missing
layer-level navigation.

## Demo documentation

The [demo guide](../../demo/README.md) maps every current Base, Layout,
Component, home, prompt, and browser-test page to its source purpose.

It distinguishes representative examples from partial or inline-only
experiments, including:

- the non-populating Base color demo;
- the WIP color contrast module;
- the promo-list and main/sidebar pages that implement rules inline;
- the unlinked prompt UI prototype;
- missing `layout.css` imports while `layout-base.css` is the actual common
  source file.

## Known artifact discrepancies

The documentation records the following without changing behavior:

- `lh-s`, `lh-m`, `lh-l`, and `lh-xl` currently all use `--lh-xs`.
- `br-*` currently applies border style and width, not border radius.
- `oc-100` through `oc-950` currently all use `--color-050`.
- `layouts.json` names `layout`, but the common file is `layout-base.css`.
- Concrete layout stylesheets import nonexistent `layout.css`.
- The Basic demo requests nonexistent `/src/layout/layout.css`.
- The main/sidebar demo duplicates behavior inline instead of loading
  `main-and-sidebar.css`.

These remain implementation work for separate Features.

## Documentation validation

[validate-docs.ts](../../scripts/validate-docs.ts) is a repeatable Bun
validator:

```sh
bun run scripts/validate-docs.ts
```

It:

- traverses project Markdown outside generated and dependency directories;
- ignores fenced code templates;
- resolves relative links and repository-root browser paths;
- reports the resolved missing target for every broken local link;
- counts explicit `src/` and `demo/` artifact links.

## Validation results

Passed:

- 29 Markdown files and 105 local links validated.
- 77 explicit source/demo links resolved.
- Focused `bun check scripts/validate-docs.ts`.
- Existing production and development `@nflyr/js-vanilla` JSX validation.
- `git diff --check`.
- All documented demo HTML pages and the tree browser-test page returned HTTP
  200.
- `layout-base.css` returned HTTP 200.
- Selector and custom-property inventories were manually checked against
  Base, Utility, Layout, and tree artifacts.

The expected `/src/layout/layout.css` request returned HTTP 404 and is
recorded in the guides as a known discrepancy.

The repository-wide typecheck still reports the seven pre-existing errors in
`coco-check.ts` and `demo/base/color.mts`; this Feature adds no component or
application TypeScript errors.

## Continuing documentation

When the library progresses:

1. Update the closest layer or asset guide.
2. Update the demo catalogue if source or demonstration coverage changes.
3. Add navigation to the root README and `docs/README.md` when introducing a
   maintained guide.
4. Run the documentation validator before treating a documented path or link
   as valid.

**END** _(End-of-document personal mark)_
