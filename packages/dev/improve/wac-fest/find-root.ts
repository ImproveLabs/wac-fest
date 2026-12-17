import { existsSync } from "node:fs";
import path from "node:path";

/**
 * The repository root at or above `from`: the nearest directory with a `wac.config.ts` (or `wac.config.json`) or a
 * `.git`, whichever comes first. A `.git` ends the search, so a checkout inside another (a submodule, a worktree)
 * is never read as part of the one around it. Undefined when there is neither.
 */
export function findRoot(from: string): string | undefined {
  for (let dir = path.resolve(from); ; dir = path.dirname(dir)) {
    if (
      ["wac.config.ts", "wac.config.json", ".git"].some((name) => existsSync(path.join(dir, name)))
    )
      return dir;
    if (path.dirname(dir) === dir) return undefined;
  }
}
