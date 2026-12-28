# @r_masseater/oxlint-typed-rules

This workspace is the core: it lets an oxlint JS plugin rule read TypeScript 7 type information, through `withTypeInformation`, `parserServices` and the compat types over the `tsrs` checker.

It knows nothing about any ESLint plugin. The port of eslint-plugin-drizzle is the sibling package `@r_masseater/oxlint-typed-rules-drizzle`, which takes this package as a peer.
This package and `@r_masseater/oxlint-plugin-decision` stay separate packages; do not propose merging them.
