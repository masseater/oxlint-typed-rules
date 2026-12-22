# @r_masseater/oxlint-typed-rules-react

Runs the rules of [@eslint-react/eslint-plugin](https://www.npmjs.com/package/@eslint-react/eslint-plugin), including the ones that need type information, as an oxlint JS plugin on TypeScript 7.

```sh
vp add -D @r_masseater/oxlint-typed-rules-react @r_masseater/oxlint-typed-rules tsrs effect
```

The plugin is the default export of the package, with the rule prefix `@eslint-react` and the upstream configs, such as `recommended-type-checked`, `strict-typescript` and `disable-type-checked`.

## Core Concepts

- **Ported rule**: a rule of `@eslint-react/eslint-plugin` running in oxlint, with type information where it needs it.
- **Upstream config**: a rule group such as `recommended-type-checked`, kept under the same name.

## Agent skills

The package ships the agent skill `add-react-rules` in `skills/`. Add `permissions: { "@r_masseater/oxlint-typed-rules-react": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links it into the skill directories of your agents.

## Published to

npm: [@r_masseater/oxlint-typed-rules-react](https://www.npmjs.com/package/@r_masseater/oxlint-typed-rules-react)

## License

MIT. The licenses of the bundled original plugins are in `LICENSE`.
