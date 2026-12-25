import { upstreamPlugin } from "@r_masseater/eslint-port";
import { typedRules } from "@r_masseater/oxlint-typed-rules";
import tanstackStart from "@tanstack/eslint-plugin-start";

/** @hime5 oxlint-typed-rules-tanstack.start.config-name */
type ConfigName = "recommended" | "flat/recommended";

/** @hime5 oxlint-typed-rules-tanstack.start.plugin */
const plugin: ReturnType<typeof upstreamPlugin<ConfigName>> = upstreamPlugin(
  "tanstack-start",
  tanstackStart,
  typedRules,
);

export default plugin;
