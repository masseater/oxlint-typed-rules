# @r_masseater/oxlint-typed-rules-tanstack

Runs the rules of [@tanstack/eslint-plugin-start](https://www.npmjs.com/package/@tanstack/eslint-plugin-start), [@tanstack/eslint-plugin-query](https://www.npmjs.com/package/@tanstack/eslint-plugin-query) and [@tanstack/eslint-plugin-router](https://www.npmjs.com/package/@tanstack/eslint-plugin-router), including the ones that need type information, as oxlint JS plugins on TypeScript 7.

Keep the upstream tests in `upstream/` unchanged and make them all pass.
`src/upstream-examples.boundary.test.ts` fails for a rule that reports none of the upstream examples. When the upstream test of a rule has no example that must be reported, write one in `upstream/added/`.
It takes `@r_masseater/oxlint-typed-rules` as a peer and bundles `@r_masseater/eslint-port`; nothing here may copy what the core provides.
