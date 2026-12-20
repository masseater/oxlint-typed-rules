# Typed oxlint rules

Lets a rule of an oxlint JS plugin read TypeScript 7 type information, and runs the rules of ESLint plugins that need it, such as TanStack Start, Query and Router, ESLint React and Drizzle, on oxlint alone.

Each workspace under `libs/` has its own README that names its package and says what it does: the core, one port per ESLint plugin family, and the private package the ports share.
