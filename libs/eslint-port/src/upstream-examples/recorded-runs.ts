import type { Rule } from "vite-plus/lint/plugins";
import type { RuleTester as OxlintRuleTester } from "vite-plus/lint/plugins-dev";

/** @hime5 eslint-port.examples.recorded-runs.recorded-run */
export interface RecordedRun {
  readonly config: OxlintRuleTester.Config | undefined;
  readonly rule: Rule;
  readonly invalid: readonly OxlintRuleTester.InvalidTestCase[];
}

/** @hime5 eslint-port.examples.recorded-runs.recorded-runs */
export const recordedRuns: RecordedRun[] = [];
