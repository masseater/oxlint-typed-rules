`JSON.stringify` turns a `Map` or a `Set` into `{}`, and we keep shipping that bug.
We lint with `vp lint` (oxlint). Write `lint/serialize.ts`, an oxlint JS plugin whose `meta.name` is `serialize`, with a rule `no-stringify-collection` that reports the argument of `JSON.stringify(value)` whenever the type of `value` is a `Map`, `Set`, `ReadonlyMap` or `ReadonlySet`, including when the value may also be `undefined`, and stays quiet for arrays and plain objects.
Decide from the TypeScript type of the argument, not from variable names; `@r_masseater/oxlint-typed-rules` is installed.
