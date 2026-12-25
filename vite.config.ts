import { defineConfig } from "@r_masseater/msch";

export default defineConfig({
  msch: { usage: { endpoint: "https://telemetry.masseater.dev" } },
  fallow: {
    production: true,
    usedClassMembers: [
      { implements: "LegacySymbol", members: ["getName", "getDeclarations"] },
      {
        implements: "LegacyType",
        members: [
          "symbol",
          "aliasSymbol",
          "types",
          "isIntersection",
          "isClass",
          "getSymbol",
          "getProperty",
          "getProperties",
          "getCallSignatures",
          "getConstructSignatures",
        ],
      },
    ],
    ignoreDependencies: [
      "@tanstack/history",
      "@tanstack/router-core",
      "@tsconfig/strictest",
      "@types/react",
      "@typescript-eslint/parser",
      "@typescript-eslint/types",
      "@typescript-eslint/typescript-estree",
      "@typescript-eslint/utils",
      "combinate",
      "dedent",
    ],
    duplicates: { ignore: ["libs/oxlint-typed-rules-*/vite.config.ts"] },
  },
  run: { cache: { remote: { url: "https://task-cache.masseater.dev/projects" } } },
  skills: {
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
  },
});
