import { portPack, portSettings } from "@r_masseater/eslint-port/vite";
import { library } from "@r_masseater/msch/library";
import { LOCKED } from "@r_masseater/msch/locked-inputs";
import { defineConfig } from "vite-plus";

import { upstreamPlugins } from "./upstream/modules.ts";

export default defineConfig({
  msch: {
    fallow: {
      ignoreDependencies: [
        "@typescript-eslint/parser",
        "@typescript-eslint/typescript-estree",
        "@typescript-eslint/types",
        "@typescript-eslint/utils",
      ],
    },
    publish: { installSize: "0 B" },
    devDependencies: {
      "上流の ESLint プラグインのコードが eslint の型を読む": {
        dependencies: ["eslint"],
      },
    },
  },
  run: {
    tasks: {
      verify: { command: [], dependsOn: ["size"] },
      build: {
        command: "vp pack",
        cache: { input: [...LOCKED.input, "!.fixtures", "!.fixtures/**"] },
      },
      test: { command: "vp test run", dependsOn: ["build"], cache: LOCKED },
      size: { command: "size-limit", dependsOn: ["build"] },
    },
  },
  pack: await library(portPack(import.meta.dirname)),
  ...portSettings({
    upstreamPlugins,
    inline: ["eslint-plugin-drizzle"],
    include: ["src/**/*.test.ts", "upstream/drizzle/tests/*.test.ts"],
  }),
});
