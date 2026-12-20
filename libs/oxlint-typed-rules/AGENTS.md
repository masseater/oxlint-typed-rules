# @r_masseater/oxlint-typed-rules

This workspace is the core: it lets an oxlint JS plugin rule read TypeScript 7 type information, through `withTypeInformation`, `parserServices` and the compat types over the `tsrs` checker.

It knows nothing about any ESLint plugin. The ports of ESLint plugins are the sibling packages `@r_masseater/oxlint-typed-rules-tanstack`, `-react` and `-drizzle`, which take this package as a peer.
This package and `@r_masseater/oxlint-plugin-decision` stay separate packages; do not propose merging them.
