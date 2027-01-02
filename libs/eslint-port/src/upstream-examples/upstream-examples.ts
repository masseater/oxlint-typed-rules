import { strictEqual } from "@effect/vitest/utils";
import { Array as Arr, Effect, Option, Predicate, Record as Rec, Schema, pipe } from "effect";
import type { Rule } from "vite-plus/lint/plugins";
import type { RuleTester } from "vite-plus/lint/plugins-dev";

import { testImmediately } from "./immediate-rule-tester.ts";
import { recordedRuns } from "./recorded-runs.ts";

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
  ({ config, testCase }: Example): Effect.Effect<boolean> =>
    testImmediately({ config, rule, tests: { valid: [], invalid: [testCase] } }).pipe(
      Effect.isSuccess,
    );

const verdictOn = Effect.fnUntraced(function* verdictOn(
  packedRule: Rule,
  examples: readonly Example[],
): Effect.fn.Return<Verdict> {
  if (Arr.isReadonlyArrayEmpty(examples)) {
    return "has no example";
  }
  const reported = yield* Effect.findFirst(examples, reports(packedRule));
  if (Option.isSome(reported)) {
    return "reports an example";
  }
  return "reports no example";
});

/** @stability experimental */
export const reportsAnUpstreamExample = Effect.fn(function* reportsAnUpstreamExample(
  packedPlugin: string,
  rules: Rules,
  name: string,
): Effect.fn.Return<void, Schema.SchemaError> {
  const imported: unknown = yield* Effect.promise(() => import(packedPlugin));
  const packed = yield* Schema.decodeUnknownEffect(PackedPlugin)(imported);
  const verdict = yield* Option.zipWith(
    Rec.get(packed.default.rules, name),
    Rec.get(rules, name),
    (packedRule, rule) => verdictOn(packedRule, examplesOf(rule)),
  ).pipe(Effect.transposeOption);
  strictEqual(Option.getOrNull(verdict), "reports an example" satisfies Verdict);
});
