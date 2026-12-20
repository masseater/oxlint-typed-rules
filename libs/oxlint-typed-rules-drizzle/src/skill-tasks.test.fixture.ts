/** @hime5 oxlint-typed-rules-drizzle.test.skill-tasks.tsconfig */
const TSCONFIG = `{
  "compilerOptions": {
    "jsx": "react-jsx",
    "module": "preserve",
    "moduleResolution": "bundler",
    "strict": true
  },
  "include": ["src"]
}
`;

/** @hime5 oxlint-typed-rules-drizzle.test.skill-tasks.add-drizzle-rules-task */
export const ADD_DRIZZLE_RULES_TASK = `Our app uses Drizzle and lints with vp lint (oxlint), without ESLint.
Export lint, the object our vite.config.ts passes as lint, from lint.config.ts, using @r_masseater/oxlint-typed-rules-drizzle, so that the lint:
- reports a Drizzle delete or update without where on our database object, which is always called db;
- keeps quiet about everything else, such as deleting from a Map.`;

/** @hime5 oxlint-typed-rules-drizzle.test.skill-tasks.add-drizzle-rules-project */
export const ADD_DRIZZLE_RULES_PROJECT: Readonly<Record<string, string>> = {
  "tsconfig.json": TSCONFIG,
  "src/db.ts": `declare const db: {
  delete: (table: string) => Promise<void> & { where: (clause: string) => Promise<void> };
  update: (table: string) => { set: (values: object) => Promise<void> & { where: (clause: string) => Promise<void> } };
};
declare const users: string;
const sessions = new Map<string, number>();

export const purge = async (id: string) => {
  await db.delete(users);
  await db.update(users).set({ active: false });
  sessions.delete(id);
  await db.delete(users).where(id);
};
`,
};

/** @hime5 oxlint-typed-rules-drizzle.test.skill-tasks.add-drizzle-rules-expected */
export const ADD_DRIZZLE_RULES_EXPECTED: readonly string[] = [
  "src/db.ts:9 drizzle(enforce-delete-with-where)",
  "src/db.ts:10 drizzle(enforce-update-with-where)",
];

/** @hime5 oxlint-typed-rules-drizzle.test.skill-tasks.add-drizzle-rules-solutions */
export const ADD_DRIZZLE_RULES_SOLUTIONS = {
  correct: `const drizzleObjectName = ["db"];

export const lint = {
  jsPlugins: ["@r_masseater/oxlint-typed-rules-drizzle"],
  rules: {
    "drizzle/enforce-delete-with-where": ["error", { drizzleObjectName }],
    "drizzle/enforce-update-with-where": ["error", { drizzleObjectName }],
  },
};
`,
  drizzleConfig: `import drizzle from "@r_masseater/oxlint-typed-rules-drizzle";

export const lint = {
  jsPlugins: ["@r_masseater/oxlint-typed-rules-drizzle"],
  rules: { ...drizzle.configs.recommended.rules },
};
`,
} as const;
