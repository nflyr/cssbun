# Implementation handover: 002-001

## Outcome

Feature `002-001` configures cssbun's browser build and TypeScript project to use
the automatic JSX runtime supplied by `@nflyr/js-vanilla` version 2.0.0.

The TypeScript JSX source is:

```text
@nflyr/js-vanilla
```

It resolves through the package exports to:

- `@nflyr/js-vanilla/jsx-runtime` for production transforms.
- `@nflyr/js-vanilla/jsx-dev-runtime` for development transforms.

No React dependency or project-local JSX runtime is required.

## Implementation

The project-level TypeScript configuration selects `jsx: "react-jsx"` and
`jsxImportSource: "@nflyr/js-vanilla"`.

The existing `Bun.build` browser resource in `index.ts` explicitly selects the
same automatic runtime and enables the development runtime only when
`NODE_ENV=development`. Its normal environment therefore resolves the
production runtime.

The `@nflyr/js-vanilla` dependency and lock state were already present and were
not modified by this Feature.

## Browser runtime boundary

Automatic JSX creates real DOM nodes. JSX code must be built for a browser
target and evaluated in an environment that provides `document`. Evaluating
these components in a plain server-side Bun process is not supported.

## Validation

Run the focused runtime validation with:

```sh
bun run scripts/validate-jsx.ts
```

The script:

1. Confirms the project TypeScript JSX settings.
2. Builds an in-memory TSX fixture for a browser ESM target.
3. Verifies production resolution to `jsx-runtime.js`.
4. Verifies development resolution to `jsx-dev-runtime.js`.
5. Removes its temporary fixture directory.

The following checks passed:

- Production and development JSX runtime validation.
- Focused `bun check` for `index.ts` and `scripts/validate-jsx.ts`.
- `git diff --check`.
- End-to-end demo page and tree browser-bundle requests through `bun run start`.

The full project typecheck still reports pre-existing strictness errors in
`coco-check.ts` and `demo/base/color.mts`; the files changed by this Feature
pass focused type checking.

## Usage

The project can now compile TSX/JSX browser component sources with automatic
DOM creation:

```tsx
function Example() {
   return <button>Action</button>;
}

document.querySelector("#app")?.replaceChildren(<Example />);
```

Use `NODE_ENV=development` when a development JSX build is explicitly
required. Browser builds otherwise use the production runtime.
