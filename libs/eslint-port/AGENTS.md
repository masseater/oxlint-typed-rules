# @r_masseater/eslint-port

This workspace holds what the packages that run ESLint plugins as oxlint plugins share: `upstreamPlugin`, which turns an ESLint plugin into an oxlint plugin, the TypeScript 7 stand-ins for `typescript`, `ts-api-utils` and `@typescript-eslint/utils` that the upstream rules import, and the adapters that run the upstream tests unchanged.

It is private. `@r_masseater/oxlint-typed-rules-tanstack`, `-react` and `-drizzle` bundle it, so nothing outside this repository depends on it.
Keep the files in `upstream/` free of the repository's lint rules; they are not upstream code but they run the upstream tests, and msch skips every `upstream/` directory.
