import { pathToFileURL } from "node:url";

import { library } from "@r_masseater/msch/library";
import type { LibraryOptions } from "@r_masseater/msch/library";
import { LOCKED } from "@r_masseater/msch/locked-inputs";
import { toJson } from "@r_masseater/node-repo/text";
import type { CheckPackageOptions, CheckResult } from "@r_masseater/vite-plus-adopt/attw";
import { Array as Arr, Effect, Function, Option, Record as Rec, pipe } from "effect";
import type { UserConfig } from "vite-plus";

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
export const shims: Readonly<Record<string, string>> = {
  "ts-api-utils": local("ts-api-utils.ts"),
  "@typescript-eslint/utils": local("typescript-eslint-utils.ts"),
  "@typescript-eslint/typescript-estree": local(
    "../node_modules/@typescript-eslint/typescript-estree/dist/simple-traverse.js",
  ),
};

/** @hime5 eslint-port.vite.shim-aliases */
export const shimAliases = pipe(
  Rec.toEntries(shims),
  Arr.map(([name, replacement]) => ({
    find: new RegExp(`^${name}$`, "u"),
    replacement,
  })),
);

/** @hime5 eslint-port.vite.typescript-default-plugin */
export const typescriptDefault = {
  name: "typescript-default-export",
  enforce: "pre",
  resolveId: (id: string): string | undefined =>
    Option.getOrUndefined(Option.liftPredicate(VIRTUAL_TYPESCRIPT, () => id === "typescript")),
  load: (id: string): string | undefined =>
    Option.getOrUndefined(
      Option.liftPredicate(TYPESCRIPT_DEFAULT_MODULE, () => id === VIRTUAL_TYPESCRIPT),
    ),
} as const;

/** @hime5 eslint-port.vite.test-aliases */
export const testAliases = [
  { find: "@typescript-eslint/rule-tester", replacement: local("../upstream/rule-tester.ts") },
  { find: "vitest", replacement: "vite-plus/test" },
] as const;

const checkWithVpTools = (
  tarball: Uint8Array,
  options: CheckPackageOptions,
): Effect.Effect<CheckResult> =>
  Effect.promise(() => import("@r_masseater/vite-plus-adopt/attw")).pipe(
    Effect.flatMap((attw) =>
      Effect.promise(() => attw.checkPackage(attw.createPackageFromTarballData(tarball), options)),
    ),
  );

/** @hime5 eslint-port.vite.attw-module */
export const attwModule = {
  createPackageFromTarballData: Function.identity,
  checkPackage: (tarball: Uint8Array, options: CheckPackageOptions): Promise<CheckResult> =>
    Effect.runPromise(checkWithVpTools(tarball, options)),
};

/** @hime5 eslint-port.vite.port-options */
export interface PortOptions {
  readonly upstreamPlugins: readonly NonNullable<UserConfig["plugins"]>[number][];
  readonly aliases?: readonly { readonly find: string; readonly replacement: string }[];
  readonly inline: readonly (string | RegExp)[];
  readonly include: readonly string[];
}

export type PortSettings = Pick<UserConfig, "plugins" | "resolve" | "test">;

/** @hime5 eslint-port.vite.kept-out */
const KEPT_OUT = String.raw`effect(?:\/|$)|tsrs\/|@r_masseater\/oxlint-typed-rules(?:\/|$)|@effect\/platform-node-shared(?:\/|$)`;

/** @hime5 eslint-port.vite.fixture-inputs */
const FIXTURE_INPUTS = ["!.fixtures", "!.fixtures/**"];

export const portPack = (directory: string): LibraryOptions => ({
  directory,
  inputOptions: { experimental: { attachDebugInfo: "none" } },
  plugins: [typescriptDefault],
  alias: shims,
  deps: {
    alwaysBundle: [new RegExp(`^(?!${KEPT_OUT})`, "u")],
    neverBundle: [new RegExp(`^(?:${KEPT_OUT})`, "u")],
  },
  dts: { generator: "oxc" },
  attw: { module: attwModule, profile: "esm-only", level: "error" },
});

/** @hime5 eslint-port.vite.port-tasks */
export const portTasks = {
  build: { command: "vp pack", cache: { input: [...LOCKED.input, ...FIXTURE_INPUTS] } },
  test: { command: "vp test run", dependsOn: ["build"], cache: LOCKED },
  size: { command: "size-limit", dependsOn: ["build"] },
};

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

export const portSettings = (
  directory: string,
  { upstreamPlugins, aliases = [], inline, include }: PortOptions,
): PortSettings => ({
  plugins: [...upstreamPlugins, typescriptDefault],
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
    Effect.promise(() => library(portPack(directory))).pipe(
      Effect.andThen((pack) => Effect.succeed({ ...portSettings(directory, options), pack })),
    ),
  );
