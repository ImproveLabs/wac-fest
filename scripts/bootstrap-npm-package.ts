#!/usr/bin/env node
// One-time setup for the wac-fest npm package (run once, by hand, by someone logged in to npm).
//
// npm only lets you configure a trusted publisher for a package that already exists, and the Release workflow
// publishes through trusted publishing only. So this publishes a 0.0.0 placeholder, then registers
// .github/workflows/release.yml of ImproveLabs/wac-fest as the package's trusted publisher. Afterwards
// `git push origin main:production` publishes the real version.
//
//   node scripts/bootstrap-npm-package.ts
//   DRY_RUN=1 node scripts/bootstrap-npm-package.ts   # print the commands, change nothing
//
// Requires npm >= 11.5.1. Safe to run again: an existing package is not republished, and the trust step is repeated.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const name = "wac-fest";
const repository = "ImproveLabs/wac-fest";
const workflow = "release.yml";
const dryRun = Boolean(process.env.DRY_RUN);

function npm(args: string[]): void {
  console.log(`$ npm ${args.join(" ")}`);
  if (!dryRun) execFileSync("npm", args, { stdio: "inherit" });
}

const [major = 0, minor = 0, patch = 0] = execFileSync("npm", ["--version"], { encoding: "utf8" })
  .trim()
  .split(".")
  .map(Number);
if (!(major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1))))) {
  throw new Error(`npm >= 11.5.1 is required for \`npm trust\` (found ${major}.${minor}.${patch}).`);
}

let published = true;
try {
  execFileSync("npm", ["view", name, "version"], { stdio: "ignore" });
} catch {
  published = false;
}
if (published) {
  console.log(`${name} is already on npm; skipping the placeholder.`);
} else {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), `${name}-placeholder-`));
  try {
    const manifest = {
      name,
      version: "0.0.0",
      description: `Placeholder; the real package is published by the ${repository} Release workflow.`,
      license: "MIT",
      repository: { type: "git", url: `git+https://github.com/${repository}.git` },
      publishConfig: { access: "public" },
    };
    fs.writeFileSync(path.join(directory, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    fs.writeFileSync(path.join(directory, "README.md"), `# ${name}\n\nPlaceholder. See https://github.com/${repository}.\n`);
    npm(["publish", directory]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}
npm(["trust", "github", name, "--repo", repository, "--file", workflow, "--env", "npm", "--allow-publish", "--yes"]);
