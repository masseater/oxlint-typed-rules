---
name: add-react-rules
description: Use when a TypeScript project that lints with oxlint or `vp lint` of Vite+ needs the rules of @eslint-react/eslint-plugin, including the rules that need type information, without installing ESLint or typescript-eslint. Covers registering @r_masseater/oxlint-typed-rules-react as a jsPlugin, the rule ids it gets, taking its configs through a severity filter, and the rules that oxlint already runs natively.
---

# add-react-rules

`@r_masseater/oxlint-typed-rules-react` turns @eslint-react/eslint-plugin into an oxlint JS plugin. Every rule id starts with the plugin's `meta.name`, `@eslint-react`. Its configs are the upstream ones, such as `recommended`, `recommended-type-checked`, `strict-typescript` and `disable-type-checked`.

oxlint does not give JS plugins type information, so the rules that need it run on the `parserServices` that `@r_masseater/oxlint-typed-rules` builds from a TypeScript 7 program for each linted file.

## Setup

Install the package and its peers `@r_masseater/oxlint-typed-rules`, `tsrs` (the TypeScript 7 compiler) and `effect`; add them explicitly when the package manager does not install peers.

```sh
vp add -D @r_masseater/oxlint-typed-rules-react @r_masseater/oxlint-typed-rules tsrs effect
```

The configs are typed `Readonly<Record<string, unknown>> | undefined`, so spreading one into `defineConfig({ lint: { rules } })` fails type checking with `Type 'unknown' is not assignable`. Their values are always `"error"`, `"warn"` or `"off"`; keep them with a type guard:

```ts
import eslintReact from "@r_masseater/oxlint-typed-rules-react";
import { defineConfig } from "vite-plus";

type Severity = "error" | "warn" | "off";

const isSeverity = (entry: [string, unknown]): entry is [string, Severity] =>
  entry[1] === "error" || entry[1] === "warn" || entry[1] === "off";

const severities = (rules: Readonly<Record<string, unknown>> = {}): Record<string, Severity> =>
  Object.fromEntries(Object.entries(rules).filter(isSeverity));

export default defineConfig({
  lint: {
    jsPlugins: ["@r_masseater/oxlint-typed-rules-react"],
    rules: severities(eslintReact.configs["recommended-type-checked"].rules),
  },
});
```

Result: `vp lint` (or `oxlint`) reports, for example, `@eslint-react(no-array-index-key)` on `<li key={index}>`.

## Core Patterns

### Let the rules find the type information

Nothing is configured for types. A linted file is checked in the program of the nearest `tsconfig.json` above it that contains the file, where the projects a config references are searched before the next directory up. A file that no config contains is checked on its own. When the text oxlint lints differs from the file on disk, that text replaces the file in the program, so unsaved editor buffers are checked as typed.

### Take a config, then override single rules

Write the rules whose severity differs after the filtered config, with the keys the plugin prints, such as `@eslint-react/no-array-index-key`.

### Share the plugin from a preset package

When the lint config lives in a preset package that the linted project does not depend on directly, give oxlint an absolute path, because a bare specifier is resolved from the linted project:

```ts
import { fileURLToPath } from "node:url";

const resolved = (specifier: string): string => fileURLToPath(import.meta.resolve(specifier));

export const jsPlugins = [
  { name: "@eslint-react", specifier: resolved("@r_masseater/oxlint-typed-rules-react") },
];
```

Keep `name` equal to `@eslint-react`.

## Common Mistakes

### HIGH: Renaming the plugin in `jsPlugins`

```json
{
  "jsPlugins": [{ "name": "eslint-react", "specifier": "@r_masseater/oxlint-typed-rules-react" }]
}
```

The object form renames the prefix, so `@eslint-react/no-array-index-key` stops matching and oxlint refuses the whole config with `Plugin '@eslint-react' not found`. Use the string form, or an object whose `name` is `@eslint-react`.

### MEDIUM: Enabling a rule that oxlint already runs natively

This package is for the rules oxlint lacks. oxlint runs `react-hooks` and many `react` rules itself; `strict-typescript` leaves out the ones that overlap `eslint-plugin-react-hooks`. When oxlint has a rule of the same name built in, enable that one instead.

### MEDIUM: Combining with tsgolint without counting the memory

When oxlint also runs typed rules through tsgolint (the `typescript/` rules such as `no-floating-promises`), type information is built twice, once through `tsrs` and once by tsgolint, and memory grows by that much.

## Completion

1. Run `vp lint` (or `oxlint`) on a file that breaks one enabled rule. The output names the rule as `@eslint-react(<rule>)`. A `Plugin '@eslint-react' not found` error means a rule key and the `jsPlugins` name disagree.
2. Run it on code that must stay clean. A report there means a rule the project does not want is enabled; turn it off after the filtered config.
3. oxlint stops with `Rule '<rule>' not found in plugin '@eslint-react'` when a rule key is misspelled; fix the key from the plugin's `rules` object.

## 出典

- [README](../../README.md)
- [package.json](../../package.json)
- [index.ts](../../src/index.ts)
- [index.boundary.test.ts](../../src/index.boundary.test.ts)
