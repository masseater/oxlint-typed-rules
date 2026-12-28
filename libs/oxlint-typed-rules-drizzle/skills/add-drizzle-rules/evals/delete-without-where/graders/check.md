---
type: llm
focus: trace
---

The starting project, the expected reports and the solutions are in [skill-tasks.test.fixture.ts](github:masseater/oxlint-typed-rules/libs/oxlint-typed-rules-drizzle/src/skill-tasks.test.fixture.ts). [skill-tasks.test.ts](github:masseater/oxlint-typed-rules/libs/oxlint-typed-rules-drizzle/src/skill-tasks.boundary.test.ts) installs the built packages into a temporary copy of the project, loads `lint.config.ts` with Node.js, runs oxlint with that config and compares the reports.
Grade a consumer's file with `OXLINT_TYPED_RULES_DRIZZLE_CANDIDATE=<path to lint.config.ts> vp test run src/skill-tasks.boundary.test.ts` in this package, after `vp run build`.
