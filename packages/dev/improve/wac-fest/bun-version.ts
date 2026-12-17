import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * The Bun version of the `packageManager` field (`bun@1.4.5`) of `<root>/package.json`, so CI installs the Bun the
 * repository pins in one place. Throws when the field names another package manager or no exact version.
 */
export function bunVersion(root: string): string {
  const file = path.join(root, "package.json");
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- checked below
  const { packageManager } = JSON.parse(readFileSync(file, "utf8")) as { packageManager?: unknown };
  const match =
    typeof packageManager === "string" ? /^bun@(\d+\.\d+\.\d+)$/u.exec(packageManager) : null;
  if (match === null) {
    throw new Error(
      `${file}: expected "packageManager": "bun@<major>.<minor>.<patch>", found ${JSON.stringify(packageManager)}`,
    );
  }
  return match[1]!;
}
