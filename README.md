<!--
///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Introduce cssbun and route readers to maintained layer, demo, and project documentation.
///
-->

# cssbun

cssbun is a premature, opinionated CSS and browser-component library. It is
designed to keep reusable styling organized into explicit layers while its
tokens, layouts, components, naming, and distribution model continue to evolve.

The repository currently contains source examples and a local Bun demo server.
It is not yet presented as a stable published package.

## Start here

- [Documentation index](docs/README.md)
- [Demo guide](demo/README.md)
- [Architecture decisions](docs/adr/adr-001-js-vanilla-adoption.md)
- [Contributor guidance](AGENTS.md)

## Library layers

| Layer | Responsibility | Guide |
| --- | --- | --- |
| Base | Reset, theme properties, primitive tokens, and low-level selectors | [Base layer](src/base/base-readme.md) |
| Utility | Small reusable composition helpers | [Utility layer](src/utility/utility-readme.md) |
| Layout | Reusable flow and arrangement patterns | [Layout layer](src/layout/layout-readme.md) |
| Component | Styled browser resources that may include TypeScript and behavior | [Component layer](src/component/component-readme.md) |

The layers are intended to compose from bottom to top:

```text
Base -> Utility -> Layout
                 -> Component
```

The [documentation index](docs/README.md) defines document authority and
maintenance conventions. Current source is authoritative over prose; known
implementation discrepancies are documented rather than described as supported
behavior.

## Development

Start the local demo server:

```sh
bun run demo
```

Open `http://localhost:8020/demo/index.html`. The server compiles and serves the
TypeScript/TSX browser modules required by the demos.

For watch mode:

```sh
bun run dev
```

Validate project resources:

```sh
bun run typecheck
bun run validate-jsx
bun run scripts/validate-docs.ts
```

`typecheck` currently reports known strictness errors in the color-contrast
experiment under `demo/`. See the [demo guide](demo/README.md) for its current
status.

## Project structure

```text
docs/       General documentation, architecture decisions, and Specifications
demo/       Browser examples and experiments
scripts/    Development and validation tools
src/        Base, Utility, Layout, and Component source
dist/       Reserved distribution location; no committed distribution exists yet
```

## Component architecture

Browser components prefer suitable documented capabilities from
`@nflyr/js-vanilla`, including its automatic JSX runtime. JSX evaluates to real
DOM nodes and requires a browser `document`; plain server-side Bun evaluation
is not a component runtime. See [ADR 001](docs/adr/adr-001-js-vanilla-adoption.md)
and the [Component layer guide](src/component/component-readme.md).
