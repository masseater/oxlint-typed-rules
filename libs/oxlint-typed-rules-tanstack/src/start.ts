import { usageMeter } from "@r_masseater/node-repo/usage-meter";
import { typedRules } from "@r_masseater/oxlint-typed-rules";
import tanstackStart from "@tanstack/eslint-plugin-start";
import type { Plugin } from "vite-plus/lint/plugins";

/** @hime5 oxlint-typed-rules-tanstack.start.plugin */
const plugin: Plugin & { readonly meta: { readonly name: string } } = {
  meta: { name: "tanstack-start" },
  rules: usageMeter(import.meta.url)
    .within("tanstack-start")
    .rules(typedRules(tanstackStart.rules)),
};

export default plugin;
