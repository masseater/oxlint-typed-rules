import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, Option, Order, pipe } from "effect";
import { boolean, record, shuffledSubarray, tuple } from "fast-check";

import { configOf } from "./placement.ts";

/** @hime5 oxlint-typed-rules.test.placement.runs */
const RUNS = 3000;

/** @hime5 oxlint-typed-rules.test.placement.first-seed */
const FIRST_SEED = 1;

/** @hime5 oxlint-typed-rules.test.placement.answer */
const ANSWER = "answer";

/** @hime5 oxlint-typed-rules.test.placement.program */
const PROGRAM = "program";

/** @hime5 oxlint-typed-rules.test.placement.file */
const FILE = "/app/src/file.ts";

/** @hime5 oxlint-typed-rules.test.placement.above */
const ABOVE = ["/app/src/tsconfig.json", "/app/src/jsconfig.json", "/tsconfig.json"];

/** @hime5 oxlint-typed-rules.test.placement.names */
const NAMES = [...ABOVE, "/shared/one.json", "/shared/two.json"];

/** @hime5 oxlint-typed-rules.test.placement.config-at */
interface ConfigAt {
  readonly exists: boolean;
  readonly lists: boolean;
  readonly takesImports: boolean;
  readonly imports: boolean;
  readonly references: readonly string[];
}

/** @hime5 oxlint-typed-rules.test.placement.world */
type World = readonly ConfigAt[];

/** @hime5 oxlint-typed-rules.test.placement.names-on-path */
type Path = Arr.NonEmptyReadonlyArray<string>;

/** @hime5 oxlint-typed-rules.test.placement.step */
interface Step {
  readonly name: string;
  readonly positions: readonly number[];
}

/** @hime5 oxlint-typed-rules.test.placement.found */
interface Found {
  readonly config: readonly string[];
  readonly programs: readonly string[];
}

/** @hime5 oxlint-typed-rules.test.placement.config-arbitrary */
const configAt = record<ConfigAt>({
  exists: boolean(),
  lists: boolean(),
  takesImports: boolean(),
  imports: boolean(),
  references: shuffledSubarray(NAMES, { maxLength: 3 }),
});

const configIn = (world: World, name: string): Option.Option<ConfigAt> =>
  pipe(
    Arr.get(world, NAMES.indexOf(name)),
    Option.filter(({ exists }) => exists),
  );

const lists = (world: World, name: string): boolean =>
  Option.exists(configIn(world, name), (config) => config.lists);

const isUndecided = (world: World, name: string): boolean =>
  Option.exists(configIn(world, name), (config) => config.takesImports && !config.lists);

const contains = (world: World, name: string): boolean =>
  lists(world, name) ||
  (isUndecided(world, name) && Option.exists(configIn(world, name), ({ imports }) => imports));

const stepsFrom = (world: World, path: Path, positions: readonly number[]): readonly Step[] => {
  const references = Option.map(configIn(world, Arr.lastNonEmpty(path)), (config) =>
    pipe(
      config.references,
      Arr.map((name, position) => ({ name, position })),
      Arr.filter(({ name }) => !path.includes(name)),
      Arr.flatMap(({ name, position }) =>
        stepsFrom(world, Arr.append(path, name), [...positions, position]),
      ),
    ),
  );
  return [{ name: Arr.lastNonEmpty(path), positions }, ...Option.getOrElse(references, Arr.empty)];
};

const searchOrder = (world: World): readonly string[] =>
  pipe(
    ABOVE,
    Arr.flatMap((start, index) =>
      pipe(
        stepsFrom(world, [start], []),
        Arr.map(({ name, positions }) => ({ name, rank: [index, positions.length, ...positions] })),
      ),
    ),
    Arr.sortWith(({ rank }) => rank, Order.Array(Order.Number)),
    Arr.map(({ name }) => name),
    Arr.dedupe,
  );

const isListedBelow = (world: World, name: string): boolean =>
  pipe(
    stepsFrom(world, [name], []),
    Arr.some((step) => step.name !== name && lists(world, step.name)),
  );

const search = (world: World, names: readonly string[]): Found => {
  const [passed, rest] = pipe(
    names,
    Arr.span((name) => !contains(world, name)),
  );
  const config = Option.toArray(Arr.head(rest));
  return {
    config,
    programs: pipe(
      [...passed, ...config],
      Arr.filter((name) => isUndecided(world, name)),
    ),
  };
};

const expectedIn = (world: World): Found => {
  const names = searchOrder(world);
  const first = search(
    world,
    pipe(
      names,
      Arr.filter((name) => !isListedBelow(world, name)),
    ),
  );
  if (Arr.isReadonlyArrayNonEmpty(first.config)) {
    return first;
  }
  const { config, programs } = search(world, names);
  return { config, programs: [...first.programs, ...programs] };
};

const valuesAt = (name: string, observations: readonly Observation[]): readonly unknown[] =>
  pipe(
    observations,
    Arr.filter(({ checkpoint }) => checkpoint === name),
    Arr.map(({ value }) => value),
  );

oracleProperty<World, Found>({
  id: "oxlint-typed-rules.placement",
  owns: ["src/placement.ts#configOf"],
  law: {
    statement:
      "A file belongs to the nearest tsconfig.json or jsconfig.json above it that contains it, the references of each one searched breadth first before the next directory up. A config contains a file that it lists, and one that its program imports unless it is composite or lists nothing. A config that references, directly or not, one that lists the file is searched only when no other config contains the file. A program is made only for a config that the search reaches and that does not list the file.",
    authority: "libs/oxlint-typed-rules/skills/write-typed-rule/SKILL.md",
    limits:
      "One file with three configs above it and two that only references reach, each with up to three references, cycles and missing files included.",
  },
  histories: {
    arbitrary: tuple(configAt, configAt, configAt, configAt, configAt),
    runs: RUNS,
    fixedSeeds: [FIRST_SEED],
  },
  model: expectedIn,
  driver: (world, observe) => {
    const config = configOf(FILE, {
      parsed: (name) =>
        Option.map(configIn(world, name), ({ references, takesImports }) => ({
          references,
          takesImports,
          lists: (): boolean => lists(world, name),
        })),
      imports: (name) => {
        observe(PROGRAM, name);
        return contains(world, name);
      },
    });
    observe(ANSWER, Option.toArray(config));
  },
  check: (_world, observations, { config, programs }) => {
    const needless = pipe(
      valuesAt(PROGRAM, observations),
      Arr.filter((name) => !Arr.contains<unknown>(programs, name)),
    );
    return (
      differs(ANSWER, "tsconfig of the file", valuesAt(ANSWER, observations), [config]) ??
      differs(PROGRAM, "programs made for nothing", needless, []) ??
      pass
    );
  },
});
