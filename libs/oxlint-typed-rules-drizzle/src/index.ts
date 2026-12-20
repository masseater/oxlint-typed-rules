import { plainRules, upstreamPlugin } from "@r_masseater/eslint-port";
import type { UpstreamPlugin } from "@r_masseater/eslint-port";
import { configs, rules } from "eslint-plugin-drizzle";

/** @hime5 oxlint-typed-rules-drizzle.config-name */
export type ConfigName = "all" | "recommended";

/** @hime5 oxlint-typed-rules-drizzle.plugin */
const plugin: UpstreamPlugin<ConfigName> = upstreamPlugin(
  "drizzle",
  { configs, rules },
  plainRules,
);

export default plugin;
