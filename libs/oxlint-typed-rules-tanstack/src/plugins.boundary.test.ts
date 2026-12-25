import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import {
  bundlesTheCompatLayerForTypescript,
  packsTheRules,
} from "@r_masseater/eslint-port/packed-compat";

import tanstackQuery from "./query.ts";
import tanstackRouter from "./router.ts";
import tanstackStart from "./start.ts";

layer(nodeServices)("packed plugins", (it) => {
  it.effect("stand in for typescript", () =>
    bundlesTheCompatLayerForTypescript(new URL("..", import.meta.url).pathname, true),
  );

  it.effect("have the rules of the query source", () =>
    packsTheRules(new URL("../dist/query.mjs", import.meta.url).href, tanstackQuery.rules),
  );

  it.effect("have the rules of the router source", () =>
    packsTheRules(new URL("../dist/router.mjs", import.meta.url).href, tanstackRouter.rules),
  );

  it.effect("have the rules of the start source", () =>
    packsTheRules(new URL("../dist/start.mjs", import.meta.url).href, tanstackStart.rules),
  );
});
