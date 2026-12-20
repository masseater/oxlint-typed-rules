import { attwModule } from "@r_masseater/eslint-port/vite";
import { library } from "@r_masseater/msch/library";
import { LOCKED } from "@r_masseater/msch/locked-inputs";
import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    publish: { installSize: "0 B" },
  },
  run: {
    tasks: {
      verify: { command: [], dependsOn: ["size"] },
      build: {
        command: "vp pack",
        cache: { input: LOCKED.input },
      },
      test: { command: "vp test run", dependsOn: ["build"], cache: LOCKED },
      size: { command: "size-limit", dependsOn: ["build"] },
    },
  },
  pack: await library({
    directory: import.meta.dirname,
    inputOptions: { experimental: { attachDebugInfo: "none" } },
    deps: {
      alwaysBundle: [/^(?!effect(?:\/|$)|tsrs\/|@effect\/platform-node-shared(?:\/|$))/u],
      neverBundle: [/^(?:effect(?:\/|$)|tsrs\/|@effect\/platform-node-shared(?:\/|$))/u],
    },
    dts: { generator: "oxc" },
    attw: { module: attwModule, profile: "esm-only", level: "error" },
  }),
  test: {
    isolate: false,
    globals: true,
    testTimeout: 120_000,
    include: ["src/**/*.test.ts"],
  },
});
