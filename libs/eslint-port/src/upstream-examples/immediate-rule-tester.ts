import { Effect, Schema } from "effect";
import type { Rule } from "vite-plus/lint/plugins";
import { RuleTester } from "vite-plus/lint/plugins-dev";

/** @hime5 eslint-port.upstream-examples.immediate-rule-tester.immediate-run */
interface ImmediateRun {
  readonly config?: RuleTester.Config | undefined;
  readonly rule: Rule;
  readonly tests: RuleTester.TestCases;
}

const taggedError = Schema.TaggedError;

class RuleTestFailed extends taggedError<RuleTestFailed, { readonly brand: unique symbol }>()(
  "RuleTestFailed",
  { cause: Schema.Defect() },
) {}

const runBody: NonNullable<typeof RuleTester.it> = (_name, body) => {
  body();
};

/** @hime5 eslint-port.upstream-examples.immediate-rule-tester.swap-hooks */
const swapHooks = Effect.sync(() => {
  const former = { describe: RuleTester.describe, it: RuleTester.it };
  RuleTester.describe = runBody;
  RuleTester.it = runBody;
  return former;
});

export const testImmediately = ({
  config,
  rule,
  tests,
}: ImmediateRun): Effect.Effect<void, RuleTestFailed> =>
  Effect.acquireUseRelease(
    swapHooks,
    () =>
      Effect.try({
        try: () => {
          new RuleTester(config).run("rule", rule, tests);
        },
        catch: (cause) => RuleTestFailed.make({ cause }),
      }),
    (former) =>
      Effect.sync(() => {
        RuleTester.describe = former.describe;
        RuleTester.it = former.it;
      }),
  );
