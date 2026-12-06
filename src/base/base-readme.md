<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Document the Base layer from its current reset, theme, and selector artifacts.
///
-->

# Base layer

The Base layer owns browser normalization, theme values, primitive tokens, and
low-level classes. It is the foundation imported by Utility, Layout, and
Component styles.

Return to the [documentation index](../../docs/README.md) or compare the
[Base demo](../../demo/base/index.html).

## Files

- [base.css](./base.css) — public Base entry point. It imports `reset.css` and
  `theme.css`, then defines selectors.
- [reset.css](./reset.css) — box sizing, inherited form fonts, list reset,
  responsive media defaults, color-scheme declaration, and `code` styling.
- [theme.css](./theme.css) — root typography, sizing, spacing, palette, and
  light/dark color mapping.

Import the entry point:

```html
<link rel="stylesheet" href="/src/base/base.css" />
```

## Theme activation

Theme colors are remapped by `:root:has(#theme[data-theme="light"])` and
`:root:has(#theme[data-theme="dark"])`. Current demos therefore place this
marker on `body`:

```html
<body id="theme" data-theme="light">
```

This selector relies on modern `:has()` browser support. `--pallete-*` keeps
the fixed source scale, while `--color-*` is the active light or dark mapping.

## Custom properties

| Group | Properties |
| --- | --- |
| Fonts | `--font-sans`, `--font-serif`, `--font-mono`, `--font-base`, `--font-theme` |
| Type | `--fs-xs` through `--fs-xl`, `--fw-xs` through `--fw-xl`, `--lh-xs` through `--lh-xl` |
| Spacing | `--mx-s/m/l`, `--my-s/m/l`, `--px-s/m/l`, `--py-s/m/l` |
| Borders | `--bw-s/m/l`, `--br-s/m/l` |
| Outlines | `--ow-s/m/l`, `--oo-s/m/l` |
| Gaps | `--gap-s/m/l` |
| Colors | `--pallete-050` through `--pallete-950`, `--color-050` through `--color-950`, `--color-scale-sign` |

## Selectors

### Color and typography

| Family | Current selectors |
| --- | --- |
| Background | `.bg-050` through `.bg-950`, `.bg-transparent` |
| Text color | `.text-050` through `.text-950`, `.text-transparent` |
| Font family | `.font-sans`, `.font-serif`, `.font-mono`, `.font-base`, `.font-theme` |
| Font size | `.fs-xs`, `.fs-s`, `.fs-m`, `.fs-l`, `.fs-xl` |
| Font weight | `.fw-xs`, `.fw-s`, `.fw-m`, `.fw-l`, `.fw-xl` |
| Line height | `.lh-xs`, `.lh-s`, `.lh-m`, `.lh-l`, `.lh-xl` |

The implemented color steps are `050`, `100`, `200`, `300`, `400`, `500`, `600`,
`700`, `800`, `900`, and `950`.

### Spacing, border, and outline

Size suffixes are `s`, `m`, and `l`.

| Family | Selectors |
| --- | --- |
| Margin | `.m-*`, `.mx-*`, `.my-*` |
| Padding | `.p-*`, `.px-*`, `.py-*` |
| Border width | `.bw-*` |
| Border color | `.bc-050` through `.bc-950`, `.bc-transparent` |
| Outline width/offset | `.ow-*`, `.oo-*` |
| Outline color | `.oc-050` through `.oc-950`, `.oc-transparent` |
| Gap | `.gap-*` |

The source also contains `.br-s`, `.br-m`, and `.br-l`. Their current
implementation is listed under known limitations below.

### Display, position, and visual structure

| Family | Selectors |
| --- | --- |
| Display | `.inline`, `.inline-block`, `.block`, `.hidden` |
| Visibility | `.invisible` |
| Position | `.static`, `.relative`, `.absolute`, `.fixed`, `.sticky` |
| Stacking | `.z-index-1` through `.z-index-5`, `.isolate` |
| Aspect ratio | `.aspect-square`, `.aspect-video`, `.aspect-golden` |
| Overflow | `.overflow-auto`, `.overflow-hidden`, `.overflow-scroll`, `.overflow-clip` and `x`/`y` variants |

### Low-level Flex and Grid

- `.flex` enables `display: flex`.
- `.flex.column`, `.flex.justify-*`, `.flex.items-*`, and
  `.flex.content-*` provide currently implemented modifiers.
- `.flex-wrap`, `.flex-nowrap`, and `.flex--1` are standalone selectors.
- `.grid` enables `display: grid`; `.grid.auto-cols` creates intrinsic
  auto-fitting columns using `--min-panel-width`.

Higher-level reusable arrangements belong to the
[Layout layer](../layout/layout-readme.md), not to Base.

## Known limitations

These are current implementation facts, not intended guarantees:

- `.lh-s`, `.lh-m`, `.lh-l`, and `.lh-xl` all use `--lh-xs`.
- `.br-*` applies `border-style: solid` and `border-width` from a
  radius-named property; it does not apply `border-radius`.
- `.oc-100` through `.oc-950` all use `--color-050`.
- The Base demo is a partial color experiment and currently has no complete
  token coverage.

Changes to these behaviors belong in a separate implementation Feature.
