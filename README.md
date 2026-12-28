# oxlint-typed-rules

![oxlint-typed-rules logo](.github/logo.svg)

Run ESLint rules that need type information on [Oxlint](https://oxc.rs/docs/guide/usage/linter) alone, with TypeScript 7 and without installing ESLint or typescript-eslint.

Oxlint [JS plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins) do not receive type information ([oxc#19596](https://github.com/oxc-project/oxc/issues/19596)), so a rule that asks what type an expression has cannot run on Oxlint. `@r_masseater/oxlint-typed-rules` builds a Program and a type checker with the TypeScript 7 compiler API of [tsrs](https://github.com/oxc-project/tsrs) and gives rules the `parserServices` they read in typescript-eslint. A package on top of it runs the rules of eslint-plugin-drizzle as they are.

```text
@r_masseater/oxlint-typed-rules            Type information for any rule of an Oxlint JS plugin
@r_masseater/oxlint-typed-rules-drizzle    The rules of eslint-plugin-drizzle
```

The drizzle package runs [eslint-plugin-drizzle](https://www.npmjs.com/package/eslint-plugin-drizzle).

## Use a ported plugin

Install Oxlint, the port, the core and their peers `tsrs` and `effect`. `vp` is the CLI of [Vite+](https://viteplus.dev/guide); `pnpm add -D` and `npm install -D` take the same package names.

```sh
vp add -D oxlint @r_masseater/oxlint-typed-rules-drizzle @r_masseater/oxlint-typed-rules tsrs effect
```

Register the port as a JS plugin and turn its rules on by name, in `.oxlintrc.json`.

```json
{
  "jsPlugins": ["@r_masseater/oxlint-typed-rules-drizzle"],
  "rules": {
    "drizzle/enforce-delete-with-where": ["error", { "drizzleObjectName": ["db"] }]
  }
}
```

Nothing is configured for types. For each linted file, the rules find the `tsconfig.json` that includes it. Running `oxlint` now reports `drizzle(enforce-delete-with-where)` on `db.delete(users)` without a `.where()`.

## Write a typed rule

Wrap a rule with `withTypeInformation` and read `context.sourceCode.parserServices`, the way a typescript-eslint rule does. The README of `@r_masseater/oxlint-typed-rules` on [npm](https://www.npmjs.com/package/@r_masseater/oxlint-typed-rules) and the agent skill `write-typed-rule` that the package ships walk through a rule from start to finish.

## License

[AGPL-3.0](LICENSE) for the repository. Each package states its own license in its own directory.
