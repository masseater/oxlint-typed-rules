import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { leavesTypescriptOut, packsTheRules } from "@r_masseater/eslint-port/packed-plugin";

import { plugin as drizzle } from "./oxlint-typed-rules-drizzle.ts";

layer(nodeServices)("packed plugin", (it) => {
  it.effect("leaves typescript out", () =>
    leavesTypescriptOut(new URL("..", import.meta.url).pathname),
  );

  it.effect("has the rules of the source", () =>
    packsTheRules(new URL("../dist/index.mjs", import.meta.url).href, drizzle.rules),
  );
});
