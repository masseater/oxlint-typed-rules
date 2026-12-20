# @r_masseater/oxlint-typed-rules-react

Runs the rules of [@eslint-react/eslint-plugin](https://www.npmjs.com/package/@eslint-react/eslint-plugin), including the ones that need type information, as an oxlint JS plugin on TypeScript 7.

Keep the upstream tests in `upstream/` unchanged and make them all pass.
It takes `@r_masseater/oxlint-typed-rules` as a peer and bundles `@r_masseater/eslint-port`; nothing here may copy what the core provides.
