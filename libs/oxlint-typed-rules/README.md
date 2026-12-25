# @r_masseater/oxlint-typed-rules

Lets a rule of an oxlint JS plugin read TypeScript 7 type information.
oxlint does not pass type information to JS plugins ([oxc#19596](https://github.com/oxc-project/oxc/issues/19596)),
so this package builds a Program and a type checker with the TypeScript 7 API of `tsrs` and provides the `parserServices` the rules read.
Type-aware rules then run on oxlint alone, without installing ESLint.

```sh
vp add -D @r_masseater/oxlint-typed-rules tsrs effect
```

Wrap a rule with `withTypeInformation` and read `context.sourceCode.parserServices`; the skill `write-typed-rule` walks through a rule from start to finish.

## Core Concepts

- **Type information**: the TypeScript Program and checker, which oxlint does not give to JS plugins.
- **Wrapped rule**: a rule passed to `withTypeInformation`, which then reads `parserServices`.
- **Family package**: the ported rules of one ESLint plugin, built on this core.

## Ported ESLint plugins

The rules of ESLint plugins that need type information run through the packages built on this one, published as `@r_masseater/oxlint-typed-rules-*` from the same repository.

## Traces

When `OTEL_TRACES_EXPORTER` is set, the time spent on building each program goes to the endpoint in the other `OTEL_*` variables as a span named `oxlint-typed-rules.open-file` once linting has finished.

## Moving from 0.17

Version 0.17 shipped the ported rules as the subpaths `/react`, `/drizzle`, `/tanstack-query`, `/tanstack-router`, `/tanstack-start` and `/remotion` of this package.
This package now holds only the core, and each ESLint plugin family has its own package named `@r_masseater/oxlint-typed-rules-<family>` that takes this one as a peer.
The three TanStack plugins share one family, whose entry points are `query`, `router` and `start`.
The `/remotion` subpath is removed, because oxlint runs `eslint-plugin-remotion` as it is.

## Agent skills

The package ships agent skills in `skills/`. Add `permissions: { "@r_masseater/oxlint-typed-rules": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## Published to

npm: [@r_masseater/oxlint-typed-rules](https://www.npmjs.com/package/@r_masseater/oxlint-typed-rules)

## License

MIT.
