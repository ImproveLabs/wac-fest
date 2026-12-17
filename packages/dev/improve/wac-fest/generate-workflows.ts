import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import {
  DEFAULT_OUTPUT_PATH,
  getConfigAsync,
  importWorkflowFile,
  relativePath,
  resolveRootDir,
  writeWorkflowJSONToYamlFiles,
} from "@github-actions-workflow-ts/cli";
import { removeOrphanedWorkflows } from "#orphaned-workflows";

export interface GenerateWorkflowsOptions {
  /** The repository root: where `wac.config.ts` is, and the paths in the generated headers start. */
  root: string;
  /** The directories searched for `*.wac.ts`, absolute or relative to `root`. By default the whole repository. */
  sources?: readonly string[];
  /** Leaves out a source file for which this returns true, on top of what is always left out. */
  exclude?: (file: string) => boolean;
  /** Whether generated workflows whose source is gone are removed (see `removeOrphanedWorkflows`). Default true. */
  removeOrphans?: boolean;
}

export interface GeneratedWorkflows {
  /** How many workflow files were written. */
  written: number;
  /** The `*.wac.ts` files read, sorted. */
  sources: string[];
  /** The generated workflows removed because their source is gone. */
  removed: string[];
}

/**
 * The `*.wac.ts` files under `directory`, sorted. It leaves out `node_modules`, dot directories (`.git`,
 * `.claude/worktrees`) and any directory with a `.git` of its own: another checkout (a submodule, or a worktree
 * inside this one), whose sources are its own, and often older.
 */
export function findWorkflowSources(directory: string): string[] {
  const found: string[] = [];
  const visit = (dir: string, top: boolean): void => {
    if (!top && existsSync(path.join(dir, ".git"))) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(file, false);
      else if (entry.isFile() && entry.name.endsWith(".wac.ts")) found.push(file);
    }
  };
  visit(path.resolve(directory), true);
  return found.sort();
}

/**
 * Writes the workflows that the `*.wac.ts` files under `sources` export to YAML, as `gwf build` does, with the
 * repository's `wac.config.ts`; then removes the generated workflows whose source is gone. Runs in `root`, and
 * returns to the directory it was called from.
 */
export async function generateWorkflows({
  root,
  sources = ["."],
  exclude = () => false,
  removeOrphans = true,
}: GenerateWorkflowsOptions): Promise<GeneratedWorkflows> {
  const previous = process.cwd();
  process.chdir(root);
  try {
    const config = (await getConfigAsync()) ?? {};
    const rootDir = resolveRootDir(config);
    const files = [
      ...new Set(sources.flatMap((source) => findWorkflowSources(path.resolve(root, source)))),
    ]
      .filter((file) => !exclude(file))
      .sort();
    const createdDirectories = new Set<string>();
    let written = 0;
    for (const file of files) {
      const workflows = await importWorkflowFile(file);
      written += writeWorkflowJSONToYamlFiles(
        workflows,
        relativePath(file),
        config,
        rootDir,
        createdDirectories,
      );
    }
    const workflowsPath = config.outputPaths?.workflows;
    const workflowsDir = path.resolve(
      rootDir,
      (typeof workflowsPath === "string" ? workflowsPath : workflowsPath?.default) ??
        DEFAULT_OUTPUT_PATH,
    );
    const removed = removeOrphans ? removeOrphanedWorkflows(root, workflowsDir) : [];
    return { written, sources: files, removed };
  } finally {
    process.chdir(previous);
  }
}
