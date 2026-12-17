import type { GeneratedWorkflowTypes } from "@github-actions-workflow-ts/lib";
import { ACTIONS } from "#actions";

/**
 * A step as the workflow's YAML holds it. Every step helper returns one, so helpers and steps written inline mix in
 * a job's `steps`. Any field of a helper's `overrides` replaces the helper's; `with` and `env` merge key by key.
 */
export type StepProps = GeneratedWorkflowTypes.Step;

/** A step from `base` and `overrides`: the fields of `overrides` win, and `with` and `env` merge key by key. */
export function step(base: StepProps, overrides: Partial<StepProps> = {}): StepProps {
  const merged: Record<string, unknown> = { ...base, ...overrides };
  for (const key of ["with", "env"] as const) {
    if (base[key] !== undefined || overrides[key] !== undefined) {
      merged[key] = { ...toRecord(base[key]), ...toRecord(overrides[key]) };
    }
  }
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the fields of two steps, `with` and `env` merged
  return merged as StepProps;
}

function toRecord(value: unknown): Record<string, unknown> {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- `with` and `env` are maps when they are objects
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

/** `actions/checkout`. Pass `with: { submodules: true }`, `"fetch-depth": 0` and the like through `overrides`. */
export function checkoutStep(overrides?: Partial<StepProps>): StepProps {
  return step({ name: "Checkout", uses: ACTIONS.checkout }, overrides);
}

/**
 * Installs the global `vp` without installing the workspace (`run-install: false`), so the install is a step of its
 * own ({@link installDependenciesStep}). With no `version`, setup-vp resolves the project's `vite-plus` from the
 * lockfile, so CI runs the project's Vite+.
 */
export function setupVitePlusStep(overrides?: Partial<StepProps>): StepProps {
  return step(
    { name: "Set up Vite+", uses: ACTIONS.setupVitePlus, with: { "run-install": false } },
    overrides,
  );
}

/** `vp install`, by default with `--frozen-lockfile`, so CI installs exactly the lockfile. */
export function installDependenciesStep(
  overrides?: Partial<StepProps>,
  { frozenLockfile = true }: { frozenLockfile?: boolean } = {},
): StepProps {
  return step(
    {
      name: "Install dependencies",
      run: frozenLockfile ? "vp install --frozen-lockfile" : "vp install",
    },
    overrides,
  );
}

/** `vp run <task>`, named after the task unless `overrides` names it. */
export function vpRunStep(task: string, overrides?: Partial<StepProps>): StepProps {
  return step({ name: `vp run ${task}`, run: `vp run ${task}` }, overrides);
}

/** `oven-sh/setup-bun` at `version`: pass {@link bunVersion} to install the Bun of the root `packageManager`. */
export function setupBunStep(version: string, overrides?: Partial<StepProps>): StepProps {
  return step(
    { name: "Set up Bun", uses: ACTIONS.setupBun, with: { "bun-version": version } },
    overrides,
  );
}

/** `actions/setup-node` at `version`. */
export function setupNodeStep(version: string, overrides?: Partial<StepProps>): StepProps {
  return step(
    { name: "Set up Node", uses: ACTIONS.setupNode, with: { "node-version": version } },
    overrides,
  );
}

/** `actions/setup-java`: a JDK of `distribution` at `version`. */
export function setupJavaStep(
  version: string,
  { distribution = "zulu", ...overrides }: Partial<StepProps> & { distribution?: string } = {},
): StepProps {
  return step(
    {
      name: `Set up JDK ${version}`,
      uses: ACTIONS.setupJava,
      with: { distribution, "java-version": version },
    },
    overrides,
  );
}

/** `moonrepo/setup-toolchain`: proto and every tool `.prototools` pins. */
export function setupToolchainStep(overrides?: Partial<StepProps>): StepProps {
  return step(
    {
      name: "Set up toolchain (proto)",
      uses: ACTIONS.setupToolchain,
      with: { "auto-install": true },
    },
    overrides,
  );
}

/** `actions/upload-artifact` of `path` as the artifact `name`, failing when `path` matches no file. */
export function uploadArtifactStep(
  name: string,
  path: string,
  overrides?: Partial<StepProps>,
): StepProps {
  return step(
    {
      name: `Upload ${name}`,
      uses: ACTIONS.uploadArtifact,
      with: { name, path, "if-no-files-found": "error" },
    },
    overrides,
  );
}

/** `actions/download-artifact` into `path`: the artifact `name`, or every artifact of the run (one folder each). */
export function downloadArtifactStep(
  path: string,
  { name, ...overrides }: Partial<StepProps> & { name?: string } = {},
): StepProps {
  return step(
    {
      name: name === undefined ? "Download artifacts" : `Download ${name}`,
      uses: ACTIONS.downloadArtifact,
      with: name === undefined ? { path } : { name, path },
    },
    overrides,
  );
}

/**
 * Fails unless npm can publish through trusted publishing (OIDC, no token): npm 11.5.1 or later. Put it after the
 * step that installs Node.
 */
export function requireNpmTrustedPublishingStep(overrides?: Partial<StepProps>): StepProps {
  return step(
    {
      name: "Require npm trusted publishing support (npm >= 11.5.1)",
      run: [
        `NPM_VERSION="$(npm --version)"`,
        `echo "npm version: $NPM_VERSION"`,
        `node -e 'const [a, b, c] = process.argv[1].split(".").map(Number); process.exit(a > 11 || (a === 11 && (b > 5 || (b === 5 && c >= 1))) ? 0 : 1)' "$NPM_VERSION" || {`,
        `  echo "::error::npm $NPM_VERSION is too old; trusted publishing needs >= 11.5.1"`,
        `  exit 1`,
        `}`,
        ``,
      ].join("\n"),
    },
    overrides,
  );
}

/**
 * Fails unless the commit being built is on `branch` of `origin`: a release branch (`production`) may only take
 * commits that are already on the trunk. The checkout needs the branch's history (`fetch-depth: 0`).
 */
export function requireCommitOnBranchStep(
  branch: string,
  overrides?: Partial<StepProps>,
): StepProps {
  return step(
    {
      name: `Require commit on ${branch}`,
      run: [
        `git fetch origin ${branch}`,
        `if ! git merge-base --is-ancestor "$GITHUB_SHA" origin/${branch}; then`,
        `  echo "::error::Release commit $GITHUB_SHA is not contained in origin/${branch}."`,
        `  exit 1`,
        `fi`,
        ``,
      ].join("\n"),
    },
    overrides,
  );
}

/**
 * Fails when the install hook regenerated a workflow differently from the committed one: run it after
 * {@link installDependenciesStep}, whose postinstall runs `wac-fest generate`.
 */
export function requireGeneratedWorkflowsStep(overrides?: Partial<StepProps>): StepProps {
  return step(
    {
      name: "Require generated workflows to be committed",
      run: [
        `if [ -n "$(git status --porcelain -- .github/workflows)" ]; then`,
        `  git status --short -- .github/workflows`,
        `  git diff -- .github/workflows`,
        `  echo "::error::The workflows generated from the *.wac.ts sources differ from the committed ones. Run \\\`vp install\\\` and commit .github/workflows."`,
        `  exit 1`,
        `fi`,
        ``,
      ].join("\n"),
    },
    overrides,
  );
}
