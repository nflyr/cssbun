///
/// Updated: 20261206-1742
/// Agent/Model: Copilot SDK / MAI Code 2
/// Validate production and development automatic JSX bundles with js-vanilla.
///

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const projectRoot = resolve(import.meta.dir, "..");
const temporaryRoot = await mkdtemp(join(projectRoot, ".jsx-validation-"));

type RuntimeVariant = Readonly<{
   name: string;
   development: boolean;
   expectedInput: string;
}>;

const variants: readonly RuntimeVariant[] = [
   {
      name: "production",
      development: false,
      expectedInput: "jsx-runtime.js",
   },
   {
      name: "development",
      development: true,
      expectedInput: "jsx-dev-runtime.js",
   },
];

try {
   const projectConfig = Bun.JSON5.parse(
      await Bun.file(join(projectRoot, "tsconfig.json")).text(),
   ) as { compilerOptions?: Record<string, unknown> };
   if (
      projectConfig.compilerOptions?.jsx !== "react-jsx" ||
      projectConfig.compilerOptions.jsxImportSource !== "@nflyr/js-vanilla"
   ) {
      throw new Error("tsconfig.json must configure automatic @nflyr/js-vanilla JSX");
   }

   const entrypoint = join(temporaryRoot, "probe.tsx");
   await writeFile(
      entrypoint,
      'export const element = <button data-runtime="js-vanilla">Validate JSX</button>;\n',
   );

   for (const variant of variants) {
      const result = await Bun.build({
         entrypoints: [entrypoint],
         target: "browser",
         format: "esm",
         metafile: true,
         jsx: {
            runtime: "automatic",
            importSource: "@nflyr/js-vanilla",
            development: variant.development,
         },
      });

      if (!result.success || !result.metafile || !result.outputs[0]) {
         throw new AggregateError(
            result.logs,
            `Unable to build the ${variant.name} automatic JSX runtime`,
         );
      }

      const inputs = Object.keys(result.metafile.inputs);
      const runtimeInput = inputs.find((input) => input.endsWith(variant.expectedInput));
      if (!runtimeInput?.includes("@nflyr/js-vanilla")) {
         throw new Error(
            `${variant.name} JSX bundle did not resolve @nflyr/js-vanilla/${variant.expectedInput.replace(".js", "")}; inputs: ${inputs.join(", ")}`,
         );
      }

      const output = await result.outputs[0].text();
      if (!output.includes("Validate JSX")) {
         throw new Error(`${variant.name} JSX bundle did not contain the rendered source fixture`);
      }

      console.log(`${variant.name}: resolved ${runtimeInput}`);
   }
} finally {
   await rm(temporaryRoot, { recursive: true, force: true });
}
