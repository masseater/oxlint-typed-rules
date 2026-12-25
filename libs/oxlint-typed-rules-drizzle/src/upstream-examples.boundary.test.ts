import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { reportsAnUpstreamExample } from "@r_masseater/eslint-port/upstream-examples";
import { Record as Rec } from "effect";

import drizzle from "./index.ts";

import.meta.glob("../upstream/drizzle/tests/*.test.ts", { eager: true, query: "?examples" });

layer(nodeServices)("packed rules", (it) => {
  it.effect.each(Rec.keys(drizzle.rules))("%s reports an upstream example", (name) =>
    reportsAnUpstreamExample(
      new URL("../dist/index.mjs", import.meta.url).href,
      drizzle.rules,
      name,
    ),
  );
});
