# wac-fest

GitHub Actions workflows as code, shared across ImproveLabs repositories: the [`wac-fest`](npm/wac-fest/README.md)
npm package.

A [Flatcap](https://github.com/leonsilicon/flatcap) workspace with Vite+:

- `packages/dev/improve/wac-fest/`: the source (`@-/dev.improve.wac-fest`), with its tests.
- `packages/dev/improve/wac-fest/configs/github/workflows/`: this repository's own workflows, written with wac-fest.
- `npm/wac-fest/`: the published package, built from the source by `vp run build`.

```sh
vp install      # also regenerates .github/workflows
vp check
vp run test
vp run build
```

## Releasing

Bump the version in `npm/wac-fest/package.json` in a commit on `main`, push it, then push `main` to `production`
(`git push origin main:production`). The Release workflow checks, tests and builds, publishes to npm with trusted
publishing (no npm token), and tags the commit `v<version>`. A version already on npm is skipped.

**First release only:** npm can only trust a workflow for a package that exists, so run
`node scripts/bootstrap-npm-package.ts` once, logged in to npm, to publish a 0.0.0 placeholder and register the
Release workflow as its trusted publisher.
