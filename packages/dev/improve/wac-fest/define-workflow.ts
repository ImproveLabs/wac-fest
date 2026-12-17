import { Workflow } from "@github-actions-workflow-ts/lib";

type WorkflowProps = ConstructorParameters<typeof Workflow>[1];
type WorkflowOptions = ConstructorParameters<typeof Workflow>[2];

/**
 * A workflow written as the object its YAML holds, written to `.github/workflows/<filename>.yml`. Export it from a
 * `*.wac.ts` file. It takes any object, because github-actions-workflow-ts's generated types are narrower than what
 * GitHub accepts (newer keys, expressions where a list is typed).
 */
export function defineWorkflow(
  filename: string,
  workflow: Readonly<Record<string, unknown>>,
  options?: WorkflowOptions,
): Workflow {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the generated types are narrower than GitHub's schema
  return new Workflow(filename, workflow as WorkflowProps, options);
}
