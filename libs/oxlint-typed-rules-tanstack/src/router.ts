import { upstreamPlugin } from "@r_masseater/eslint-port";
import { optionallyTypedRules } from "@r_masseater/oxlint-typed-rules";
import tanstackRouter from "@tanstack/eslint-plugin-router";

/** @hime5 oxlint-typed-rules-tanstack.router.config-name */
type ConfigName =
  | "recommended"
  | "flat/recommended"
  | "react-recommended"
  | "flat/react-recommended"
  | "react-recommended-type-checked"
  | "flat/react-recommended-type-checked";

/** @hime5 oxlint-typed-rules-tanstack.router.plugin */
const plugin: ReturnType<typeof upstreamPlugin<ConfigName>> = upstreamPlugin(
  "tanstack-router",
  tanstackRouter,
  optionallyTypedRules,
);

export default plugin;
