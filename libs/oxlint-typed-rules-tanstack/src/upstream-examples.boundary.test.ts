import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { reportsAnUpstreamExample } from "@r_masseater/eslint-port/upstream-examples";
import { Record as Rec } from "effect";

import tanstackQuery from "./query.ts";
import tanstackRouter from "./router.ts";
import tanstackStart from "./start.ts";

import.meta.glob(["../upstream/**/src/__tests__/*.test.ts", "../upstream/added/*.test.ts"], {
  eager: true,
  query: "?examples",
});

layer(nodeServices)("packed rules", (it) => {
  it.effect.each(Rec.keys(tanstackQuery.rules))("query: %s reports an upstream example", (name) =>
    reportsAnUpstreamExample(
      new URL("../dist/query.mjs", import.meta.url).href,
      tanstackQuery.rules,
      name,
    ),
  );

  it.effect.each(Rec.keys(tanstackRouter.rules))("router: %s reports an upstream example", (name) =>
    reportsAnUpstreamExample(
      new URL("../dist/router.mjs", import.meta.url).href,
      tanstackRouter.rules,
      name,
    ),
  );

  it.effect.each(Rec.keys(tanstackStart.rules))("start: %s reports an upstream example", (name) =>
    reportsAnUpstreamExample(
      new URL("../dist/start.mjs", import.meta.url).href,
      tanstackStart.rules,
      name,
    ),
  );
});
