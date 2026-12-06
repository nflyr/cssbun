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

### Component architecture

- Read [ADR 001](docs/adr/adr-001-js-vanilla-adoption.md) before implementing or modifying browser components.

- Prefer documented `@nflyr/js-vanilla` capabilities when suitable, while applying the ADR's explicit exception criteria.
