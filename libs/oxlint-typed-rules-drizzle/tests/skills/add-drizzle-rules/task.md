# add-drizzle-rules

Our app uses Drizzle and lints with `vp lint` (oxlint), without ESLint.
Export `lint`, the object our `vite.config.ts` passes as `lint`, from `lint.config.ts`, using `@r_masseater/oxlint-typed-rules-drizzle`, so that the lint:

- reports a Drizzle delete or update without `where` on our database object, which is always called `db`;
- keeps quiet about everything else, such as deleting from a `Map`.

## Check

The starting project, the expected reports and the solutions are in [skill-tasks.test.fixture.ts](../../../src/skill-tasks.test.fixture.ts). [skill-tasks.test.ts](../../../src/skill-tasks.boundary.test.ts) installs the built packages into a temporary copy of the project, loads `lint.config.ts` with Node.js, runs oxlint with that config and compares the reports.
Grade a consumer's file with `OXLINT_TYPED_RULES_DRIZZLE_CANDIDATE=<path to lint.config.ts> vp test run src/skill-tasks.boundary.test.ts` in this package, after `vp run build`.
