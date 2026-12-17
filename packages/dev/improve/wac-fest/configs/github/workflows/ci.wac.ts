import {
  checkoutStep,
  defineWorkflow,
  installDependenciesStep,
  requireGeneratedWorkflowsStep,
  setupVitePlusStep,
  vpRunStep,
} from "@-/dev.improve.wac-fest";

export const ciWorkflow = defineWorkflow("ci", {
  name: "CI",
  on: {
    pull_request: {},
    push: { branches: ["main"] },
    workflow_dispatch: {},
  },
  permissions: { contents: "read" },
  concurrency: {
    group: "${{ github.workflow }}-${{ github.ref }}",
    "cancel-in-progress": "${{ github.event_name == 'pull_request' }}",
  },
  jobs: {
    check: {
      name: "Check, test and build",
      "runs-on": "ubuntu-24.04",
      steps: [
        checkoutStep(),
        setupVitePlusStep(),
        installDependenciesStep(),
        requireGeneratedWorkflowsStep(),
        { name: "vp check", run: "vp check" },
        vpRunStep("test"),
        vpRunStep("build"),
      ],
    },
  },
});
