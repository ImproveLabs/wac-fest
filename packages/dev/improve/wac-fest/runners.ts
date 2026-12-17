export interface SwitchableRunsOnOptions {
  /** The repository variable that switches the job, e.g. `CI_RUNNER`. */
  variable: string;
  /** The value of `variable` that moves the job to the self-hosted runner, e.g. `mac-mini`. */
  value: string;
  /** The labels of the self-hosted runner, e.g. `["self-hosted", "mac-mini"]`. */
  selfHosted: readonly string[];
  /** The GitHub-hosted runner the job runs on otherwise, e.g. `ubuntu-latest`. */
  hosted: string;
}

/**
 * A `runs-on` that a repository variable switches between a GitHub-hosted runner and a self-hosted one. It is read
 * when the job starts, so switching needs no commit and the generated YAML stays the same:
 *
 * ```sh
 * gh variable set CI_RUNNER --body mac-mini   # self-hosted
 * gh variable delete CI_RUNNER                # GitHub-hosted
 * ```
 */
export function switchableRunsOn({
  variable,
  value,
  selfHosted,
  hosted,
}: SwitchableRunsOnOptions): string {
  return `\${{ vars.${variable} == '${value}' && fromJSON('${JSON.stringify(selfHosted)}') || '${hosted}' }}`;
}
