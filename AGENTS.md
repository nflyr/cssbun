## Language settings

- All Devin configuration, skills, and general assistant setup should be in English.
- Users may prompt agents in English or Portuguese.
- All technical documentation produced by agents should be in English.
- All business-related documentation produced by agents should be in Portuguese (pt-PT).

## Agent delegation contract

- Keep architecture decisions, ambiguous requirements, security-sensitive work, destructive actions, and final acceptance with the main agent.
- Use lower-grade agents for bounded read-only research, code tracing, and documentation lookup.
- Do not use nested subagents or broad fan-out by default.
- Every delegated task must state the objective, constraints, acceptance criteria, and expected report format.

## Safety

- Do not modify secrets, credentials, Git configuration metadata, dependency files, or lock files.
- Do not commit, push, reset, clean, delete, or otherwise perform destructive operations unless the user explicitly approves the specific action.

## General coding rules

- When agents create or change code, they must always include a few comment lines at the top of the file, describing the general objective of the code and indicating the timestamp of the latest update, the agent, and the model being used. The comment prefix should be a triple marker appropriate to the language in question (`///`, `###`, `:::`, etc.). Example of a JavaScript header comment:

   ```javascript
   ///
   /// Updated: {yyyymmdd-hhmm}
   /// Agent/Model: {Agent} / {Model}
   /// {description of the general objective of the code and important remarks for agents to consider in future work}
   ///
   ```

- If agents create tests for code that lives in `{asset-folder}/`, the tests must always be located in `{asset-folder}/tests/`.

## Project

For general project goals, read the main `README.md`.

### General folder structure

- General documentation: `docs/`.
- Specifications: `docs/spec/`.
- Project specific architectural decisions: `docs/adr/`.
- Scripts and tools: `scripts/`.
- Product demonstration: `demo/`.
- Source code: `src/`.
- Build and Distribution: `dist/`.

### Architecture

- Read [ADR 001](docs/adr/adr-001-js-vanilla-adoption.md) before implementing or modifying browser components.

- Prefer documented `@nflyr/js-vanilla` capabilities when suitable, while applying the ADR's explicit exception criteria.

### Documentation

- Treat the current files under `src/`, `demo/`, `scripts/`, and the root build configuration as authoritative. Do not document behavior that exists only in comments, placeholders, or inline demo experiments.
- Before changing an asset, read `docs/README.md` and the closest layer or asset guide to understand its public boundary, relationships, demos, and known discrepancies.
- Whenever code changes, update the nearest affected guide in `src/` in the same change. Update selector, custom-property, import, export, route, source,
  and demo references to match the implemented behavior.
- Update `demo/README.md` whenever demo coverage, source mappings, example maturity, or known discrepancies change. Treat demos as usage evidence, not
  automatically as public API.
- When a new layer or independently consumed asset gets a maintained guide, link it from the root `README.md` and `docs/README.md`, and link the guide
  back to its source artifacts and relevant demos.
- Preserve explicit maturity notes and known limitations. Do not silently remove a discrepancy; resolve or revise it only when the underlying artifact
  changes.
- Record architecture policy in `docs/adr/` and preserve historical product decisions in `docs/spec/`. Do not rewrite completed Specifications or
  implementation handovers to make them describe later behavior.
- Keep documentation navigable and locally linked according to the hierarchy in `docs/README.md`: project overview, documentation index, layer or asset
  guides, demo guide, ADRs, and Specifications.
- After any affected documentation update, run:

   ```sh
   bun run scripts/validate-docs.ts
   ```

   Also review semantic accuracy against the changed source and demos; passing link validation does not verify selectors, ownership, exports, or demo/source
   correspondence.
