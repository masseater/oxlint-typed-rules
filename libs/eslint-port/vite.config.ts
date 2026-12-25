import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    oracles: true,
    fallow: {
      dynamicallyLoaded: [
        "src/node-module.ts",
        "src/ts-api-utils.ts",
        "src/ts-compat.ts",
        "src/typescript-eslint-utils.ts",
        "src/upstream-examples/rule-tester.ts",
        "src/upstream-examples/test-api.ts",
      ],
    },
  },
});
