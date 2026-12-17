/**
 * A step's `run` script, written as a template literal that reads like the script itself:
 *
 * ```ts
 * run: sh`
 *   mkdir -p staged/\${{ matrix.id }}
 *   ./gradlew -PskipChecks \
 *     :lib:publish
 * `,
 * ```
 *
 * The text is taken raw, so `\` line continuations, `\n` in `printf` and regex escapes stay as written. Only the two
 * escapes a template literal forces are undone: `\${` (for GitHub's `${{ }}` and the shell's `${}`) and `` \` ``.
 * Interpolations (`${value}`) are inserted as they are. The first line, when blank, is dropped, the indentation
 * common to the other lines is removed, and the script ends with one newline, which the YAML writes as a `|` block.
 */
export function sh(strings: TemplateStringsArray, ...values: readonly unknown[]): string {
  const text = strings.raw
    .map(
      (raw, index) =>
        raw.replaceAll("\\${", "${").replaceAll("\\`", "`") +
        (index < values.length ? String(values[index]) : ""),
    )
    .join("");
  const lines = text
    .replace(/^[ \t]*\n/u, "")
    .replace(/\s+$/u, "")
    .split("\n");
  const indent = Math.min(
    ...lines.filter((line) => line.trim() !== "").map((line) => /^[ \t]*/u.exec(line)![0].length),
  );
  return `${lines.map((line) => (line.trim() === "" ? "" : line.slice(indent))).join("\n")}\n`;
}
