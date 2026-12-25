import { strictEqual } from "@effect/vitest/utils";
import {
  Array as Arr,
  Effect,
  Option,
  Predicate,
  Record as Rec,
  Result,
  Schema,
  pipe,
} from "effect";
import type { Rule } from "vite-plus/lint/plugins";
import type { RuleTester } from "vite-plus/lint/plugins-dev";

import { testImmediately } from "#/immediate-rule-tester.ts";

import { recordedRuns } from "./rule-tester.ts";

/** @hime5 eslint-port.upstream-examples.rules */
type Rules = Readonly<Record<string, Rule>>;

/** @hime5 eslint-port.upstream-examples.packed-plugin */
const PackedPlugin = Schema.Struct({
  default: Schema.Struct({
    rules: Schema.declare((value): value is Rules => Predicate.isReadonlyObject(value)),
  }),
});

/** @hime5 eslint-port.upstream-examples.example */
interface Example {
  readonly config: RuleTester.Config | undefined;
  readonly testCase: RuleTester.InvalidTestCase;
}

/** @hime5 eslint-port.upstream-examples.verdict */
type Verdict = "reports an example" | "has no example" | "reports no example";

const examplesOf = ({ meta }: Rule): readonly Example[] =>
  pipe(
    recordedRuns,
    Arr.filter(({ rule }) => Predicate.isNotUndefined(meta) && rule.meta === meta),
    Arr.flatMap(({ config, invalid }) =>
      pipe(
        invalid,
        Arr.map((testCase) => ({ config, testCase })),
      ),
    ),
  );

const reports =
  (rule: Rule) =>
  ({ config, testCase }: Example): boolean =>
    Result.isSuccess(
      Result.try(() => {
        testImmediately({ config, rule, tests: { valid: [], invalid: [testCase] } });
      }),
    );

const verdictOn = (packedRule: Rule, examples: readonly Example[]): Verdict => {
  if (Arr.isReadonlyArrayEmpty(examples)) {
    return "has no example";
  }
  if (pipe(examples, Arr.some(reports(packedRule)))) {
    return "reports an example";
  }
  return "reports no example";
};

/** @stability experimental */
export const reportsAnUpstreamExample = (
  packedPlugin: string,
  rules: Rules,
  name: string,
): Effect.Effect<void, Schema.SchemaError> =>
  Effect.gen(function* checkUpstreamExamples() {
    const imported: unknown = yield* Effect.promise(() => import(packedPlugin));
    const packed = yield* Schema.decodeUnknownEffect(PackedPlugin)(imported);
    const verdict = Option.zipWith(
      Rec.get(packed.default.rules, name),
      Rec.get(rules, name),
      (packedRule, rule) => verdictOn(packedRule, examplesOf(rule)),
    );
    strictEqual(Option.getOrNull(verdict), "reports an example" satisfies Verdict);
  });
