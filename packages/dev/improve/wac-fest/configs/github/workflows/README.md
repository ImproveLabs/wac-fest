# @-/dev.improve.wac-fest.configs.github.workflows

wac-fest's own GitHub Actions workflows, written with wac-fest: `ci.wac.ts` (checks, tests and builds every pull
request and push to `main`) and `release.wac.ts` (publishes `wac-fest` to npm when `main` is pushed to `production`).

`vp install` writes them to `.github/workflows/` (the root `postinstall` runs `wac-fest generate`); CI fails when the
committed YAML is out of date. Never edit the YAML by hand.
