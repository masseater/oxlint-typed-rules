import { portPack, portSettings } from "@r_masseater/eslint-port/vite";
import { library } from "@r_masseater/msch/library";
import { LOCKED } from "@r_masseater/msch/locked-inputs";
import { defineConfig } from "vite-plus";

import { upstreamPlugins } from "./upstream/modules.ts";

const local = (path: string): string => new URL(path, import.meta.url).pathname;

export default defineConfig({
  msch: {
    fallow: {
      ignoreDependencies: [
        "@tsconfig/strictest",
        "@types/react",
        "@typescript-eslint/parser",
        "@typescript-eslint/typescript-estree",
        "combinate",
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
    aliases: [
      {
        find: "../rules/no-async-client-component/no-async-client-component.rule",
        replacement: local("upstream/rules/no-async-client-component.ts"),
      },
      {
        find: "../rules/no-client-code-in-server-component/no-client-code-in-server-component.rule",
        replacement: local("upstream/rules/no-client-code-in-server-component.ts"),
      },
    ],
    inline: [
      "@tanstack/eslint-plugin-query",
      "@tanstack/eslint-plugin-router",
      "@tanstack/eslint-plugin-start",
    ],
    include: [
      "src/**/*.test.ts",
      "upstream/src/__tests__/*.test.ts",
      "upstream/tanstack-query/src/__tests__/*.test.ts",
      "upstream/tanstack-router/src/__tests__/*.test.ts",
    ],
  }),
});
