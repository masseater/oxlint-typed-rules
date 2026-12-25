import eslintReact from "@eslint-react/eslint-plugin";
import { severitiesOf } from "@r_masseater/eslint-port";
import type { upstreamPlugin } from "@r_masseater/eslint-port";
import { usageMeter } from "@r_masseater/node-repo/usage";
import {
  isTypedRule,
  withOptionalTypeInformation,
  withTypeInformation,
} from "@r_masseater/oxlint-typed-rules";
import { Array as Arr, Option, Record, String as Str, pipe } from "effect";
import type { CreateRule } from "vite-plus/lint/plugins";

type TypedRule = Parameters<typeof withOptionalTypeInformation>[0];

/** @hime5 oxlint-typed-rules-react.config-name */
type ConfigName =
  | "all"
  | "all-type-checked"
  | "disable-conflict-eslint-plugin-react"
  | "disable-conflict-eslint-plugin-react-hooks"
  | "disable-dom"
  | "disable-experimental"
  | "disable-jsx"
  | "disable-naming-convention"
  | "disable-rsc"
  | "disable-type-checked"
  | "disable-web-api"
  | "dom"
  | "jsx"
  | "naming-convention"
  | "off"
  | "recommended"
  | "recommended-type-checked"
  | "recommended-typescript"
  | "rsc"
  | "strict"
  | "strict-type-checked"
  | "strict-typescript"
  | "web-api"
  | "x";

type ReactPlugin = ReturnType<typeof upstreamPlugin<ConfigName>>;

/** @hime5 oxlint-typed-rules-react.prefix */
const PREFIX = "@eslint-react/";

/** @hime5 oxlint-typed-rules-react.upstream-configs */
const upstreamConfigs: Readonly<Record<ConfigName, unknown>> = eslintReact.configs;

/** @hime5 oxlint-typed-rules-react.configs */
const configs: ReactPlugin["configs"] = pipe(
  upstreamConfigs,
  Record.map((config) => ({ rules: severitiesOf(config) })),
);

/** @hime5 oxlint-typed-rules-react.upstream-rules */
const upstreamRules: Readonly<Record<string, unknown>> = Option.fromNullishOr(
  eslintReact.rules,
).pipe(Option.getOrElse(() => ({})));

/** @hime5 oxlint-typed-rules-react.type-checked-ids */
const typeCheckedIds = pipe(
  severitiesOf(upstreamConfigs["disable-type-checked"]),
  Record.keys,
  Arr.map(Str.replace(PREFIX, "")),
);

/** @hime5 oxlint-typed-rules-react.type-checked-rules */
const typeCheckedRules: ReadonlySet<unknown> = new Set(
  pipe(
    typeCheckedIds,
    Arr.flatMap((id) => Option.toArray(Record.get(upstreamRules, id))),
  ),
);

const withTypes = (rule: TypedRule): CreateRule =>
  Option.liftPredicate(rule, (candidate) => typeCheckedRules.has(candidate)).pipe(
    Option.match({ onSome: withTypeInformation, onNone: () => withOptionalTypeInformation(rule) }),
  );

/** @hime5 oxlint-typed-rules-react.plugin */
const plugin: ReactPlugin = {
  meta: { name: "@eslint-react" },
  configs,
  rules: usageMeter(import.meta.url)
    .within("@eslint-react")
    .rules(pipe(upstreamRules, Record.filter(isTypedRule), Record.map(withTypes))),
};

export default plugin;
