import { pathToFileURL } from "node:url";

import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import { withoutSuffix } from "@r_masseater/quinvaro";
import * as attw from "@r_masseater/vpa-attw/module";
import { Array as Arr, Effect, Option, Record as Rec, String as Str, flow, pipe } from "effect";
import type { Plugin, UserConfig } from "vite-plus";

type LibraryOptions = Parameters<typeof library>[0];

/** @hime5 eslint-port.vite.shims */
const SHIMS = {
  "@typescript-eslint/utils": new URL("../upstream/typescript-eslint-utils.ts", import.meta.url)
    .pathname,
};

/** @hime5 eslint-port.vite.shim-aliases */
const shimAliases = pipe(
  Rec.toEntries(SHIMS),
  Arr.map(([name, replacement]) => ({
    find: new RegExp(`^${name}$`, "u"),
    replacement,
  })),
);

/** @hime5 eslint-port.vite.test-aliases */
const testAliases = [
  {
    find: "@typescript-eslint/rule-tester",
    replacement: new URL("../upstream/rule-tester.ts", import.meta.url).pathname,
  },
  { find: "vitest", replacement: "vite-plus/test" },
];

/** @hime5 eslint-port.vite.examples-query */
const EXAMPLES_QUERY = "?examples";

/** @hime5 eslint-port.vite.example-stand-ins */
const EXAMPLE_STAND_INS: Readonly<Record<string, string>> = {
  vitest: new URL("../upstream/examples/test-api.ts", import.meta.url).pathname,
  "vite-plus/lint/plugins-dev": new URL("../upstream/examples/rule-tester.ts", import.meta.url)
    .pathname,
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
  readonly inline: readonly (string | RegExp)[];
  readonly include: readonly string[];
}

type PortSettings = Pick<UserConfig, "plugins" | "resolve" | "test">;

/** @hime5 eslint-port.vite.kept-out */
const KEPT_OUT = String.raw`effect(?:\/|$)|tsrs\/|@r_masseater\/oxlint-typed-rules(?:\/|$)|@effect\/platform-node-shared(?:\/|$)`;

/** @hime5 eslint-port.vite.fixture-inputs */
const FIXTURE_INPUTS = ["!.fixtures", "!.fixtures/**"];

const portPack = (directory: string): LibraryOptions => ({
  directory,
  inputOptions: { experimental: { attachDebugInfo: "none" } },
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
  { upstreamPlugins, aliases = [], inline, include }: PortOptions,
): PortSettings => ({
  plugins: [upstreamExamples, ...upstreamPlugins],
  resolve: { alias: [...shimAliases, ...testAliases, ...aliasesOf(directory)(aliases)] },
  test: {
    isolate: false,
    globals: true,
    testTimeout: 120_000,
    server: { deps: { inline: [...inline] } },
    include: [...include],
  },
});

const packedSettings = Effect.fnUntraced(function* packedSettings(
  directory: string,
  options: PortOptions,
): Effect.fn.Return<Pick<UserConfig, "pack"> & PortSettings> {
  const pack = yield* Effect.promise(() => library(portPack(directory)));
  return { ...portSettings(directory, options), pack };
});

export const portConfig = flow(packedSettings, Effect.runPromise);
