import { plainRules, upstreamPlugin } from "@r_masseater/eslint-port";
import { configs, rules } from "eslint-plugin-drizzle";

/** @hime5 oxlint-typed-rules-drizzle.config-name */
type ConfigName = "all" | "recommended";

/** @hime5 oxlint-typed-rules-drizzle.plugin */
const plugin: ReturnType<typeof upstreamPlugin<ConfigName>> = upstreamPlugin(
  "drizzle",
  { configs, rules },
  plainRules,
);

export default plugin;
