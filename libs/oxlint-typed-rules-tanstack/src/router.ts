import { plainRules, upstreamPlugin } from "@r_masseater/eslint-port";
import type { UpstreamPlugin } from "@r_masseater/eslint-port";
import tanstackRouter from "@tanstack/eslint-plugin-router";

/** @hime5 oxlint-typed-rules-tanstack.router.config-name */
export type ConfigName =
  | "recommended"
  | "flat/recommended"
  | "react-recommended"
  | "flat/react-recommended"
  | "react-recommended-type-checked"
  | "flat/react-recommended-type-checked";

/** @hime5 oxlint-typed-rules-tanstack.router.plugin */
const plugin: UpstreamPlugin<ConfigName> = upstreamPlugin(
  "tanstack-router",
  tanstackRouter,
  plainRules,
);

export default plugin;
