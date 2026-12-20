import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { deepStrictEqual } from "@effect/vitest/utils";
import type { UpstreamPlugin } from "@r_masseater/eslint-port";
import { bundlesTheCompatLayerForTypescript } from "@r_masseater/eslint-port/packed-compat";
import { Array as Arr, Effect, Layer, Option, Record, String as Str, pipe } from "effect";

import tanstackQuery from "./query.ts";
import tanstackRouter from "./router.ts";

/** @hime5 oxlint-typed-rules-tanstack.test.plugins.config */
type Config = UpstreamPlugin<string>["configs"][string];

/** @hime5 oxlint-typed-rules-tanstack.test.plugins.configs */
type Configs = Readonly<Record<string, Config>>;

const configuredRules = (configs: Configs, name: string): readonly string[] =>
  pipe(
    Record.get(configs, name),
    Option.flatMap(({ rules }) => Option.fromNullishOr(rules)),
    Option.map(Record.keys),
    Option.getOrElse((): readonly string[] => []),
  );

const missingRules = (
  pluginName: string,
  configs: Configs,
  ruleIds: readonly string[],
): readonly string[] =>
  pipe(
    Record.keys(configs),
    Arr.flatMap((name) => configuredRules(configs, name)),
    Arr.filter((key) => !Arr.contains(ruleIds, Str.replace(`${pluginName}/`, "")(key))),
  );

/** @hime5 oxlint-typed-rules-tanstack.test.plugins.names-configured-rules */
const namesConfiguredRulesAfterThePlugin = Effect.sync(() => {
  deepStrictEqual(
    Arr.contains(
      configuredRules(tanstackQuery.configs, "flat/recommended-strict"),
      "tanstack-query/prefer-query-options",
    ),
    true,
  );
  deepStrictEqual(
    Record.get(tanstackRouter.configs, "flat/recommended"),
    Option.some<Config>({
      rules: {
        "tanstack-router/create-route-property-order": "warn",
        "tanstack-router/route-param-names": "error",
      },
    }),
  );
});

/** @hime5 oxlint-typed-rules-tanstack.test.plugins.indexes-known-configs */
const indexesKnownConfigsWithoutUndefined = Effect.sync(() => {
  const queryRules: Config["rules"] = tanstackQuery.configs["flat/recommended"].rules;
  deepStrictEqual(Option.isSome(Option.fromNullishOr(queryRules)), true);
});

/** @hime5 oxlint-typed-rules-tanstack.test.plugins.configures-existing-rules */
const configuresOnlyExistingRules = Effect.sync(() => {
  deepStrictEqual(
    [
      ...missingRules(
        tanstackQuery.meta.name,
        tanstackQuery.configs,
        Record.keys(tanstackQuery.rules),
      ),
      ...missingRules(
        tanstackRouter.meta.name,
        tanstackRouter.configs,
        Record.keys(tanstackRouter.rules),
      ),
    ],
    [],
  );
});

layer(Layer.empty)("tanstack plugins", (it) => {
  it.effect(
    "names the configured rules after the plugin",
    () => namesConfiguredRulesAfterThePlugin,
  );

  it.effect("configures only rules the plugin has", () => configuresOnlyExistingRules);

  it.effect(
    "indexes the known configs without undefined",
    () => indexesKnownConfigsWithoutUndefined,
  );
});

layer(nodeServices)("packed plugin", (it) => {
  it.effect("stands in for typescript", () =>
    bundlesTheCompatLayerForTypescript(new URL("..", import.meta.url).pathname, true),
  );
});
