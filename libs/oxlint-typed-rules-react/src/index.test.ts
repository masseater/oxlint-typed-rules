import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { deepStrictEqual } from "@effect/vitest/utils";
import { bundlesTheCompatLayerForTypescript } from "@r_masseater/eslint-port/packed-compat";
import { Effect, Layer, Option } from "effect";

import eslintReact from "./index.ts";

/** @hime5 oxlint-typed-rules-react.test.index.indexes-known-configs */
const indexesKnownConfigsWithoutUndefined = Effect.sync(() => {
  const reactRules: Readonly<Record<string, unknown>> | undefined =
    eslintReact.configs["strict-typescript"].rules;
  deepStrictEqual(Option.isSome(Option.fromNullishOr(reactRules)), true);
});

layer(Layer.empty)("react plugin", (it) => {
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
