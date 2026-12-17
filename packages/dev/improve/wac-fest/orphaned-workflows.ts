import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { GENERATED_MARKER } from "#config";

const SOURCE_LINE = /^# Instead, modify (?<source>\S+)$/mu;

/**
 * Removes each generated workflow in `workflowsDir` whose source is gone: a YAML file with wac-fest's header
 * ({@link GENERATED_MARKER}) whose `# Instead, modify <source>` names a file that `root` no longer has. A merge or an old
 * branch can bring back the YAML of a deleted workflow, which GitHub would go on running. Files without the header are
 * written by hand and are left alone. Returns the names of the files removed.
 */
export function removeOrphanedWorkflows(root: string, workflowsDir: string): string[] {
  if (!existsSync(workflowsDir)) return [];
  const removed: string[] = [];
  for (const name of readdirSync(workflowsDir).sort()) {
    if (!/\.ya?ml$/u.test(name)) continue;
    const file = path.join(workflowsDir, name);
    const text = readFileSync(file, "utf8");
    if (!text.includes(GENERATED_MARKER)) continue;
    const source = SOURCE_LINE.exec(text)?.groups?.source;
    if (source === undefined || existsSync(path.resolve(root, source))) continue;
    rmSync(file);
    removed.push(name);
  }
  return removed;
}
