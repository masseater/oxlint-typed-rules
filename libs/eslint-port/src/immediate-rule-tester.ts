import type { Rule } from "vite-plus/lint/plugins";
import { RuleTester } from "vite-plus/lint/plugins-dev";

/** @hime5 eslint-port.immediate-rule-tester.immediate-run */
interface ImmediateRun {
  readonly config?: RuleTester.Config | undefined;
  readonly rule: Rule;
  readonly tests: RuleTester.TestCases;
}

const runBody = (_name: string, body: () => void): void => {
  body();
};

export const testImmediately = ({ config, rule, tests }: ImmediateRun): void => {
  const former = { describe: RuleTester.describe, it: RuleTester.it };
  RuleTester.describe = runBody;
  RuleTester.it = runBody;
  try {
    new RuleTester(config).run("rule", rule, tests);
  } finally {
    RuleTester.describe = former.describe;
    RuleTester.it = former.it;
  }
};
