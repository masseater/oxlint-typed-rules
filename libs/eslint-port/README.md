# @r_masseater/eslint-port

The part that the ports of ESLint plugins in this repository share. It is private and bundled into them.

```text
src/upstream-plugin/        turns an ESLint plugin into an oxlint JS plugin: rule ids, configs, usage meter
src/ts-compat.ts            stands in for `typescript` with the tsrs AST and checker constants
src/node-module.ts          stands in for `node:module` where an upstream rule requires `typescript`
src/ts-api-utils.ts         stands in for `ts-api-utils` on the compat types
src/typescript-eslint-utils.ts  stands in for `@typescript-eslint/utils`
src/vite.ts                 the aliases and the virtual `typescript` module the build and the tests use
src/rule-modules.ts         the virtual modules that serve upstream sources to the build
src/test-cases.ts           the test-case helpers the adapters use
src/recorded-lint.ts        lints one text with one rule and returns the messages and the fix
src/upstream-examples/      collects the examples the upstream tests report and runs them on a packed plugin
upstream/                   the adapter that runs the upstream rule tester
```
