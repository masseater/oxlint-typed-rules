---
name: add-drizzle-rules
description: Use when a TypeScript project that lints with oxlint or `vp lint` of Vite+ needs the rules of eslint-plugin-drizzle, enforce-delete-with-where and enforce-update-with-where, without installing ESLint. Covers registering @r_masseater/oxlint-typed-rules-drizzle as a jsPlugin, the rule ids it gets, and the drizzleObjectName option a rule needs to avoid false reports.
---

# add-drizzle-rules

`@r_masseater/oxlint-typed-rules-drizzle` turns eslint-plugin-drizzle into an oxlint JS plugin. Its two rules report a Drizzle `delete` or `update` without `where`. Every rule id starts with the plugin's `meta.name`, `drizzle`.

## Setup

Install the package and its peers `@r_masseater/oxlint-typed-rules`, `tsrs` (the TypeScript 7 compiler) and `effect`; add them explicitly when the package manager does not install peers.

```sh
vp add -D @r_masseater/oxlint-typed-rules-drizzle @r_masseater/oxlint-typed-rules tsrs effect
```

Put the plugin and its rules in the `lint` block of `vite.config.ts`. oxlint without Vite+ reads the same `jsPlugins` and `rules` from `.oxlintrc.json`.

```ts
import { defineConfig } from "vite-plus";

const drizzleObjectName = ["db"];

export default defineConfig({
  lint: {
    jsPlugins: ["@r_masseater/oxlint-typed-rules-drizzle"],
    rules: {
      "drizzle/enforce-delete-with-where": ["error", { drizzleObjectName }],
      "drizzle/enforce-update-with-where": ["error", { drizzleObjectName }],
    },
  },
});
```

Result: `vp lint` (or `oxlint`) reports `drizzle(enforce-delete-with-where)` on `db.delete(users)` and stays quiet on `db.delete(users).where(id)` and on `sessions.delete(id)` of a `Map`.

## Core Patterns

### Name the database object

The rules match a call by the name of the object it is called on. Give `drizzleObjectName` the names your code gives the Drizzle database, such as `["db", "tx"]`; every other object is left alone.

### Spread a config only with the option written after it

The configs `recommended` and `all` are `{ rules }` objects whose keys carry the `drizzle/` prefix and whose values are only `"error"`, `"warn"` or `"off"`, so they cannot carry the option. Write the two rules with their option after the spread:

```ts
import drizzle from "@r_masseater/oxlint-typed-rules-drizzle";

const drizzleObjectName = ["db"];

export const rules = {
  ...drizzle.configs.recommended.rules,
  "drizzle/enforce-delete-with-where": ["error", { drizzleObjectName }],
  "drizzle/enforce-update-with-where": ["error", { drizzleObjectName }],
};
```

## Common Mistakes

### HIGH: Spreading the drizzle config without `drizzleObjectName`

```ts
import drizzle from "@r_masseater/oxlint-typed-rules-drizzle";

export const rules = { ...drizzle.configs.recommended.rules };
```

Without `drizzleObjectName`, `enforce-delete-with-where` and `enforce-update-with-where` report every `.delete(...)` and `.update(...)` call, so `sessions.delete(id)` on a `Map` is reported as a Drizzle delete without `where`. The configs carry only severities, so the option has to be written on the rule, as in Setup.

### HIGH: Renaming the plugin in `jsPlugins`

```json
{
  "jsPlugins": [{ "name": "orm", "specifier": "@r_masseater/oxlint-typed-rules-drizzle" }]
}
```

The object form renames the prefix, so `drizzle/enforce-delete-with-where` stops matching and oxlint refuses the whole config with `Plugin 'drizzle' not found`. Use the string form, or an object whose `name` is `drizzle`.

## Completion

1. Run `vp lint` (or `oxlint`) on a file that deletes without `where`. The output names the rule as `drizzle(enforce-delete-with-where)`. A `Plugin 'drizzle' not found` error means a rule key and the `jsPlugins` name disagree.
2. Run it on `Map#delete` next to `db.delete(...).where(...)`. A report there means a rule is missing its `drizzleObjectName`.

## 出典

- [README](../../README.md)
- [package.json](../../package.json)
- [index.ts](../../src/index.ts)
- [oxlint-typed-rules-drizzle.boundary.test.ts](../../src/oxlint-typed-rules-drizzle.boundary.test.ts)
