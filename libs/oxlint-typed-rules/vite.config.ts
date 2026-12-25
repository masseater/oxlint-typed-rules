import { library } from "@r_masseater/msch/library";
import { lockedCache } from "@r_masseater/msch/locked-inputs";
import * as attw from "@r_masseater/vpa-attw/module";
import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    oracles: true,
    publish: { installSize: "0 B" },
  },
  run: {
    tasks: {
      verify: { command: [], dependsOn: ["size"] },
      build: {
        command: "vp pack",
        cache: { input: lockedCache().input },
      },
      test: { command: "vp test run", dependsOn: ["build"], cache: lockedCache() },
      size: { command: "size-limit", dependsOn: ["build"] },
    },
  },
  pack: await library({
    directory: import.meta.dirname,
    inputOptions: {
      experimental: { attachDebugInfo: "none" },
      treeshake: {
        propertyReadSideEffects: false,
        manualPureFunctions: ["Function", "Schema", "pipe"],
      },
    },
    deps: {
      alwaysBundle: [/^(?!effect(?:\/|$)|tsrs\/|@effect\/platform-node-shared(?:\/|$))/u],
      neverBundle: [/^(?:effect(?:\/|$)|tsrs\/|@effect\/platform-node-shared(?:\/|$))/u],
    },
    dts: { generator: "oxc" },
    attw: { module: attw, profile: "esm-only", level: "error" },
  }),
  test: {
    isolate: false,
    globals: true,
    testTimeout: 120_000,
    include: ["src/**/*.test.ts"],
  },
});
