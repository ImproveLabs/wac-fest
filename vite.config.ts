import flatcap from "eslint-plugin-flatcap";
import { defineConfig } from "vite-plus";

/** `npm/` holds the published package (its manifest and build config) and `scripts/` one-off scripts, outside the Flatcap workspace. */
const notWorkspace = [".github/**", "npm/**", "scripts/**", "**/.tmp/**"];

export default defineConfig({
  fmt: {
    ignorePatterns: [...notWorkspace, "**/*.md"],
  },
  lint: {
    ...flatcap.configs.oxlint,
    ignorePatterns: notWorkspace,
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    tasks: {
      build: { command: "vp pack", cwd: "npm/wac-fest" },
      test: { command: "bun test", cwd: "packages/dev/improve/wac-fest" },
    },
  },
});
