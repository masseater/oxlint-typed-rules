import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import {
  bundlesTheCompatLayerForTypescript,
  packsTheRules,
} from "@r_masseater/eslint-port/packed-compat";

import eslintReact from "./index.ts";

layer(nodeServices)("packed plugin", (it) => {
  it.effect("stands in for typescript", () =>
    bundlesTheCompatLayerForTypescript(new URL("..", import.meta.url).pathname, true),
  );

  it.effect("has the rules of the source", () =>
    packsTheRules(new URL("../dist/index.mjs", import.meta.url).href, eslintReact.rules),
  );
});
