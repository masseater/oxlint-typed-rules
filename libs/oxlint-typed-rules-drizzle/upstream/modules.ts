import { groupOf, toJson } from "@r_masseater/node-repo/text";
import { Array as Arr, Option } from "effect";
import { upstreamModules, virtual } from "@r_masseater/eslint-port/rule-modules";

const local = (path: string): string => new URL(path, import.meta.url).pathname;

const moduleSource = (...lines: readonly string[]): string => Arr.join(lines, "\n");

const pluginImport = (path: string): string =>
  `import plugin from ${toJson(local(`../${path}`))};`;

const groupIn = (pattern: Readonly<RegExp>, name: string, text: string): Option.Option<string> =>
  groupOf(name)(pattern.exec(text));

const pluginRule = (path: string) => (rule: string) =>
  moduleSource(pluginImport(path), `export default plugin.rules[${toJson(rule)}];`);

/** @hime5 oxlint-typed-rules-drizzle.upstream-modules.drizzle-test */
const DRIZZLE_TEST = /\/upstream\/drizzle\/tests\/[^/]+\.ts$/u;

/** @hime5 oxlint-typed-rules-drizzle.upstream-modules.drizzle-rule */
const DRIZZLE_RULE = /^\.\.\/src\/(?<rule>[a-z-]+)$/u;

/** @hime5 oxlint-typed-rules-drizzle.upstream-modules.drizzle */
const drizzle = upstreamModules({
  name: "drizzle",
  resolve: (id, importer) =>
    Option.liftPredicate(importer, (candidate) => DRIZZLE_TEST.test(candidate)).pipe(
      Option.flatMap(() => groupIn(DRIZZLE_RULE, "rule", id)),
      Option.map(virtual),
    ),
  load: pluginRule("src/index.ts"),
});

/** @hime5 oxlint-typed-rules-drizzle.upstream-modules.upstream-plugins */
export const upstreamPlugins = [drizzle] as const;
