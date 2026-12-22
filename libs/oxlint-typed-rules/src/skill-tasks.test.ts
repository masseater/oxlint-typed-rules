import { layer as nodeServicesLayer } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import {
  expectPlaces,
  gradeCandidate,
  lintedPlaces,
  messageOf,
  timeout,
  writeConfig,
  writeProject,
} from "@r_masseater/eslint-port/skill-grading";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Effect } from "effect";
import { expect } from "vite-plus/test";

import {
  WRITE_TYPED_RULE_EXPECTED,
  WRITE_TYPED_RULE_PROJECT,
  WRITE_TYPED_RULE_SOLUTIONS,
  WRITE_TYPED_RULE_TASK,
} from "./skill-tasks.test.fixture.ts";

type GradeError = Effect.Error<ReturnType<typeof expectPlaces>>;

type Services = Effect.Services<ReturnType<typeof lintedPlaces>>;

/** @hime5 oxlint-typed-rules.test.skill-tasks.package-directory */
const PACKAGE_DIRECTORY = new URL("..", import.meta.url).pathname;

/** @hime5 oxlint-typed-rules.test.skill-tasks.serialize-config */
const SERIALIZE_CONFIG = {
  jsPlugins: ["./lint/serialize.ts"],
  rules: { "serialize/no-stringify-collection": "error" },
};

const gradeWriteTypedRule = (solution: string): Effect.Effect<void, GradeError, Services> =>
  Effect.scoped(
    Effect.gen(function* gradeRule() {
      const project = yield* writeProject(
        { ...WRITE_TYPED_RULE_PROJECT, "lint/serialize.ts": solution },
        [PACKAGE_DIRECTORY],
      );
      yield* writeConfig(project, toJson(SERIALIZE_CONFIG));
      const places = yield* lintedPlaces(project, ["serialize"], PACKAGE_DIRECTORY);
      yield* expectPlaces(places, WRITE_TYPED_RULE_EXPECTED);
    }),
  );

layer(nodeServicesLayer)("skill task: write-typed-rule", (it) => {
  it.effect(
    "states the task",
    () =>
      Effect.sync(() => {
        expect(WRITE_TYPED_RULE_TASK).toContain("no-stringify-collection");
      }),
    timeout(),
  );

  it.effect(
    "accepts the wrapped rule that reads union members",
    () => gradeWriteTypedRule(WRITE_TYPED_RULE_SOLUTIONS.correct),
    timeout(),
  );

  it.effect(
    "grades the module in OXLINT_TYPED_RULES_RULE_CANDIDATE",
    () => gradeCandidate("OXLINT_TYPED_RULES_RULE_CANDIDATE", gradeWriteTypedRule),
    timeout(),
  );
});

layer(nodeServicesLayer)("skill task: write-typed-rule, rejected solutions", (it) => {
  it.effect(
    "rejects a rule without withTypeInformation",
    () =>
      Effect.gen(function* unwrapped() {
        const message = yield* messageOf(gradeWriteTypedRule(WRITE_TYPED_RULE_SOLUTIONS.unwrapped));

        expect(message).toContain("services.getTypeAtLocation is not a function");
      }),
    timeout(),
  );

  it.effect(
    "rejects a typescript type method on the compat type",
    () =>
      Effect.gen(function* legacyUnion() {
        const message = yield* messageOf(
          gradeWriteTypedRule(WRITE_TYPED_RULE_SOLUTIONS.legacyUnion),
        );

        expect(message).toContain("isUnionType is not a function");
      }),
    timeout(),
  );

  it.effect(
    "rejects a rule that reads only the symbol of the whole type",
    () =>
      Effect.gen(function* symbolOnly() {
        const message = yield* messageOf(
          gradeWriteTypedRule(WRITE_TYPED_RULE_SOLUTIONS.symbolOnly),
        );

        expect(message).toBe(
          `expected [${Arr.join(WRITE_TYPED_RULE_EXPECTED, ", ")}], got [src/save.ts:8 serialize(no-stringify-collection), src/save.ts:9 serialize(no-stringify-collection)]`,
        );
      }),
    timeout(),
  );
});
