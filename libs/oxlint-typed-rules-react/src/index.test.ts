import type upstreamReact from "@eslint-react/eslint-plugin";
import { differs, oracleProperty, pass } from "@tanstack/oracles";
import type { Observation } from "@tanstack/oracles";
import { Array as Arr, Record as Rec, pipe } from "effect";

import eslintReact from "./index.ts";

/** @hime5 oxlint-typed-rules-react.test.configs.checkpoint */
const CONFIG = "config";

type UpstreamConfigs = typeof upstreamReact.configs;

/** @hime5 oxlint-typed-rules-react.test.configs.upstream-name */
type ConfigName = keyof {
  [Name in keyof UpstreamConfigs as string extends Name ? never : Name]: UpstreamConfigs[Name];
};

/** @hime5 oxlint-typed-rules-react.test.configs.rules-turned-on */
const RULES_TURNED_ON: Readonly<Record<ConfigName, number>> = {
  all: 82,
  "all-type-checked": 87,
  "disable-conflict-eslint-plugin-react": 0,
  "disable-conflict-eslint-plugin-react-hooks": 0,
  "disable-dom": 0,
  "disable-experimental": 0,
  "disable-jsx": 0,
  "disable-naming-convention": 0,
  "disable-rsc": 0,
  "disable-type-checked": 0,
  "disable-web-api": 0,
  dom: 11,
  jsx: 7,
  "naming-convention": 3,
  off: 0,
  recommended: 65,
  "recommended-type-checked": 66,
  "recommended-typescript": 65,
  rsc: 1,
  strict: 73,
  "strict-type-checked": 75,
  "strict-typescript": 73,
  "web-api": 6,
  x: 37,
};

const valueOf = ({ value }: Observation): unknown => value;

oracleProperty<ConfigName, unknown>({
  id: "oxlint-typed-rules-react.configs",
  owns: ["src/index.ts#plugin"],
  law: {
    statement:
      "The plugin exposes the configs of @eslint-react/eslint-plugin under their upstream names. Each turns on as many rules as upstream, the disable-* and off configs none, and the plugin has every rule that a config turns on.",
    authority: "libs/oxlint-typed-rules-react/README.md",
    limits: "The configs of @eslint-react/eslint-plugin 5.30.9.",
  },
  histories: Rec.keys(RULES_TURNED_ON),
  model: (name) => ({ turnedOn: RULES_TURNED_ON[name], missing: [] }),
  driver: (name, observe) => {
    const turnedOn = pipe(
      Rec.toEntries({ ...eslintReact.configs[name].rules }),
      Arr.filter(([, severity]) => severity !== "off"),
      Arr.map(([id]) => id),
    );
    const ids = pipe(
      Rec.keys(eslintReact.rules),
      Arr.map((rule) => `${eslintReact.meta.name}/${rule}`),
    );
    observe(CONFIG, { turnedOn: turnedOn.length, missing: Arr.difference(turnedOn, ids) });
  },
  check: (_name, observations, expected) =>
    differs(CONFIG, "upstream config", pipe(observations, Arr.map(valueOf)), [expected]) ?? pass,
});
