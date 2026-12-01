#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const nyte = process.argv[2] ?? join(homedir(), "Developer/nyte");
const source = join(nyte, "packages/ui");
const target = join(import.meta.dirname, "../packages/nyte-ui");

const manifest = JSON.parse(await readFile(join(source, "package.json"), "utf8"));
const commit = execFileSync("git", ["-C", nyte, "rev-parse", "--short", "HEAD"]).toString().trim();
const version = JSON.parse(await readFile(join(nyte, "packages/cli/package.json"), "utf8")).version;

const exports = {};
for (const [path, entry] of Object.entries(manifest.exports)) {
  if (typeof entry === "object" && entry.default?.startsWith("./dist/")) {
    exports[path] = { types: entry.types, default: entry.default };
  }
}
exports["./ui.css"] = "./dist/ui.css";
exports["./tailwind.css"] = "./tailwind.css";

await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await cp(join(source, "dist"), join(target, "dist"), { recursive: true });
await cp(join(source, "src/styles/tailwind.css"), join(target, "tailwind.css"));
await cp(join(nyte, "LICENSE"), join(target, "LICENSE"));

await writeFile(
  join(target, "package.json"),
  `${JSON.stringify(
    {
      name: manifest.name,
      version: `${version}-vendored.${commit}`,
      private: true,
      description: `Compiled @nyte-ai/ui, vendored from nyte@${commit} by scripts/vendor-nyte-ui.mjs. Do not edit.`,
      license: "MIT",
      type: "module",
      sideEffects: ["*.css"],
      exports,
      dependencies: manifest.dependencies,
      peerDependencies: manifest.peerDependencies,
    },
    null,
    2,
  )}\n`,
);

console.log(`vendored ${manifest.name} from nyte@${commit} into packages/nyte-ui`);
