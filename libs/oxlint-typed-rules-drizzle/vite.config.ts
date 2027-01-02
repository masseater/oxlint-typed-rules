import { portConfig, portTasks } from "@r_masseater/eslint-port/vite";
import { defineConfig } from "vite-plus";

import { upstreamPlugins } from "./upstream/modules.ts";

export default defineConfig({
  presets: {
    oracles: true,
    "published-library": { installSize: "0 B" },
  },
  run: {
    tasks: { ...portTasks(), verify: { command: [], dependsOn: ["size"] } },
  },
  ...(await portConfig(import.meta.dirname, {
    upstreamPlugins,
    inline: ["eslint-plugin-drizzle"],
    include: ["src/**/*.test.ts", "upstream/drizzle/tests/*.test.ts"],
  })),
});
