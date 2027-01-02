# @r_masseater/eslint-port

The part that a port of an ESLint plugin needs. It is private and bundled into the port.

```text
src/upstream-plugin/        turns an ESLint plugin into an oxlint JS plugin: rule ids, configs, usage meter
upstream/typescript-eslint-utils.ts  stands in for `@typescript-eslint/utils`
upstream/examples/          stand in for the test API and the rule tester while the examples are collected
src/vite.ts                 the aliases that the build and the tests use
src/rule-modules.ts         the virtual modules that serve upstream sources to the build
upstream/test-cases.ts      the test-case helpers the adapters use
src/upstream-examples/      collects the examples the upstream tests report and runs them on a packed plugin
upstream/                   the adapter that runs the upstream rule tester
```
