import { upstreamPlugin } from "@r_masseater/eslint-port";
import type { UpstreamPlugin } from "@r_masseater/eslint-port";
import { optionallyTypedRules } from "@r_masseater/oxlint-typed-rules";
import tanstackQuery from "@tanstack/eslint-plugin-query";

/** @hime5 oxlint-typed-rules-tanstack.query.config-name */
export type ConfigName =
  | "recommended"
  | "recommendedStrict"
  | "flat/recommended"
  | "flat/recommended-strict";

/** @hime5 oxlint-typed-rules-tanstack.query.plugin */
const plugin: UpstreamPlugin<ConfigName> = upstreamPlugin(
  "tanstack-query",
  tanstackQuery,
  optionallyTypedRules,
);

export default plugin;
