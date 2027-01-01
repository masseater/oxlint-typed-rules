import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, Record as Rec, pipe } from "effect";
import type { configs } from "eslint-plugin-drizzle";

import { plugin as drizzle } from "./oxlint-typed-rules-drizzle.ts";

/** @hime5 oxlint-typed-rules-drizzle.test.configs.checkpoint */
const CONFIG = "config";

type ConfigName = keyof typeof configs;

/** @hime5 oxlint-typed-rules-drizzle.test.configs.severities */
const SEVERITIES = {
  "drizzle/enforce-delete-with-where": "error",
  "drizzle/enforce-update-with-where": "error",
};

/** @hime5 oxlint-typed-rules-drizzle.test.configs.expected */
const EXPECTED: Readonly<Record<ConfigName, typeof SEVERITIES>> = {
  all: SEVERITIES,
  recommended: SEVERITIES,
};

const valueOf = ({ value }: Observation): unknown => value;

oracleProperty<ConfigName, unknown>({
  id: "oxlint-typed-rules-drizzle.configs",
  owns: ["src/oxlint-typed-rules-drizzle.ts#plugin"],
  law: {
    statement:
      "The recommended and all configs both turn on the two rules of eslint-plugin-drizzle as errors, under the drizzle prefix, and the plugin has every rule that its configs turn on.",
    authority: "libs/oxlint-typed-rules-drizzle/README.md",
    limits: "The two configs of eslint-plugin-drizzle 0.2.3.",
  },
  histories: Rec.keys(EXPECTED),
  model: (name) => ({ severities: EXPECTED[name], missing: [] }),
  driver: (name, observe) => {
    const severities = { ...drizzle.configs[name].rules };
    const ids = pipe(
      Rec.keys(drizzle.rules),
      Arr.map((rule) => `${drizzle.meta.name}/${rule}`),
    );
    observe(CONFIG, { severities, missing: Arr.difference(Rec.keys(severities), ids) });
  },
  check: (_name, observations, expected) =>
    differs(CONFIG, "upstream config", pipe(observations, Arr.map(valueOf)), [expected]) ?? pass,
});
