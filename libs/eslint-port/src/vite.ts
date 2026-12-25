import { pathToFileURL } from "node:url";

import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { toJson, withoutSuffix } from "@r_masseater/quinvaro";
import * as attw from "@r_masseater/vpa-attw/module";
import { Array as Arr, Effect, Option, Record as Rec, String as Str, pipe } from "effect";
import type { Plugin, UserConfig } from "vite-plus";

type LibraryOptions = Parameters<typeof library>[0];

const local = (path: string): string => new URL(path, import.meta.url).pathname;

/** @hime5 eslint-port.vite.virtual-typescript */
const VIRTUAL_TYPESCRIPT = "\0typescript-default";

/** @hime5 eslint-port.vite.ts-compat */
const TS_COMPAT = toJson(local("ts-compat.ts"));

const moduleSource = (...lines: readonly string[]): string => Arr.join(lines, "\n");

/** @hime5 eslint-port.vite.typescript-default-module */
const TYPESCRIPT_DEFAULT_MODULE = moduleSource(
  `import { ts } from ${TS_COMPAT};`,
  `export * from ${TS_COMPAT};`,
  "export default ts;",
);

/** @hime5 eslint-port.vite.shims */
const SHIMS: Readonly<Record<string, string>> = {
  "ts-api-utils": local("ts-api-utils.ts"),
  "@typescript-eslint/utils": local("typescript-eslint-utils.ts"),
  "@typescript-eslint/typescript-estree": local(
    "../node_modules/@typescript-eslint/typescript-estree/dist/simple-traverse.js",
  ),
};

/** @hime5 eslint-port.vite.shim-aliases */
const shimAliases = pipe(
  Rec.toEntries(SHIMS),
  Arr.map(([name, replacement]) => ({
    find: new RegExp(`^${name}$`, "u"),
    replacement,
  })),
);

/** @hime5 eslint-port.vite.node-module */
const NODE_MODULE = "node:module";

/** @hime5 eslint-port.vite.stand-in-plugin */
interface StandInPlugin {
  readonly name: string;
  readonly enforce: "pre";
  readonly resolveId: (id: string, importer: string | undefined) => string | undefined;
  readonly load: (id: string) => string | undefined;
}

const isInPackage =
  (importer: string) =>
  (name: string): boolean =>
    Str.includes(`/node_modules/${name}/`)(importer);

const typescriptStandIn = (requiringPackages: readonly string[]): StandInPlugin => {
  const standIns: Readonly<Record<string, (importer: string) => Option.Option<string>>> = {
    typescript: () => Option.some(VIRTUAL_TYPESCRIPT),
    [NODE_MODULE]: (importer) =>
      Option.liftPredicate(local("node-module.ts"), () =>
        pipe(requiringPackages, Arr.some(isInPackage(importer))),
      ),
  };
  return {
    name: "typescript-stand-in",
    enforce: "pre",
    resolveId: (id, importer = "") =>
      Rec.get(standIns, id).pipe(
        Option.flatMap((standInFor) => standInFor(importer)),
        Option.getOrUndefined,
      ),
    load: (id) =>
      Option.getOrUndefined(
        Option.liftPredicate(TYPESCRIPT_DEFAULT_MODULE, () => id === VIRTUAL_TYPESCRIPT),
      ),
  };
};

/** @hime5 eslint-port.vite.stood-in-built-ins */
const STOOD_IN_BUILT_INS = [NODE_MODULE, "node:url"];

/** @hime5 eslint-port.vite.test-aliases */
const testAliases = [
  { find: "@typescript-eslint/rule-tester", replacement: local("../upstream/rule-tester.ts") },
  { find: "vitest", replacement: "vite-plus/test" },
  ...pipe(
    STOOD_IN_BUILT_INS,
    Arr.map((name) => ({ find: name, replacement: name })),
  ),
];

/** @hime5 eslint-port.vite.examples-query */
const EXAMPLES_QUERY = "?examples";

/** @hime5 eslint-port.vite.example-stand-ins */
const EXAMPLE_STAND_INS: Readonly<Record<string, string>> = {
  vitest: local("upstream-examples/test-api.ts"),
  "vite-plus/lint/plugins-dev": local("upstream-examples/rule-tester.ts"),
};

/** @hime5 eslint-port.vite.upstream-file */
const UPSTREAM_FILE = /^\/.*\/upstream\/.*\.ts$/u;

const asExamples = (id: string): string => {
  if (UPSTREAM_FILE.test(id)) {
    return `${id}${EXAMPLES_QUERY}`;
  }
  return id;
};

/** @hime5 eslint-port.vite.upstream-examples-plugin */
const upstreamExamples: Plugin = {
  name: "upstream-examples",
  enforce: "pre",
  resolveId(id, importer = "") {
    const resolveFrom = (from: string): Promise<string | undefined> =>
      Effect.promise(() => this.resolve(id, from, { skipSelf: true })).pipe(
        Effect.map((resolved) => Option.fromNullishOr(resolved)),
        Effect.map(Option.map((found) => asExamples(found.id))),
        Effect.map(Option.getOrUndefined),
        Effect.runPromise,
      );
    return Option.liftPredicate(importer, Str.endsWith(EXAMPLES_QUERY)).pipe(
      Option.map(withoutSuffix(EXAMPLES_QUERY)),
      Option.map((from) =>
        Option.getOrElse(Rec.get(EXAMPLE_STAND_INS, id), () => resolveFrom(from)),
      ),
      Option.getOrUndefined,
    );
  },
};

/** @hime5 eslint-port.vite.port-options */
interface PortOptions {
  readonly upstreamPlugins: readonly NonNullable<UserConfig["plugins"]>[number][];
  readonly aliases?: readonly { readonly find: string; readonly replacement: string }[];
  readonly requiringTypescript?: readonly string[];
  readonly inline: readonly (string | RegExp)[];
  readonly include: readonly string[];
}

type PortSettings = Pick<UserConfig, "plugins" | "resolve" | "test">;

/** @hime5 eslint-port.vite.kept-out */
const KEPT_OUT = String.raw`effect(?:\/|$)|tsrs\/|@r_masseater\/oxlint-typed-rules(?:\/|$)|@effect\/platform-node-shared(?:\/|$)`;

/** @hime5 eslint-port.vite.fixture-inputs */
const FIXTURE_INPUTS = ["!.fixtures", "!.fixtures/**"];

const portPack = (
  directory: string,
  { requiringTypescript = [] }: Pick<PortOptions, "requiringTypescript">,
): LibraryOptions => ({
  directory,
  inputOptions: { experimental: { attachDebugInfo: "none" } },
  plugins: [typescriptStandIn(requiringTypescript)],
  alias: SHIMS,
  deps: {
    alwaysBundle: [new RegExp(`^(?!${KEPT_OUT})`, "u")],
    neverBundle: [new RegExp(`^(?:${KEPT_OUT})`, "u")],
  },
  dts: { generator: "oxc" },
  attw: { module: attw, profile: "esm-only", level: "error" },
});

/** @hime5 eslint-port.vite.port-tasks */
const PORT_TASKS = {
  build: { command: "vp pack", cache: { input: [...lockedCache().input, ...FIXTURE_INPUTS] } },
  test: { command: "vp test run", dependsOn: ["build"], cache: lockedCache() },
  size: { command: "size-limit", dependsOn: ["build"] },
};

export const portTasks = (): typeof PORT_TASKS => PORT_TASKS;

const aliasesOf =
  (directory: string) =>
  (
    aliases: NonNullable<PortOptions["aliases"]>,
  ): readonly { find: string; replacement: string }[] =>
    pipe(
      aliases,
      Arr.map(({ find, replacement }) => ({
        find,
        replacement: new URL(replacement, pathToFileURL(`${directory}/`)).pathname,
      })),
    );

const portSettings = (
  directory: string,
  { upstreamPlugins, aliases = [], requiringTypescript = [], inline, include }: PortOptions,
): PortSettings => ({
  plugins: [upstreamExamples, ...upstreamPlugins, typescriptStandIn(requiringTypescript)],
  resolve: { alias: [...shimAliases, ...testAliases, ...aliasesOf(directory)(aliases)] },
  test: {
    isolate: false,
    globals: true,
    testTimeout: 120_000,
    server: { deps: { inline: [...inline] } },
    include: [...include],
  },
});

export const portConfig = (
  directory: string,
  options: PortOptions,
): Promise<PortSettings & Pick<UserConfig, "pack">> =>
  Effect.runPromise(
    Effect.promise(() => library(portPack(directory, options))).pipe(
      Effect.andThen((pack) => Effect.succeed({ ...portSettings(directory, options), pack })),
    ),
  );
