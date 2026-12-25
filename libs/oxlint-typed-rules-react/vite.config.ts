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
    aliases: [{ find: "@local/testkit", replacement: "upstream/react-testkit.ts" }],
    inline: [/(?:@eslint-react\/|eslint-plugin-react-)/u],
    include: ["src/**/*.test.ts", "upstream/react/plugins/**/*.spec.ts"],
  })),
});
