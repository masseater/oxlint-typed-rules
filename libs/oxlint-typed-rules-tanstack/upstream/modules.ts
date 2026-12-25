import { groupOf, toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Option, Record as Rec, String as Str } from "effect";

import { file, upstreamModules, virtual } from "@r_masseater/eslint-port/rule-modules";

const local = (path: string): string => new URL(path, import.meta.url).pathname;

const moduleSource = (...lines: readonly string[]): string => Arr.join(lines, "\n");

const pluginImport = (path: string): string =>
  `import plugin from ${toJson(local(`../${path}`))};`;

const groupIn = (pattern: Readonly<RegExp>, name: string, text: string): Option.Option<string> =>
  groupOf(name)(pattern.exec(text));

const pairOf = (payload: string): readonly [string, string] => {
  const [plugin = "", rule = ""] = Str.split(payload, "/");
  return [plugin, rule];
};

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.tanstack-test */
const TANSTACK_TEST =
  /\/upstream\/tanstack-(?<plugin>query|router)\/(?:.+\/)?src\/__tests__\/[^/]+\.ts$/u;

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.tanstack-rule */
const TANSTACK_RULE = /^\.\.\/rules\/(?<rule>[^/]+)\/\k<rule>\.rule$/u;

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.parser */
const PARSER = "parser";

const tanstackSource = (plugin: string, path: string): string =>
  local(`../node_modules/@tanstack/eslint-plugin-${plugin}/src/${path}.ts`);

const tanstackModuleOf = (plugin: string, id: string) =>
  Option.liftPredicate(id, (candidate) => Str.startsWith("../")(candidate)).pipe(
    Option.map((inside) =>
      groupIn(TANSTACK_RULE, "rule", inside).pipe(
        Option.match({
          onSome: (rule) => virtual(`${plugin}/${rule}`),
          onNone: () => file(tanstackSource(plugin, Str.slice(3)(inside))),
        }),
      ),
    ),
    Option.orElse(() =>
      Option.liftPredicate(virtual(PARSER), () => id === "@typescript-eslint/parser"),
    ),
  );

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.typed-rule */
const TYPED_RULE = "prefer-structural-sharing";

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.stand-ins */
const STAND_INS: Readonly<Record<string, string>> = {
  "../index": "plugin.ts",
  [`../rules/${TYPED_RULE}/${TYPED_RULE}.rule`]: "rule.ts",
  eslint: "eslint.ts",
  "node:module": "node-module.ts",
  "node:url": "node-url.ts",
  typescript: "typescript.ts",
  [local("../../eslint-port/upstream/rule-tester.ts")]: "rule-tester.ts",
};

const isTypedRuleTest = Str.endsWith(`/${TYPED_RULE}.rule.test.ts`);

const standInOf = (id: string, importer: string) =>
  Option.liftPredicate(id, () => isTypedRuleTest(importer)).pipe(
    Option.flatMap((specifier) => Rec.get(STAND_INS, specifier)),
    Option.map((name) => file(local(`stand-ins/${name}`))),
  );

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.tanstack */
const tanstack = upstreamModules({
  name: "tanstack",
  resolve: (id, importer) =>
    groupIn(TANSTACK_TEST, "plugin", importer).pipe(
      Option.flatMap((plugin) =>
        Option.orElse(standInOf(id, importer), () => tanstackModuleOf(plugin, id)),
      ),
    ),
  load: (payload) => {
    if (payload === PARSER) return 'export const meta = { name: "oxc" };';
    const [plugin, rule] = pairOf(payload);
    return moduleSource(
      pluginImport(`src/${plugin}.ts`),
      `export * from ${toJson(tanstackSource(plugin, `rules/${rule}/${rule}.rule`))};`,
      `export const name = ${toJson(rule)};`,
      `export const rule = plugin.rules[${toJson(rule)}];`,
    );
  },
});

/** @hime5 oxlint-typed-rules-tanstack.upstream-modules.upstream-plugins */
export const upstreamPlugins = [tanstack] as const;
