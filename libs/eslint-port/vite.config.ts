import { defineConfig } from "vite-plus";

export default defineConfig({
  msch: {
    fallow: {
      dynamicallyLoaded: [
        "src/ts-api-utils.ts",
        "src/ts-compat.ts",
        "src/typescript-eslint-utils.ts",
      ],
      ignoreDependencies: ["@typescript-eslint/typescript-estree"],
    },
  },
});
