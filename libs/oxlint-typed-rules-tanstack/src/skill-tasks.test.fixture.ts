/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.tsconfig */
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

/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.add-tanstack-rules-task */
export const ADD_TANSTACK_RULES_TASK = `Our TanStack Start app uses TanStack Query, and lints with vp lint (oxlint), without ESLint.
Export lint, the object our vite.config.ts passes as lint, from lint.config.ts, using @r_masseater/oxlint-typed-rules-tanstack, so that the lint:
- reports client code, such as hooks and event handlers, that a component rendered through renderServerComponent uses, even when the component is defined in another file;
- runs the recommended TanStack Query rules;
- keeps quiet about everything else.`;

/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.add-tanstack-rules-project */
export const ADD_TANSTACK_RULES_PROJECT: Readonly<Record<string, string>> = {
  "tsconfig.json": TSCONFIG,
  "src/stateful-widget.tsx": `import { useState } from "react";

export const StatefulWidget = () => {
  const [count] = useState(0);
  return <p onClick={() => count}>{count}</p>;
};
`,
  "src/render.tsx": `import { renderServerComponent } from "@tanstack/react-start/rsc";
import { StatefulWidget } from "./stateful-widget";

export const render = () => renderServerComponent(<StatefulWidget />);
`,
  "src/query.tsx": `import { useQuery } from "@tanstack/react-query";

declare const fetchTodo: (id: number) => Promise<string>;

export const useTodo = (id: number) =>
  useQuery({ queryKey: ["todo"], queryFn: () => fetchTodo(id) });
`,
};

/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.add-tanstack-rules-expected */
export const ADD_TANSTACK_RULES_EXPECTED: readonly string[] = [
  "src/query.tsx:6 tanstack-query(exhaustive-deps)",
  "src/render.tsx:4 tanstack-start(no-client-code-in-server-component)",
];

/** @hime5 oxlint-typed-rules-tanstack.test.skill-tasks.add-tanstack-rules-solutions */
export const ADD_TANSTACK_RULES_SOLUTIONS = {
  correct: `import tanstackQuery from "@r_masseater/oxlint-typed-rules-tanstack/query";

export const lint = {
  jsPlugins: [
    "@r_masseater/oxlint-typed-rules-tanstack/start",
    "@r_masseater/oxlint-typed-rules-tanstack/query",
  ],
  rules: {
    "tanstack-start/no-client-code-in-server-component": "error",
    "tanstack-start/no-async-client-component": "error",
    ...tanstackQuery.configs["flat/recommended"].rules,
  },
};
`,
  renamedPlugin: `import tanstackQuery from "@r_masseater/oxlint-typed-rules-tanstack/query";

export const lint = {
  jsPlugins: [
    { name: "start", specifier: "@r_masseater/oxlint-typed-rules-tanstack/start" },
    "@r_masseater/oxlint-typed-rules-tanstack/query",
  ],
  rules: {
    "tanstack-start/no-client-code-in-server-component": "error",
    "tanstack-start/no-async-client-component": "error",
    ...tanstackQuery.configs["flat/recommended"].rules,
  },
};
`,
} as const;
