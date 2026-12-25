import type { Rule } from "vite-plus/lint/plugins";
import type { RuleTester as OxlintRuleTester } from "vite-plus/lint/plugins-dev";

/** @hime5 eslint-port.examples.rule-tester.recorded-run */
export interface RecordedRun {
  readonly config: OxlintRuleTester.Config | undefined;
  readonly rule: Rule;
  readonly invalid: readonly OxlintRuleTester.InvalidTestCase[];
}

/** @hime5 eslint-port.examples.rule-tester.recorded-runs */
export const recordedRuns: RecordedRun[] = [];

export class RuleTester {
  public static describe?: OxlintRuleTester.DescribeFn;

  public static it?: OxlintRuleTester.ItFn;

  public static itOnly?: OxlintRuleTester.ItFn;

  readonly #config: OxlintRuleTester.Config | undefined;

  public constructor(config?: OxlintRuleTester.Config) {
    this.#config = config;
  }

  public run(_name: string, rule: Rule, { invalid }: OxlintRuleTester.TestCases): void {
    recordedRuns.push({ config: this.#config, rule, invalid });
  }
}
