import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { reportsAnUpstreamExample } from "@r_masseater/eslint-port/upstream-examples";
import { Record as Rec } from "effect";

import eslintReact from "./index.ts";

import.meta.glob("../upstream/react/plugins/**/*.spec.ts", { eager: true, query: "?examples" });

layer(nodeServices)("packed rules", (it) => {
  it.effect.each(Rec.keys(eslintReact.rules))("%s reports an upstream example", (name) =>
    reportsAnUpstreamExample(
      new URL("../dist/index.mjs", import.meta.url).href,
      eslintReact.rules,
      name,
    ),
  );
});
