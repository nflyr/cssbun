<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Document only the Utility selectors and composition helpers present in utility.css.
///
-->

# Utility layer

Utility provides small, reusable composition classes on top of the
[Base layer](../base/base-readme.md). It is imported by the Layout layer and by
the demo shell.

Return to the [documentation index](../../docs/README.md).

## Import

[utility.css](./utility.css) imports `../base/base.css`, so importing Utility
also makes Base reset, theme properties, and Base selectors available.

```html
<link rel="stylesheet" href="/src/utility/utility.css" />
```

## Local custom properties

| Property | Default |
| --- | --- |
| `--block-gap-s` | `0.3rem` |
| `--block-gap-m` | `0.8rem` |
| `--block-gap-l` | `1.6rem` |

## Selectors

| Selector | Current behavior |
| --- | --- |
| `.block-center` | Sets `margin: auto` |
| `.text-start` | Sets `text-align: start` |
| `.text-end` | Sets `text-align: end` |
| `.text-center` | Sets `text-align: center` |
| `.text-justify` | Sets `text-align: justify` |
| `.block-gap-s` | Adds top margin between direct siblings |
| `.block-gap`, `.block-gap-m` | Adds medium top margin between direct siblings |
| `.block-gap-l` | Adds large top margin between direct siblings |
| `.text-underline` | Adds underline decoration |
| `.text-strike` | Adds line-through decoration |

`block-gap-*` selects only adjacent direct children. It does not add outer
padding or affect arbitrary descendants.

## Boundary

Display, visibility, position, stacking, aspect ratio, overflow, Flex, and Grid
primitives are implemented in the [Base layer](../base/base-readme.md), not in
the current Utility stylesheet. Reusable arrangements with their own
structure belong to the [Layout layer](../layout/layout-readme.md).

There are currently no Utility-layer browser tests or dedicated demo pages.
