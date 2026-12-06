# cssbun

CSS bun(dle) is a opinionated codebase for CSS usage inside web projects.

AI agents usually have dificulty in keeping CSS organized and consistent across large web projects. This project aims to provide a structured and opinionated approach to managing CSS, making it easier for AI agents and developers alike to maintain clean and consistent styles.

The project offers a library with a default codebase and a set of rules, patterns, naming conventions and best practices for this CSS library.

The project uses [Bun](https://bun.com) to run javascript code and bundle distribution.

## Project structure and archtecture

Read [AGENTS.md](AGENTS.md).

## Tools

- Execute the:

   In development mode:

   ```sh
   bun run demo
   ```

- Validate the project typecheck and JSX configuration:

   ```sh
   bun run typecheck
   bun run validate-jsx
   ```

## Specification

The backbone of the css in this library builts around the following **layers**:

1. **Base**: This layer includes all the primitive definitions.

2. **Utility**: Provides utility classes for common styling patterns.

3. **Layout**: Provides layout-related classes and structures to organize content within the web project.

4. **Component**: This layer contains more complex components that may include javascript.

## Layer details

TODO - Provide detailed strategy for each layer.
