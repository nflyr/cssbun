///
/// Updated: 20261206-2220
/// Agent/Model: Copilot SDK / configured model
/// Validate local Markdown links and explicitly linked source and demo artifacts.
///

import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";

const projectRoot = resolve(import.meta.dir, "..");
const ignoredDirectories = new Set([".git", "dist", "node_modules"]);
const markdownLinkPattern = /!?\[[^\]]*]\(([^)]+)\)/g;
const protocolPattern = /^[a-z][a-z\d+.-]*:/i;

type BrokenLink = Readonly<{
   source: string;
   target: string;
   resolved: string;
}>;

function removeFencedCode(content: string): string {
   const lines = content.split("\n");
   let fence: string | undefined;

   return lines
      .map((line) => {
         const fenceMatch = line.match(/^\s*(```+|~~~+)/)?.[1];
         if (fenceMatch) {
            if (fence === undefined) fence = fenceMatch;
            else if (fenceMatch.startsWith(fence[0] as string)) fence = undefined;
            return "";
         }
         return fence === undefined ? line : "";
      })
      .join("\n");
}

async function findMarkdownFiles(directory: string): Promise<string[]> {
   const entries = await readdir(directory, { withFileTypes: true });
   const files: string[] = [];

   for (const entry of entries) {
      if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;

      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) {
         files.push(...(await findMarkdownFiles(path)));
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
         files.push(path);
      }
   }

   return files;
}

function readLinkTarget(rawTarget: string): string {
   const trimmed = rawTarget.trim();
   if (trimmed.startsWith("<")) {
      const closingBracket = trimmed.indexOf(">");
      return closingBracket === -1 ? trimmed : trimmed.slice(1, closingBracket);
   }

   const titleStart = trimmed.search(/\s+["']/);
   return titleStart === -1 ? trimmed : trimmed.slice(0, titleStart);
}

function isRepositoryArtifact(path: string): boolean {
   const relativePath = relative(projectRoot, path).split(sep).join("/");
   return (
      relativePath.startsWith("src/") ||
      relativePath === "src" ||
      relativePath.startsWith("demo/") ||
      relativePath === "demo"
   );
}

const markdownFiles = (await findMarkdownFiles(projectRoot)).sort();
const brokenLinks: BrokenLink[] = [];
let localLinkCount = 0;
let artifactLinkCount = 0;

for (const markdownFile of markdownFiles) {
   const content = removeFencedCode(await Bun.file(markdownFile).text());
   for (const match of content.matchAll(markdownLinkPattern)) {
      const rawTarget = match[1];
      if (rawTarget === undefined) continue;

      const target = readLinkTarget(rawTarget);
      if (
         target.length === 0 ||
         target.startsWith("#") ||
         protocolPattern.test(target) ||
         target.startsWith("//")
      ) {
         continue;
      }

      const withoutFragment = target.split("#", 1)[0]?.split("?", 1)[0] ?? "";
      if (withoutFragment.length === 0) continue;

      let decodedTarget: string;
      try {
         decodedTarget = decodeURI(withoutFragment);
      } catch (error) {
         brokenLinks.push({
            source: relative(projectRoot, markdownFile),
            target,
            resolved: `invalid URI encoding: ${error instanceof Error ? error.message : String(error)}`,
         });
         continue;
      }

      const resolved = decodedTarget.startsWith("/")
         ? resolve(projectRoot, `.${decodedTarget}`)
         : resolve(dirname(markdownFile), decodedTarget);
      localLinkCount += 1;
      if (isRepositoryArtifact(resolved)) artifactLinkCount += 1;

      if (!existsSync(resolved)) {
         brokenLinks.push({
            source: relative(projectRoot, markdownFile),
            target,
            resolved: relative(projectRoot, resolved),
         });
      }
   }
}

if (brokenLinks.length > 0) {
   console.error(`Found ${brokenLinks.length} broken local Markdown link(s):`);
   for (const link of brokenLinks) {
      console.error(`- ${link.source}: ${link.target} -> ${link.resolved}`);
   }
   process.exitCode = 1;
} else {
   console.log(
      `Validated ${markdownFiles.length} Markdown files, ${localLinkCount} local links, and ${artifactLinkCount} source/demo links.`,
   );
}
