# @r_masseater/oxlint-typed-rules-drizzle

Runs the rules of [eslint-plugin-drizzle](https://www.npmjs.com/package/eslint-plugin-drizzle), `enforce-delete-with-where` and `enforce-update-with-where`, as an oxlint JS plugin on TypeScript 7.

Keep the upstream tests in `upstream/` unchanged and make them all pass.
It takes `@r_masseater/oxlint-typed-rules` as a peer and bundles `@r_masseater/eslint-port`; nothing here may copy what the core provides.
