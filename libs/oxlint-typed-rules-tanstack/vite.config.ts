import { portConfig, portTasks } from "@r_masseater/eslint-port/vite";
import { defineConfig } from "vite-plus";

import { upstreamPlugins } from "./upstream/modules.ts";

export default defineConfig({
  msch: {
    oracles: true,
    publish: { installSize: "0 B" },
    devDependencies: {
      "上流の ESLint プラグインのコードが eslint の型を読む": {
        dependencies: ["eslint"],
      },
    },
  },
  run: {
    tasks: { ...portTasks(), verify: { command: [], dependsOn: ["size"] } },
  },
  ...(await portConfig(import.meta.dirname, {
    upstreamPlugins,
    aliases: [
      {
        find: "../rules/no-async-client-component/no-async-client-component.rule",
        replacement: "upstream/rules/no-async-client-component.ts",
      },
      {
        find: "../rules/no-client-code-in-server-component/no-client-code-in-server-component.rule",
        replacement: "upstream/rules/no-client-code-in-server-component.ts",
      },
    ],
    requiringTypescript: ["@tanstack/eslint-plugin-router"],
    inline: [
      "@tanstack/eslint-plugin-query",
      "@tanstack/eslint-plugin-router",
      "@tanstack/eslint-plugin-start",
    ],
    include: [
      "src/**/*.test.ts",
      "upstream/added/*.test.ts",
      "upstream/src/__tests__/*.test.ts",
      "upstream/tanstack-query/src/__tests__/*.test.ts",
      "upstream/tanstack-router/packages/eslint-plugin-router/src/__tests__/*.test.ts",
    ],
  })),
});
