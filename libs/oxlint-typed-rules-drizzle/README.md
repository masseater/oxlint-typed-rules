# @r_masseater/oxlint-typed-rules-drizzle

Runs the rules of [eslint-plugin-drizzle](https://www.npmjs.com/package/eslint-plugin-drizzle), `enforce-delete-with-where` and `enforce-update-with-where`, as an oxlint JS plugin on TypeScript 7.

```sh
vp add -D @r_masseater/oxlint-typed-rules-drizzle @r_masseater/oxlint-typed-rules tsrs effect
```

The plugin is the default export of the package, with the rule prefix `drizzle` and the configs `recommended` and `all`.

## Core Concepts

- **Ported rule**: a rule of eslint-plugin-drizzle running unchanged in oxlint.
- **Prefix and config**: rules are named `drizzle/*` and grouped as `recommended` and `all`.

## Agent skills

The package ships the agent skill `add-drizzle-rules` in `skills/`. Add `permissions: { "@r_masseater/oxlint-typed-rules-drizzle": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links it into the skill directories of your agents.

## Published to

npm: [@r_masseater/oxlint-typed-rules-drizzle](https://www.npmjs.com/package/@r_masseater/oxlint-typed-rules-drizzle)

## License

MIT. The licenses of the bundled original plugins are in `LICENSE`.
