import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, Order, Record as Rec, pipe } from "effect";
import { array, constantFrom, record, uniqueArray } from "fast-check";

import { plainRules, upstreamPlugin } from "./upstream-plugin.ts";
import type { Severity } from "./upstream-plugin.ts";

/** @hime5 eslint-port.test.upstream-plugin.runs */
const RUNS = 300;

/** @hime5 eslint-port.test.upstream-plugin.first-seed */
const FIRST_SEED = 1;

/** @hime5 eslint-port.test.upstream-plugin.checkpoint */
const PLUGIN = "plugin";

/** @hime5 eslint-port.test.upstream-plugin.setting */
interface Setting {
  readonly rule: string;
  readonly severity: Severity;
}

/** @hime5 eslint-port.test.upstream-plugin.severities */
type Severities = Readonly<Record<string, Severity>>;

/** @hime5 eslint-port.test.upstream-plugin.plan */
interface Plan {
  readonly name: string;
  readonly upstreamPrefix: string;
  readonly legacy: readonly Setting[];
  readonly flat: readonly (readonly Setting[])[];
  readonly rules: readonly string[];
  readonly helpers: readonly string[];
}

/** @hime5 eslint-port.test.upstream-plugin.seen */
interface Seen {
  readonly name: string;
  readonly rules: readonly string[];
  readonly legacy: Severities;
  readonly flat: Severities;
}

/** @hime5 eslint-port.test.upstream-plugin.rule-arbitrary */
const ruleName = constantFrom("exhaustive-deps", "no-key", "with-where");

/** @hime5 eslint-port.test.upstream-plugin.settings-arbitrary */
const settings = array(
  record<Setting>({ rule: ruleName, severity: constantFrom<Severity[]>("error", "warn", "off") }),
  { maxLength: 4 },
);

/** @hime5 eslint-port.test.upstream-plugin.helper-arbitrary */
const helperName = constantFrom("version", "create-rule");

const create = (): Readonly<Record<string, never>> => ({});

const severitiesUnder =
  (prefix: string) =>
  (configured: readonly Setting[]): Severities =>
    pipe(
      configured,
      Arr.map(({ rule, severity }) => [`${prefix}/${rule}`, severity] as const),
      Rec.fromEntries,
    );

const valueOf = ({ value }: Observation): unknown => value;

oracleProperty<Plan, Seen>({
  id: "eslint-port.upstream-plugin",
  owns: [
    "src/upstream-plugin/upstream-plugin.ts#upstreamPlugin",
    "src/upstream-plugin/upstream-plugin.ts#plainRules",
  ],
  law: {
    statement:
      "The plugin has the name it is given, the upstream exports that create a visitor as its rules, and every upstream config with its severities, each rule named after the plugin instead of the upstream prefix. Of the entries of a flat config, the last one that sets a rule wins.",
    authority: "libs/oxlint-typed-rules-tanstack/README.md",
    limits: "Three rules, and flat configs of up to three entries with up to four settings each.",
  },
  histories: {
    arbitrary: record<Plan>({
      name: constantFrom("tanstack-query", "@eslint-react", "drizzle"),
      upstreamPrefix: constantFrom("@tanstack/query", "drizzle", "@scope/plugin/group"),
      legacy: settings,
      flat: array(settings, { maxLength: 3 }),
      rules: uniqueArray(ruleName),
      helpers: uniqueArray(helperName),
    }),
    runs: RUNS,
    fixedSeeds: [FIRST_SEED],
  },
  model: ({ name, legacy, flat, rules }) => ({
    name,
    rules: Arr.sort(rules, Order.String),
    legacy: severitiesUnder(name)(legacy),
    flat: severitiesUnder(name)(Arr.flatten(flat)),
  }),
  driver: ({ name, upstreamPrefix, legacy, flat, rules, helpers }, observe) => {
    const entryOf = (configured: readonly Setting[]): { readonly rules: Severities } => ({
      rules: severitiesUnder(upstreamPrefix)(configured),
    });
    const upstream = {
      rules: {
        ...Rec.fromIterableWith(rules, (rule) => [rule, { create }]),
        ...Rec.fromIterableWith(helpers, (helper) => [helper, { meta: {} }]),
      },
      configs: { legacy: entryOf(legacy), flat: pipe(flat, Arr.map(entryOf)) },
    };
    const plugin = upstreamPlugin(name, upstream, plainRules);
    observe(PLUGIN, {
      name: plugin.meta.name,
      rules: Arr.sort(Rec.keys(plugin.rules), Order.String),
      legacy: plugin.configs.legacy.rules,
      flat: plugin.configs.flat.rules,
    });
  },
  check: (_plan, observations, expected) =>
    differs(PLUGIN, "upstream configs and rules", pipe(observations, Arr.map(valueOf)), [
      expected,
    ]) ?? pass,
});
