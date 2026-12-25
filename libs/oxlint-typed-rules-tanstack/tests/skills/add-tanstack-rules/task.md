# add-tanstack-rules

Our TanStack Start app uses TanStack Query, and lints with `vp lint` (oxlint), without ESLint.
Export `lint`, the object our `vite.config.ts` passes as `lint`, from `lint.config.ts`, using `@r_masseater/oxlint-typed-rules-tanstack`, so that the lint:

- reports client code, such as hooks and event handlers, that a component rendered through `renderServerComponent` uses, even when the component is defined in another file;
- runs the recommended TanStack Query rules;
- keeps quiet about everything else.

## Check

The starting project, the expected reports and the solutions are in [skill-tasks.test.fixture.ts](../../../src/skill-tasks.test.fixture.ts). [skill-tasks.test.ts](../../../src/skill-tasks.boundary.test.ts) installs the built packages into a temporary copy of the project, loads `lint.config.ts` with Node.js, runs oxlint with that config and compares the reports.
Grade a consumer's file with `OXLINT_TYPED_RULES_TANSTACK_CANDIDATE=<path to lint.config.ts> vp test run src/skill-tasks.boundary.test.ts` in this package, after `vp run build`.
