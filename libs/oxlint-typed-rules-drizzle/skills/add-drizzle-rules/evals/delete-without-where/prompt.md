Our app uses Drizzle and lints with `vp lint` (oxlint), without ESLint.
Export `lint`, the object our `vite.config.ts` passes as `lint`, from `lint.config.ts`, using `@r_masseater/oxlint-typed-rules-drizzle`, so that the lint:

- reports a Drizzle delete or update without `where` on our database object, which is always called `db`;
- keeps quiet about everything else, such as deleting from a `Map`.
