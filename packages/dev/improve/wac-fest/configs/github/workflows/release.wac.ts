import {
  checkoutStep,
  defineWorkflow,
  installDependenciesStep,
  requireCommitOnBranchStep,
  requireNpmTrustedPublishingStep,
  setupNodeStep,
  setupVitePlusStep,
  vpRunStep,
} from "@-/dev.improve.wac-fest";

/**
 * Publishes `wac-fest` to npm through trusted publishing (OIDC, no token) when `main` is pushed to `production`:
 * bump `npm/wac-fest/package.json` on `main`, push it, then `git push origin main:production`. A version already on
 * npm is skipped. The package's trusted publisher is this workflow file (see `scripts/bootstrap-npm-package.ts`).
 */
export const releaseWorkflow = defineWorkflow("release", {
  name: "Release",
  on: { push: { branches: ["production"] } },
  concurrency: { group: "release", "cancel-in-progress": false },
  jobs: {
    publish: {
      name: "Publish wac-fest",
      "runs-on": "ubuntu-24.04",
      environment: "npm",
      permissions: { contents: "write", "id-token": "write" },
      steps: [
        checkoutStep({ with: { "fetch-depth": 0 } }),
        requireCommitOnBranchStep("main"),
        setupNodeStep("26"),
        requireNpmTrustedPublishingStep(),
        setupVitePlusStep(),
        installDependenciesStep(),
        { name: "vp check", run: "vp check" },
        vpRunStep("test"),
        vpRunStep("build"),
        {
          name: "Publish unless this version is on npm",
          "working-directory": "npm/wac-fest",
          run: [
            "set -euo pipefail",
            `VERSION="$(node -p "require('./package.json').version")"`,
            `if npm view "wac-fest@$VERSION" version >/dev/null 2>&1; then`,
            `  echo "wac-fest@$VERSION is already on npm; nothing to publish."`,
            "  exit 0",
            "fi",
            "npm publish",
            `git tag "v$VERSION"`,
            `git push origin "v$VERSION"`,
            "",
          ].join("\n"),
        },
      ],
    },
  },
});
