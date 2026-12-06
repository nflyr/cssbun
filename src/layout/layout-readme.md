<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Document current Layout source, public classes, variables, and known import mismatches.
///
-->

# Layout layer

Layout provides reusable CSS arrangements over the
[Utility layer](../utility/utility-readme.md). The current source is
stylesheet-based and has no JavaScript API.

Return to the [documentation index](../../docs/README.md) or open the
[demo guide](../../demo/README.md).

## Source entry and metadata

- [layout-base.css](./layout-base.css) is the existing common entry stylesheet;
  it imports Utility.
- [layouts.json](./layouts.json) groups layout names into `simple` and
  `composed` collections.

Import an intended concrete layout stylesheet directly:

```html
<link rel="stylesheet" href="/src/layout/grid-cluster.css" />
```

## Layouts

### Flex cluster

[flex-cluster.css](./flex-cluster.css) provides `.flex-cluster`:

- wraps direct children with Flex;
- uses `--flex-cluster--gap`, falling back to `1rem`;
- permits every direct child to grow.

Demo: [Flex cluster](../../demo/layout/2-flex-cluster.html).

### Grid cluster

[grid-cluster.css](./grid-cluster.css) provides `.grid-cluster`:

- creates an intrinsic auto-fitting Grid;
- uses `--cluster-gap`, falling back to `1rem`;
- uses `--cluster-min-width`, falling back to `20ch`, capped to the container
  width.

Demo: [Grid cluster](../../demo/layout/3-grid-cluster.html).

### Grid reel

[grid-reel.css](./grid-reel.css) provides:

- `.grid-reel` for a horizontal column grid using
  `--grid-reel--col-width`, and `--grid-reel--gap`;
- `.scroll-x` for inline overflow, overscroll containment, scroll snapping,
  and start alignment;
- `.scroll-x-animation` for a view-timeline scale and opacity animation;
- `.scroll-snap--center` and `.scroll-snap--end` for alignment overrides.

The animation uses modern scroll-driven animation features and may be ignored
by unsupported browsers.

Demo: [Grid reel](../../demo/layout/4-grid-reel.html).

### Main and sidebar

[main-and-sidebar.css](./main-and-sidebar.css) provides
`.main-and-sidebar`:

- `--gap`, `--main-width`, and `--sidebar-width` configure spacing and
  preferred child widths;
- the default places the main-width child first and the sidebar-width child
  second;
- `.bar--first` reverses that order.

The current repository does not include a demo that imports this source file;
the similarly named demo is inline-only.

## Composition boundary

Layout selectors arrange direct children. Visual theme, spacing, content
styling, and interactive behavior remain responsibilities of Base, Utility,
application CSS, or Components.

The promo-list and the main/sidebar behavior written directly inside demo
pages are experiments, not exported Layout APIs.

## Known limitations

- [layouts.json](./layouts.json) refers to `layout`, but the existing common
  file is named [layout-base.css](./layout-base.css).
- Each concrete layout stylesheet imports nonexistent `layout.css`; the
  common stylesheet is currently named `layout-base.css`.
- The Basic demo also requests `/src/layout/layout.css`, which does not exist.
- Inline comments in `grid-cluster.css` and `grid-reel.css` describe variable
  spellings that differ from the selectors actually implemented. This guide
  uses the implemented names.
- [Main and sidebar demo](../../demo/layout/21-main-and-sidebar.html) defines
  its own `.main-and-sidebar` rules and does not exercise
  [main-and-sidebar.css](./main-and-sidebar.css).

These discrepancies remain visible because correcting them would change
library behavior and belongs outside this documentation Feature.
