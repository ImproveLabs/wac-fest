import { defineConfig } from "vite-plus";

const source = "../../packages/dev/improve/wac-fest";

export default defineConfig({
  pack: {
    entry: { index: `${source}/+.ts`, cli: `${source}/_wac-fest.ts` },
    dts: true,
    format: "esm",
    platform: "node",
    target: "node22",
    // The workspace wrapper (@-/com.npmjs.citty-universal) is inlined; the packages it and the source re-export stay
    // dependencies.
    deps: { neverBundle: ["@github-actions-workflow-ts/cli", "@github-actions-workflow-ts/lib", "citty-universal"] },
  },
});
