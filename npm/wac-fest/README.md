# wac-fest

> A collection of GitHub Actions workflow-as-code utilities, in the spirit of
> [type-fest](https://github.com/sindresorhus/type-fest).

Write GitHub Actions workflows in TypeScript with
[github-actions-workflow-ts](https://github.com/emmanuelnk/github-actions-workflow-ts), and generate their YAML on
every install. wac-fest holds the pieces you would otherwise copy between repositories: step helpers pinned in one
place, the config, and a generator that is safe in monorepos with worktrees and submodules.

## Install

```sh
bun add -d wac-fest @github-actions-workflow-ts/cli
```

```ts
// wac.config.ts
import { defineConfig } from "@github-actions-workflow-ts/cli";
import { wacConfig } from "wac-fest";

export default defineConfig(wacConfig);
```

```jsonc
// package.json
{ "scripts": { "postinstall": "wac-fest generate --warn-only" } }
```

## Write a workflow

```ts
// ci/ci.wac.ts
import { checkoutStep, defineWorkflow, installDependenciesStep, setupVitePlusStep } from "wac-fest";

export const ciWorkflow = defineWorkflow("ci", {
  name: "CI",
  on: { pull_request: {}, push: { branches: ["main"] } },
  jobs: {
    check: {
      "runs-on": "ubuntu-24.04",
      steps: [
        checkoutStep({ with: { submodules: true } }),
        setupVitePlusStep(),
        installDependenciesStep(),
        { name: "vp check", run: "vp check" },
      ],
    },
  },
});
```

`wac-fest generate` writes `.github/workflows/ci.yml`, headed by a DO-NOT-MODIFY comment that names `ci/ci.wac.ts`.

Every step helper returns a plain step object, so helpers and steps written inline mix freely. Its argument is merged
into the step: any field replaces the helper's, and `with` and `env` merge key by key.

## API

- `defineWorkflow(filename, workflow, options?)`: a workflow written as the object its YAML holds.
- Steps: `checkoutStep`, `setupVitePlusStep`, `installDependenciesStep`, `vpRunStep(task)`,
  `setupBunStep(version)`, `setupNodeStep(version)`, `setupJavaStep(version)`, `setupToolchainStep`,
  `uploadArtifactStep(name, path)`, `downloadArtifactStep(path, { name? })`, and the guards
  `requireCommitOnBranchStep(branch)`, `requireNpmTrustedPublishingStep()` and `requireGeneratedWorkflowsStep()`.
  `step(base, overrides)` builds your own with the same merging.
- `` sh`...` ``: a `run` script written as it reads. The text stays raw (`\` continuations, `\n`, regex escapes), only
  `\${` and `` \` `` are unescaped, and the common indentation is removed:

  ```ts
  run: sh`
    mkdir -p staged/\${{ matrix.id }}
    ./gradlew -PskipChecks \
      :lib:publish
  `,
  ```

- `ACTIONS`: the version of every action the helpers use.
- `wacConfig`: the shared `wac.config.ts`.
- `bunVersion(root)`: the Bun version of the root `packageManager`, for `setupBunStep`.
- `switchableRunsOn({ variable, value, selfHosted, hosted })`: a `runs-on` that a repository variable moves to a
  self-hosted runner, with no commit.
- `generateWorkflows({ root, sources?, exclude?, removeOrphans? })`, `findWorkflowSources(dir)`,
  `removeOrphanedWorkflows(root, dir)`, `findRoot(from)`: the generator, for your own CLI.

## CLI

```sh
wac-fest generate [--root <dir>] [--source <dir>]... [--check] [--warn-only]
```

It finds the repository root (the nearest `wac.config.ts` or `.git`), reads every `*.wac.ts` under it, and writes
their workflows. It skips `node_modules`, dot directories (`.claude/worktrees`) and nested checkouts (submodules,
worktrees). It also deletes generated workflows whose source is gone, so a deleted workflow does not come back
through a merge; YAML written by hand is never touched.

- `--check` fails when generating changed a workflow: for CI, when installs skip scripts.
- `--warn-only` warns instead of failing: for a `postinstall` hook, so a broken workflow source does not break
  installs.

The CLI runs under Node 22.18+ (type stripping) or Bun.

## License

MIT
