/** @hime5 oxlint-typed-rules-react.test.skill-tasks.tsconfig */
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

/** @hime5 oxlint-typed-rules-react.test.skill-tasks.add-react-rules-task */
export const ADD_REACT_RULES_TASK = `Our React app lints with vp lint (oxlint), without ESLint.
Export lint, the object our vite.config.ts passes as lint, from lint.config.ts, using @r_masseater/oxlint-typed-rules-react, so that the lint:
- reports a list item whose key is its array index;
- keeps quiet about everything else, such as a list item keyed by a stable id.`;

/** @hime5 oxlint-typed-rules-react.test.skill-tasks.add-react-rules-project */
export const ADD_REACT_RULES_PROJECT: Readonly<Record<string, string>> = {
  "tsconfig.json": TSCONFIG,
  "src/list.tsx": `declare const items: readonly { readonly id: string; readonly name: string }[];

export const ByIndex = () => (
  <ul>
    {items.map((item, index) => (
      <li key={index}>{item.name}</li>
    ))}
  </ul>
);

export const ById = () => (
  <ul>
    {items.map((item) => (
      <li key={item.id}>{item.name}</li>
    ))}
  </ul>
);
`,
};

/** @hime5 oxlint-typed-rules-react.test.skill-tasks.add-react-rules-expected */
export const ADD_REACT_RULES_EXPECTED: readonly string[] = [
  "src/list.tsx:6 @eslint-react(no-array-index-key)",
];

/** @hime5 oxlint-typed-rules-react.test.skill-tasks.add-react-rules-solutions */
export const ADD_REACT_RULES_SOLUTIONS = {
  correct: `import eslintReact from "@r_masseater/oxlint-typed-rules-react";

type Severity = "error" | "warn" | "off";

const isSeverity = (entry: [string, unknown]): entry is [string, Severity] =>
  entry[1] === "error" || entry[1] === "warn" || entry[1] === "off";

export const lint = {
  jsPlugins: ["@r_masseater/oxlint-typed-rules-react"],
  rules: Object.fromEntries(
    Object.entries(eslintReact.configs["recommended-type-checked"].rules ?? {}).filter(isSeverity),
  ),
};
`,
  renamedPlugin: `import eslintReact from "@r_masseater/oxlint-typed-rules-react";

type Severity = "error" | "warn" | "off";

const isSeverity = (entry: [string, unknown]): entry is [string, Severity] =>
  entry[1] === "error" || entry[1] === "warn" || entry[1] === "off";

export const lint = {
  jsPlugins: [{ name: "eslint-react", specifier: "@r_masseater/oxlint-typed-rules-react" }],
  rules: Object.fromEntries(
    Object.entries(eslintReact.configs["recommended-type-checked"].rules ?? {}).filter(isSeverity),
  ),
};
`,
} as const;
