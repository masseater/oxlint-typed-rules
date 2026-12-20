# @r_masseater/oxlint-typed-rules

Lets a rule of an oxlint JS plugin read TypeScript 7 type information.
oxlint does not pass type information to JS plugins ([oxc#19596](https://github.com/oxc-project/oxc/issues/19596)),
so this package builds a Program and a type checker with the TypeScript 7 API of `tsrs` and provides the `parserServices` the rules read.
Type-aware rules then run on oxlint alone, without installing ESLint.

```sh
vp add -D @r_masseater/oxlint-typed-rules tsrs effect
```

Wrap a rule with `withTypeInformation` and read `context.sourceCode.parserServices`; the skill `write-typed-rule` walks through a rule from start to finish.

## Ported ESLint plugins

The rules of ESLint plugins that need type information run through the packages built on this one, published as `@r_masseater/oxlint-typed-rules-*` from the same repository.

## Agent skills

The package ships agent skills in `skills/`. Add `permissions: { "@r_masseater/oxlint-typed-rules": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## Published to

npm: [@r_masseater/oxlint-typed-rules](https://www.npmjs.com/package/@r_masseater/oxlint-typed-rules)

## License

MIT.
