import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { deepStrictEqual } from "@effect/vitest/utils";
import { bundlesTheCompatLayerForTypescript } from "@r_masseater/eslint-port/packed-compat";
import { Array as Arr, Effect, Layer, Record, String as Str, pipe } from "effect";

import drizzle from "./index.ts";

/** @hime5 oxlint-typed-rules-drizzle.test.index.keeps-drizzle-configs */
const keepsDrizzleConfigs = Effect.sync(() => {
  deepStrictEqual(drizzle.configs.recommended, {
    rules: {
      "drizzle/enforce-delete-with-where": "error",
      "drizzle/enforce-update-with-where": "error",
    },
  });
});

/** @hime5 oxlint-typed-rules-drizzle.test.index.configures-existing-rules */
const configuresOnlyExistingRules = Effect.sync(() => {
  const ruleIds = Record.keys(drizzle.rules);
  const configured = pipe(
    Record.values(drizzle.configs),
    Arr.flatMap(({ rules }) =>
      pipe(Record.keys(rules ?? {}), Arr.map(Str.replace(`${drizzle.meta.name}/`, ""))),
    ),
  );
  deepStrictEqual(
    pipe(
      configured,
      Arr.filter((rule) => !Arr.contains(ruleIds, rule)),
    ),
    [],
  );
});

layer(Layer.empty)("drizzle plugin", (it) => {
  it.effect("keeps the drizzle configs", () => keepsDrizzleConfigs);

  it.effect("configures only rules the plugin has", () => configuresOnlyExistingRules);
});

layer(nodeServices)("packed plugin", (it) => {
  it.effect("stands in for typescript", () =>
    bundlesTheCompatLayerForTypescript(new URL("..", import.meta.url).pathname, false),
  );
});
