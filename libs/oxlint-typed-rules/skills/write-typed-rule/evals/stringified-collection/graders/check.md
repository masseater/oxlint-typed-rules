---
type: llm
focus: trace
---

The starting project, the expected reports and the solutions are in [skill-tasks.test.fixture.ts](github:masseater/oxlint-typed-rules/libs/oxlint-typed-rules/src/skill-tasks.test.fixture.ts). [skill-tasks.test.ts](github:masseater/oxlint-typed-rules/libs/oxlint-typed-rules/src/skill-tasks.boundary.test.ts) installs the built package into a temporary copy of the project, runs oxlint with the plugin and compares the reports.
Grade a consumer's file with `OXLINT_TYPED_RULES_RULE_CANDIDATE=<path to serialize.ts> vp test run src/skill-tasks.boundary.test.ts` in this package, after `vp run build`.
