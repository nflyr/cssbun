<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Define the cssbun documentation hierarchy, source authority, and navigation map.
///
-->

# cssbun documentation

The project is premature. Documentation describes the repository as it exists
today, identifies experimental or inconsistent artifacts, and is expected to
change as the library matures.

Return to the [project overview](../README.md).

## Document authority

When prose and artifacts disagree:

1. Current files under `src/`, `demo/`, `scripts/`, and the root build
   configuration define what exists.
2. Accepted records under `docs/adr/` define architecture policy.
3. Specifications under `docs/spec/` preserve historical product decisions.
4. Layer, component, and demo guides explain the artifacts and known gaps.

Documentation must not claim support for behavior that exists only as inline
demo code, a comment, or a placeholder.

## Navigation

### Library layers

- [Base layer](../src/base/base-readme.md) — reset, theme, tokens, and
  low-level classes.
- [Utility layer](../src/utility/utility-readme.md) — small composition
  helpers over Base.
- [Layout layer](../src/layout/layout-readme.md) — flow and arrangement
  patterns over Utility.
- [Component layer](../src/component/component-readme.md) — component
  boundaries, Browser/JSX policy, and public assets.
  - [Tree component](../src/component/tree/tree-readme.md)

### Demonstrations

- [Demo guide](../demo/README.md) — local server, inventory, source mapping, and
  maturity notes.
- [Demo home](../demo/index.html)

### Architecture and history

- [ADR 001: Adopt `@nflyr/js-vanilla`](./adr/adr-001-js-vanilla-adoption.md)
- [Specifications and Features](./spec/)
- [Implementation planner](./spec/planner.json)

## Document locations

| Location | Purpose |
| --- | --- |
| `README.md` | Concise project entry point |
| `docs/README.md` | Documentation structure and navigation |
| `docs/adr/` | Accepted architecture decisions |
| `docs/spec/` | Immutable Specifications and implementation records |
| `src/*/*-readme.md` | Layer or asset-specific public guidance close to source |
| `demo/README.md` | Demo purpose, inventory, and experiment status |

## Maintenance rules

- Add a guide when a new layer or independently consumed asset appears.
- Link from the root README and this index to new maintained guidance.
- Link guides back to source artifacts and relevant demos.
- Keep examples aligned with selector, property, export, and route names in
  the repository.
- Record mismatches as known limitations until a separate implementation
  Feature changes the artifact.
- Treat demos as evidence of intended use, not automatically as public API.

## Validation

Run:

```sh
bun run scripts/validate-docs.ts
```

The validator checks relative local Markdown links and explicit source, demo,
script, and documentation paths found in Markdown. Semantic checks such as
selector ownership and demo/source correspondence still require review against
the files listed in the layer and demo guides.
