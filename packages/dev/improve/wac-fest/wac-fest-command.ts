import { defineCommand } from "@-/com.npmjs.citty-universal";
import { wacFestGenerate } from "#wac-fest";

const generateCommand = defineCommand({
  meta: {
    name: "generate",
    description: "Write .github/workflows/*.yml from the repository's *.wac.ts sources.",
  },
  args: {
    root: {
      type: "string",
      description: "The repository root (default: the nearest directory with wac.config.ts).",
    },
    source: {
      type: "string",
      description:
        "A directory searched for *.wac.ts, relative to the root; repeatable (default: the whole repository).",
    },
    check: {
      type: "boolean",
      description: "Fail when the generated workflows differ from the committed ones.",
    },
    "warn-only": { type: "boolean", description: "Warn instead of failing: for an install hook." },
  },
  run: async ({ args }) => {
    const source: unknown = args.source;
    await wacFestGenerate({
      root: args.root,
      sources: Array.isArray(source)
        ? source.map(String)
        : typeof source === "string"
          ? [source]
          : [],
      check: args.check === true,
      warnOnly: args["warn-only"] === true,
    });
  },
});

export const wacFestCommand = defineCommand({
  meta: {
    name: "wac-fest",
    description: "GitHub Actions workflows as code, for ImproveLabs repositories.",
  },
  subCommands: { generate: generateCommand },
});
