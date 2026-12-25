---
name: add-tanstack-rules
description: Use when a TypeScript project that lints with oxlint or `vp lint` of Vite+ needs the rules of @tanstack/eslint-plugin-start, @tanstack/eslint-plugin-query or @tanstack/eslint-plugin-router, including the rules that need type information, without installing ESLint or typescript-eslint. Covers registering the three entry points of @r_masseater/oxlint-typed-rules-tanstack as jsPlugins, the rule ids they get, spreading their configs into `rules`, and the rules that never report here. Writing a new type-aware rule is a separate task.
---

# add-tanstack-rules

`@r_masseater/oxlint-typed-rules-tanstack` turns each TanStack ESLint plugin into an oxlint JS plugin.
oxlint does not give JS plugins type information, so the rules that need it run on the `parserServices` that `@r_masseater/oxlint-typed-rules` builds from a TypeScript 7 program for each linted file.
Every entry point is registered in `jsPlugins`, and every rule id starts with the plugin's `meta.name`:

| Entry point                                       | Rule prefix       | Configs                                                                                      |
| ------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------- |
| `@r_masseater/oxlint-typed-rules-tanstack/start`  | `tanstack-start`  | `recommended`, `flat/recommended`                                                            |
| `@r_masseater/oxlint-typed-rules-tanstack/query`  | `tanstack-query`  | `recommended`, `recommendedStrict`, `flat/recommended`, `flat/recommended-strict`            |
| `@r_masseater/oxlint-typed-rules-tanstack/router` | `tanstack-router` | `recommended`, `react-recommended`, `react-recommended-type-checked` and their `flat/` forms |

## Setup

Install the package and its peers `@r_masseater/oxlint-typed-rules`, `tsrs` (the TypeScript 7 compiler) and `effect`; add them explicitly when the package manager does not install peers.

```sh
vp add -D @r_masseater/oxlint-typed-rules-tanstack @r_masseater/oxlint-typed-rules tsrs effect
```

Put the plugins and their rules in the `lint` block of `vite.config.ts`. oxlint without Vite+ reads the same `jsPlugins` and `rules` from `.oxlintrc.json`, where a config is written out rule by rule.

```ts
import tanstackQuery from "@r_masseater/oxlint-typed-rules-tanstack/query";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    jsPlugins: [
      "@r_masseater/oxlint-typed-rules-tanstack/start",
      "@r_masseater/oxlint-typed-rules-tanstack/query",
    ],
    rules: {
      "tanstack-start/no-client-code-in-server-component": "error",
      "tanstack-start/no-async-client-component": "error",
      ...tanstackQuery.configs["flat/recommended"].rules,
    },
  },
});
```

Result: `vp lint` (or `oxlint`) reports, for example, `tanstack-start(no-client-code-in-server-component)` on `renderServerComponent(<StatefulWidget />)` when `StatefulWidget` calls `useState` in another file.

## Core Patterns

### Let the rules find the type information

Nothing is configured for types. A linted file is checked in the program of the nearest `tsconfig.json` above it that contains the file, where the projects a config references are searched before the next directory up. A file that no config contains is checked on its own. Imports between files resolve through that program, which is how `no-client-code-in-server-component` follows `renderServerComponent(<Widget />)` into the file that defines `Widget`.
When the text oxlint lints differs from the file on disk, that text replaces the file in the program, so unsaved editor buffers are checked as typed.

### Spread a config, then override single rules

The configs are `{ rules }` objects whose keys already carry the prefix from the table, and whose values are only `"error"`, `"warn"` or `"off"`.
Spread one, then write the rules whose severity differs after it:

```ts
import tanstackRouter from "@r_masseater/oxlint-typed-rules-tanstack/router";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    jsPlugins: ["@r_masseater/oxlint-typed-rules-tanstack/router"],
    rules: {
      ...tanstackRouter.configs["flat/react-recommended"].rules,
      "tanstack-router/create-route-property-order": "error",
    },
  },
});
```

### Share the plugins from a preset package

When the lint config lives in a preset package that the linted project does not depend on directly, give oxlint absolute paths, because a bare specifier is resolved from the linted project:

```ts
import { fileURLToPath } from "node:url";

const resolved = (specifier: string): string => fileURLToPath(import.meta.resolve(specifier));

export const jsPlugins = [
  {
    name: "tanstack-start",
    specifier: resolved("@r_masseater/oxlint-typed-rules-tanstack/start"),
  },
];
```

Keep `name` equal to the prefix in the table.

## Common Mistakes

### HIGH: Renaming a plugin in `jsPlugins`

```json
{
  "jsPlugins": [{ "name": "start", "specifier": "@r_masseater/oxlint-typed-rules-tanstack/start" }]
}
```

The object form renames the prefix, so `tanstack-start/no-client-code-in-server-component` stops matching and oxlint refuses the whole config with `Plugin 'tanstack-start' not found`. The config keys of the package are written with the names in the table, so use the string form, or an object whose `name` is that prefix.

### MEDIUM: Expecting `tanstack-router/prefer-structural-sharing` to report

The rule exists, and `react-recommended-type-checked` enables it, but the `router` entry point passes no type information to its rules ([router.ts](../../src/router.ts) uses `plainRules`), and the upstream rule returns no visitor without a program. It never reports here; the `upstream` field of [package.json](../../package.json) records why it was not ported. Use `react-recommended` and set `structuralSharing` by review.

### MEDIUM: Loading a ported rule that oxlint already runs natively

This package is for the rules oxlint lacks. When oxlint has a rule of the same name built in, including the typed `typescript/` rules such as `no-floating-promises`, enable that one instead. With those typed rules enabled as well, type information is built twice, once by this package and once by `tsrs-lint` of the `tsrs` package, and memory grows by that much ([README](../../README.md), Performance).

## Completion

1. Run `vp lint` (or `oxlint`) on a file that breaks one enabled rule of each plugin. The output names each rule as `<prefix>(<rule>)`, such as `tanstack-query(exhaustive-deps)`. A `Plugin '<prefix>' not found` error means a rule key and a `jsPlugins` name disagree.
2. Run it on code that must stay clean. A report there means a rule the project does not want is enabled; turn it off after the spread.
3. oxlint stops with `Rule '<rule>' not found in plugin '<prefix>'` when a rule key is misspelled; fix the key from the plugin's `rules` object. A rule that loads but never reports on a case it should flag is `tanstack-router/prefer-structural-sharing`; drop it.

## 出典

- [README](../../README.md)
- [package.json](../../package.json)
- [start.ts](../../src/start.ts), [query.ts](../../src/query.ts), [router.ts](../../src/router.ts)
- [plugins.boundary.test.ts](../../src/plugins.boundary.test.ts)
