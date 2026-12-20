import { repositoryConfig } from "@r_masseater/msch/config";
import { defineConfig } from "vite-plus";

/** @hime5 oxlint-typed-rules-repository.vite-config.built */
const built = await repositoryConfig({
  root: import.meta.dirname,
  usage: { endpoint: "https://telemetry.masseater.dev" },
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
          "getSymbol",
          "getProperty",
          "getProperties",
          "getCallSignatures",
        ],
      },
    ],
    ignoreDependencies: [
      "@effect/language-service",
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
    typeAware: {
      apiEntryPoints: ["vite.config.ts"],
    },
  },
  run: {
    remoteCache: "https://task-cache.masseater.dev/projects/oxlint-typed-rules",
  },
});

export default defineConfig({
  ...built,
  skills: {
    "Effect-TS/skills": {
      commit: "155c50c911f9c99c294ef8a4461981c5bbe6453e",
      root: "skills",
      skills: ["effect-ts"],
    },
    "philtzjp/skills": {
      commit: "4a73f2709ee080c92db962f4e0c7e65b26541132",
      root: ".agents/skills",
      skills: ["conventions", "github", "japanese"],
    },
  },
});
