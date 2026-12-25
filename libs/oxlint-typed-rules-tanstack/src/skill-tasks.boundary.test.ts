import { layer as nodeServicesLayer } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import {
  expectPlaces,
  gradeCandidate,
  lintConfigOf,
  lintedPlaces,
  messageOf,
  timeout,
  writeConfig,
  writeProject,
} from "@r_masseater/eslint-port/skill-grading";
import { Effect } from "effect";
import { expect } from "vite-plus/test";

import {
  ADD_TANSTACK_RULES_EXPECTED,
  ADD_TANSTACK_RULES_PROJECT,
  ADD_TANSTACK_RULES_SOLUTIONS,
  ADD_TANSTACK_RULES_TASK,
} from "./skill-tasks.test.fixture.ts";

type GradeError = Effect.Error<ReturnType<typeof expectPlaces>>;

type Services = Effect.Services<ReturnType<typeof lintedPlaces>>;

/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.package-directory */
const PACKAGE_DIRECTORY = new URL("..", import.meta.url).pathname;

/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.core-directory */
const CORE_DIRECTORY = new URL(
  ".",
  import.meta.resolve("@r_masseater/oxlint-typed-rules/package.json"),
).pathname;

const grade = (solution: string): Effect.Effect<void, GradeError, Services> =>
  Effect.scoped(
    Effect.gen(function* gradeSolution() {
      const project = yield* writeProject(
        { ...ADD_TANSTACK_RULES_PROJECT, "lint.config.ts": solution },
        [PACKAGE_DIRECTORY, CORE_DIRECTORY],
      );
      const config = yield* lintConfigOf(project);
      yield* writeConfig(project, config);
      const places = yield* lintedPlaces(
        project,
        ["tanstack-start", "tanstack-query"],
        PACKAGE_DIRECTORY,
      );
      yield* expectPlaces(places, ADD_TANSTACK_RULES_EXPECTED);
    }),
  );

layer(nodeServicesLayer)("skill task: add-tanstack-rules", (it) => {
  it.effect(
    "states the task",
    () =>
      Effect.sync(() => {
        expect(ADD_TANSTACK_RULES_TASK).toContain("renderServerComponent");
      }),
    timeout(),
  );

  it.effect("accepts the plugins", () => grade(ADD_TANSTACK_RULES_SOLUTIONS.correct), timeout());

  it.effect(
    "grades the module in OXLINT_TYPED_RULES_TANSTACK_CANDIDATE",
    () => gradeCandidate("OXLINT_TYPED_RULES_TANSTACK_CANDIDATE", grade),
    timeout(),
  );
});

layer(nodeServicesLayer)("skill task: add-tanstack-rules, rejected solutions", (it) => {
  it.effect(
    "rejects a renamed plugin",
    () =>
      Effect.gen(function* rejected() {
        const message = yield* messageOf(grade(ADD_TANSTACK_RULES_SOLUTIONS.renamedPlugin));

        expect(message).toContain("Plugin 'tanstack-start' not found");
      }),
    timeout(),
  );
});
