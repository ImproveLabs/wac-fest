import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_OUTPUT_PATH } from "@github-actions-workflow-ts/cli";
import { findRoot } from "#find-root";
import { generateWorkflows } from "#generate-workflows";

export interface WacFestGenerateOptions {
  /** The repository root; found from the working directory when undefined (see `findRoot`). */
  root: string | undefined;
  /** The directories searched for `*.wac.ts`, relative to the root. The whole repository when empty. */
  sources: string[];
  /** Fail, instead of only writing, when the generated workflows differ from the committed ones. */
  check: boolean;
  /** Warn instead of failing when the workflows cannot be generated: for an install hook. */
  warnOnly: boolean;
}

/** Writes the workflows of the repository's `*.wac.ts` sources; with `check`, fails when that changed a file. */
export async function wacFestGenerate({
  root: rootOption,
  sources,
  check,
  warnOnly,
}: WacFestGenerateOptions): Promise<void> {
  const root = rootOption === undefined ? findRoot(process.cwd()) : path.resolve(rootOption);
  if (root === undefined) {
    fail("no wac.config.ts or .git above the working directory; pass --root", warnOnly);
    return;
  }
  const workflowsDir = path.join(root, DEFAULT_OUTPUT_PATH);
  const before = snapshot(workflowsDir);
  try {
    const result = await generateWorkflows({
      root,
      sources: sources.length === 0 ? ["."] : sources,
    });
    process.stdout.write(
      `[wac-fest] generated ${result.written} workflow file(s) from ${result.sources.length} source(s)\n`,
    );
    for (const name of result.removed)
      process.stdout.write(`[wac-fest] removed ${name}: its source is gone\n`);
  } catch (error) {
    fail(error instanceof Error ? (error.stack ?? error.message) : String(error), warnOnly);
    return;
  }
  if (!check) return;
  const after = snapshot(workflowsDir);
  const changed = [...new Set([...before.keys(), ...after.keys()])].filter(
    (name) => before.get(name) !== after.get(name),
  );
  if (changed.length > 0) {
    fail(
      `the generated workflows were out of date: ${changed.sort().join(", ")}. Run \`wac-fest generate\` and commit the result.`,
      false,
    );
  }
}

function snapshot(dir: string): Map<string, string> {
  if (!existsSync(dir)) return new Map();
  return new Map(
    readdirSync(dir)
      .filter((name) => /\.ya?ml$/u.test(name))
      .map((name) => [name, readFileSync(path.join(dir, name), "utf8")]),
  );
}

function fail(message: string, warnOnly: boolean): void {
  if (warnOnly) {
    process.stderr.write(`[wac-fest] warning: workflows not generated: ${message}\n`);
    return;
  }
  process.stderr.write(`[wac-fest] ${message}\n`);
  process.exitCode = 1;
}
