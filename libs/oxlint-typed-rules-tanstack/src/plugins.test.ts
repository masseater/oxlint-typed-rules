import type upstreamQuery from "@tanstack/eslint-plugin-query";
import type upstreamRouter from "@tanstack/eslint-plugin-router";
import type upstreamStart from "@tanstack/eslint-plugin-start";
import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, Record as Rec, pipe } from "effect";

import tanstackQuery from "./query.ts";
import tanstackRouter from "./router.ts";
import tanstackStart from "./start.ts";

/** @hime5 oxlint-typed-rules-tanstack.test.configs.checkpoint */
const CONFIG = "config";

/** @hime5 oxlint-typed-rules-tanstack.test.configs.query-recommended */
const QUERY_RECOMMENDED = {
  "tanstack-query/exhaustive-deps": "error",
  "tanstack-query/no-rest-destructuring": "warn",
  "tanstack-query/stable-query-client": "error",
  "tanstack-query/no-unstable-deps": "error",
  "tanstack-query/infinite-query-property-order": "error",
  "tanstack-query/no-void-query-fn": "error",
  "tanstack-query/mutation-property-order": "error",
};

/** @hime5 oxlint-typed-rules-tanstack.test.configs.query-strict */
const QUERY_STRICT = { ...QUERY_RECOMMENDED, "tanstack-query/prefer-query-options": "error" };

/** @hime5 oxlint-typed-rules-tanstack.test.configs.router-recommended */
const ROUTER_RECOMMENDED = {
  "tanstack-router/create-route-property-order": "warn",
  "tanstack-router/route-param-names": "error",
};

/** @hime5 oxlint-typed-rules-tanstack.test.configs.router-react */
const ROUTER_REACT = {
  ...ROUTER_RECOMMENDED,
  "tanstack-router/no-unselected-router-state": "warn",
};

/** @hime5 oxlint-typed-rules-tanstack.test.configs.router-type-checked */
const ROUTER_TYPE_CHECKED = {
  ...ROUTER_REACT,
  "tanstack-router/prefer-structural-sharing": "warn",
};

/** @hime5 oxlint-typed-rules-tanstack.test.configs.start-recommended */
const START_RECOMMENDED = {
  "tanstack-start/no-client-code-in-server-component": "error",
  "tanstack-start/no-async-client-component": "error",
};

/** @hime5 oxlint-typed-rules-tanstack.test.configs.config-name */
type ConfigName =
  | `start ${keyof typeof upstreamStart.configs}`
  | `query ${keyof typeof upstreamQuery.configs}`
  | `router ${keyof typeof upstreamRouter.configs}`;

/** @hime5 oxlint-typed-rules-tanstack.test.configs.expected */
const EXPECTED = {
  "start recommended": START_RECOMMENDED,
  "start flat/recommended": START_RECOMMENDED,
  "query recommended": QUERY_RECOMMENDED,
  "query recommendedStrict": QUERY_STRICT,
  "query flat/recommended": QUERY_RECOMMENDED,
  "query flat/recommended-strict": QUERY_STRICT,
  "router recommended": ROUTER_RECOMMENDED,
  "router flat/recommended": ROUTER_RECOMMENDED,
  "router react-recommended": ROUTER_REACT,
  "router flat/react-recommended": ROUTER_REACT,
  "router react-recommended-type-checked": ROUTER_TYPE_CHECKED,
  "router flat/react-recommended-type-checked": ROUTER_TYPE_CHECKED,
} satisfies Readonly<Record<ConfigName, unknown>>;

const valueOf = ({ value }: Observation): unknown => value;

oracleProperty<ConfigName, unknown>({
  id: "oxlint-typed-rules-tanstack.configs",
  owns: ["src/start.ts#plugin", "src/query.ts#plugin", "src/router.ts#plugin"],
  law: {
    statement:
      "The start, query and router plugins expose every config of their upstream plugin under its upstream name, with the upstream severities on rules named after the plugin, and each plugin has every rule that its configs turn on.",
    authority: "libs/oxlint-typed-rules-tanstack/README.md",
    limits:
      "The configs of @tanstack/eslint-plugin-start 0.1.0, @tanstack/eslint-plugin-query 5.108.9 and @tanstack/eslint-plugin-router 1.163.0.",
  },
  histories: Rec.keys(EXPECTED),
  model: (name) => ({ severities: EXPECTED[name], missing: [] }),
  driver: (name, observe) => {
    const configs: Readonly<Record<ConfigName, typeof tanstackQuery.configs.recommended>> = {
      ...Rec.mapKeys(tanstackStart.configs, (key) => `start ${key}` as const),
      ...Rec.mapKeys(tanstackQuery.configs, (key) => `query ${key}` as const),
      ...Rec.mapKeys(tanstackRouter.configs, (key) => `router ${key}` as const),
    };
    const severities = { ...configs[name].rules };
    const ids = pipe(
      [tanstackStart, tanstackQuery, tanstackRouter],
      Arr.flatMap(({ meta, rules }) =>
        pipe(
          Rec.keys(rules),
          Arr.map((rule) => `${meta.name}/${rule}`),
        ),
      ),
    );
    observe(CONFIG, { severities, missing: Arr.difference(Rec.keys(severities), ids) });
  },
  check: (_name, observations, expected) =>
    differs(CONFIG, "upstream config", pipe(observations, Arr.map(valueOf)), [expected]) ?? pass,
});
