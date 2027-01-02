import { TSCONFIG_FILE } from "@r_masseater/glossary";
import { ancestors, join, toPosix } from "@r_masseater/quinvaro";
import { Array as Arr, Option, String as Str, pipe } from "effect";

/** @hime5 oxlint-typed-rules.placement.config */
export interface Config {
  readonly references: readonly string[];
  readonly takesImports: boolean;
  readonly lists: (fileName: string) => boolean;
}

/** @hime5 oxlint-typed-rules.placement.configs */
export interface Configs {
  readonly parsed: (configFileName: string) => Option.Option<Config>;
  readonly imports: (configFileName: string, fileName: string) => boolean;
}

/** @hime5 oxlint-typed-rules.placement.config-files */
const CONFIG_FILES = [TSCONFIG_FILE, "jsconfig.json"];

const configsAbove = (fileName: string): readonly string[] =>
  pipe(
    ancestors(toPosix(fileName)),
    Arr.filter(Str.isNonEmpty),
    Arr.flatMap((directory) => pipe(CONFIG_FILES, Arr.map(join(directory)))),
  );

const withReferences = (configFileName: string, configs: Configs): readonly string[] => {
  const found = new Set([configFileName]);
  for (const name of found) {
    const references = Option.map(configs.parsed(name), (config) => config.references);
    for (const reference of Option.getOrElse(references, Arr.empty)) {
      found.add(reference);
    }
  }
  return [...found];
};

export const configOf = (fileName: string, configs: Configs): Option.Option<string> => {
  const lists = (name: string): boolean =>
    Option.exists(configs.parsed(name), (config) => config.lists(fileName));
  const contains = (name: string): boolean =>
    lists(name) ||
    (Option.exists(configs.parsed(name), ({ takesImports }) => takesImports) &&
      configs.imports(name, fileName));
  const isListedBelow = (name: string): boolean =>
    pipe(
      withReferences(name, configs),
      Arr.some((below) => below !== name && lists(below)),
    );
  const nearest = (accepts: (name: string) => boolean): Option.Option<string> =>
    pipe(
      configsAbove(fileName),
      Arr.findFirst((name) => pipe(withReferences(name, configs), Arr.findFirst(accepts))),
    );
  return nearest((name) => !isListedBelow(name) && contains(name)).pipe(
    Option.orElse(() => nearest(contains)),
  );
};
