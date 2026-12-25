import { layer as nodeServicesLayer } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import {
  lintedMessages,
  timeout,
  writeConfig,
  writeProject,
} from "@r_masseater/eslint-port/skill-grading";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, String as Str, pipe } from "effect";
import { expect } from "vite-plus/test";

import {
  ORDER_CASES,
  ORDER_PROJECT,
  SOURCE_PROJECT,
  SOURCE_TYPES,
  TYPES_PLUGIN,
} from "./linted-types.test.fixture.ts";
import {
  MEMBERS_SOURCE,
  NODES_SOURCE,
  TO_ESTREE,
  TO_TYPESCRIPT,
  TYPE_MEMBERS,
} from "./node-pairs.test.fixture.ts";

/** @hime5 oxlint-typed-rules.test.linted-types.package-directory */
const PACKAGE_DIRECTORY = new URL("..", import.meta.url).pathname;

/** @hime5 oxlint-typed-rules.test.linted-types.lint-case */
interface LintCase extends Omit<Parameters<typeof lintedMessages>[1], "packageDirectory"> {
  readonly files: Readonly<Record<string, string>>;
  readonly rules: Readonly<Record<string, unknown>>;
}

const lint = ({
  files,
  rules,
  ...run
}: LintCase): Effect.Effect<
  readonly string[],
  Effect.Error<ReturnType<typeof lintedMessages>>,
  Effect.Services<ReturnType<typeof lintedMessages>>
> =>
  Effect.scoped(
    Effect.gen(function* lintProject() {
      const project = yield* writeProject({ ...files, "lint/types.mjs": TYPES_PLUGIN }, [
        PACKAGE_DIRECTORY,
      ]);
      const plugins = { categories: { correctness: "off" }, jsPlugins: ["./lint/types.mjs"] };
      yield* writeConfig(project, toJson({ ...plugins, rules }));
      return yield* lintedMessages(project, { ...run, packageDirectory: PACKAGE_DIRECTORY });
    }),
  ).pipe(Effect.map(Arr.sortBy(Str.Order)));

/** @hime5 oxlint-typed-rules.test.linted-types.place-separator */
const PLACE_SEPARATOR = " at ";

const pairsAtPlaces = (group: string): readonly string[] => {
  const [pair, places = ""] = Str.split(group, PLACE_SEPARATOR);
  return pipe(
    Str.split(places, " "),
    Arr.map((place) => pair + PLACE_SEPARATOR + place),
  );
};

const pairsOf = (groups: readonly string[]): readonly string[] =>
  pipe(groups, Arr.flatMap(pairsAtPlaces));

/** @hime5 oxlint-typed-rules.test.linted-types.pair-cases */
const PAIR_CASES = [
  { direction: "to TypeScript", pairs: TO_TYPESCRIPT },
  { direction: "to ESTree", pairs: TO_ESTREE },
];

const linesOf = (path: string, lines: readonly string[]): readonly string[] =>
  pipe(
    lines,
    Arr.map((line) => `${path} ${line}`),
    Arr.sortBy(Str.Order),
  );

layer(nodeServicesLayer)("the type of the same code", (it) => {
  it.effect.each(ORDER_CASES)(
    "does not depend on $name linted before",
    ({ before, file, expected }) =>
      Effect.gen(function* lintInBothOrders() {
        const project = { files: ORDER_PROJECT, rules: { "types/declared": "error" } };
        const alone = yield* lint({ ...project, paths: [file] });
        const isAbout = Str.startsWith(file);
        const both = yield* lint({ ...project, paths: [before, file] });
        const after = pipe(both, Arr.filter(isAbout));

        expect(alone).toStrictEqual(expected);
        expect(after).toStrictEqual(expected);
      }),
    timeout(),
  );
});

layer(nodeServicesLayer)("parser services", (it) => {
  it.effect.each(PAIR_CASES)(
    "pair the nodes $direction as typescript-eslint does",
    ({ direction, pairs: { asTypescriptEslint, unlikeTypescriptEslint } }) =>
      Effect.gen(function* lintPairs() {
        const found = yield* lint({
          files: NODES_SOURCE,
          rules: { "types/pairs": ["error", direction] },
          paths: ["src/nodes.tsx"],
        });
        const expected = pairsOf([...asTypescriptEslint, ...unlikeTypescriptEslint]);

        expect(found).toStrictEqual(linesOf("src/nodes.tsx", expected));
      }),
    timeout(),
  );

  it.effect(
    "describe a type as typescript-eslint does",
    () =>
      Effect.gen(function* lintMembers() {
        const found = yield* lint({
          files: MEMBERS_SOURCE,
          rules: { "types/members": "error" },
          paths: ["src/members.ts"],
        });

        expect(found).toStrictEqual(linesOf("src/members.ts", TYPE_MEMBERS));
      }),
    timeout(),
  );
});

layer(nodeServicesLayer)("the program", (it) => {
  it.effect(
    "lists the sources of the project without declaration files",
    () =>
      Effect.gen(function* lintFiles() {
        const found = yield* lint({
          files: SOURCE_PROJECT,
          rules: { "types/files": "error" },
          paths: ["src/a.ts"],
        });

        expect(found).toStrictEqual(["src/a.ts src/a.ts src/b.mts src/c.jsx"]);
      }),
    timeout(),
  );
});

layer(nodeServicesLayer)("the tsrs process", (it) => {
  it.effect(
    "does not start while no rule reads types",
    () =>
      Effect.gen(function* untyped() {
        const found = yield* lint({
          files: SOURCE_PROJECT,
          rules: { "types/processes": "error" },
          paths: ["src/a.ts"],
        });

        expect(found).toStrictEqual(["src/a.ts tsrs processes: 0"]);
      }),
    timeout(),
  );

  it.effect(
    "is replaced when it dies between two files",
    () =>
      Effect.gen(function* killed() {
        const found = yield* lint({
          files: SOURCE_PROJECT,
          rules: { "types/declared": "error", "types/kill": "error" },
          paths: ["src/a.ts", "src/b.mts", "src/c.jsx"],
        });

        expect(found).toStrictEqual(SOURCE_TYPES);
      }),
    timeout(),
  );
});

/** @hime5 oxlint-typed-rules.test.linted-types.telemetry-cases */
const TELEMETRY_CASES = [
  { name: "that nothing answers", endpoint: "http://127.0.0.1:9" },
  { name: "that is not a URL", endpoint: "nowhere" },
];

layer(nodeServicesLayer)("linting", (it) => {
  it.effect(
    "skips the rules that need types in files TypeScript cannot read",
    () =>
      Effect.gen(function* componentFile() {
        const found = yield* lint({
          files: SOURCE_PROJECT,
          rules: { "types/declared": "error" },
          paths: ["src"],
        });

        expect(found).toStrictEqual(SOURCE_TYPES);
      }),
    timeout(),
  );

  it.effect.each(TELEMETRY_CASES)(
    "goes on with a telemetry endpoint $name",
    ({ endpoint }) =>
      Effect.gen(function* unreachable() {
        const found = yield* lint({
          files: SOURCE_PROJECT,
          rules: { "types/declared": "error" },
          paths: ["src/a.ts", "src/b.mts", "src/c.jsx"],
          env: {
            OTEL_TRACES_EXPORTER: "otlp",
            OTEL_EXPORTER_OTLP_ENDPOINT: endpoint,
            OTEL_BSP_SCHEDULE_DELAY: "600000",
          },
        });

        expect(found).toStrictEqual(SOURCE_TYPES);
      }),
    timeout(),
  );
});
