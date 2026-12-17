# @-/dev.improve.wac-fest

The source of the [`wac-fest`](../../../../npm/wac-fest/README.md) npm package: GitHub Actions workflows as code
for [github-actions-workflow-ts](https://github.com/emmanuelnk/github-actions-workflow-ts), the pieces ImproveLabs
repositories share.

| Module                  | What it holds                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `define-workflow.ts`    | `defineWorkflow`: a workflow written as the object its YAML holds                                    |
| `steps.ts`              | Step helpers (checkout, Vite+, Bun, Node, Java, artifacts, release guards), plain objects            |
| `sh.ts`                 | `` sh`...` ``: a `run` script as it reads, raw but for `\${` and `` \` ``, dedented                 |
| `actions.ts`            | `ACTIONS`: the version every helper pins, in one place                                               |
| `config.ts`             | `wacConfig`: the shared `wac.config.ts` (DO-NOT-MODIFY header naming the source, no wrapping)       |
| `runners.ts`            | `switchableRunsOn`: a `runs-on` a repository variable moves to a self-hosted runner                  |
| `bun-version.ts`        | `bunVersion`: the Bun of the root `packageManager`                                                   |
| `generate-workflows.ts` | `generateWorkflows`: writes the YAML of every `*.wac.ts` in a repository, skipping nested checkouts  |
| `orphaned-workflows.ts` | `removeOrphanedWorkflows`: deletes generated YAML whose source is gone                               |
| `_wac-fest.ts`          | The `wac-fest generate [--check] [--warn-only] [--root] [--source]` CLI                              |

`vp run test` runs the tests in `__tests__/`; `vp run build` builds the npm package from this source.
