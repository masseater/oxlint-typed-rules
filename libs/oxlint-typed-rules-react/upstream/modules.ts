import { groupOf, toJson } from "@r_masseater/quinvaro";
import { Array as Arr, Option, String as Str } from "effect";

import { upstreamModules, virtual } from "@r_masseater/eslint-port/rule-modules";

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

/** @hime5 oxlint-typed-rules-react.upstream-modules.react-spec */
const REACT_SPEC =
  /\/upstream\/react\/plugins\/eslint-plugin(?:-react-(?<plugin>[a-z-]+))?\/src\/rules\/(?<rule>[^/]+)\/[^/]+\.spec\.ts$/u;

/** @hime5 oxlint-typed-rules-react.upstream-modules.unstable */
const UNSTABLE = "unstable";

/** @hime5 oxlint-typed-rules-react.upstream-modules.react */
const react = upstreamModules({
  name: "react",
  resolve: (id, importer) =>
    groupIn(REACT_SPEC, "rule", importer).pipe(
      Option.filter((rule) => id === `./${rule}`),
      Option.map((rule) => {
        const plugin = Option.getOrElse(groupIn(REACT_SPEC, "plugin", importer), () => UNSTABLE);
        return virtual(`${plugin}/${rule}`);
      }),
    ),
  load: (payload) => {
    const [plugin, rule] = pairOf(payload);
    return moduleSource(
      pluginImport("src/index.ts"),
      `export const RULE_NAME = ${toJson(rule)};`,
      `export default plugin.rules[${toJson(`${plugin}-${rule}`)}];`,
    );
  },
});

/** @hime5 oxlint-typed-rules-react.upstream-modules.upstream-plugins */
export const upstreamPlugins = [react] as const;
