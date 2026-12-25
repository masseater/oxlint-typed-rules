/** @hime5 oxlint-typed-rules.test.linted-types.plugin */
export const TYPES_PLUGIN = `import childProcess from "node:child_process";
import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const { spawn } = childProcess;
const children = [];
childProcess.spawn = (...args) => {
  const child = spawn(...args);
  children.push(child);
  return child;
};

const { withTypeInformation } = await import("@r_masseater/oxlint-typed-rules");
const core = realpathSync(fileURLToPath(import.meta.resolve("@r_masseater/oxlint-typed-rules")));
const { SyntaxKind } = await import(
  pathToFileURL(createRequire(core).resolve("tsrs/ast")).href
);

const kindName = (node) =>
  Object.keys(SyntaxKind).find((name) => SyntaxKind[name] === node.kind);

const rule = (create) => ({
  meta: { type: "problem", messages: { seen: "{{seen}}" }, schema: [] },
  create: (context) =>
    create(context, (node, seen) => context.report({ node, messageId: "seen", data: { seen } })),
});

const declared = rule((context, report) => {
  const services = context.sourceCode.parserServices;
  const checker = services.program.getTypeChecker();
  return {
    VariableDeclarator: (node) =>
      report(node, node.id.name + ": " + checker.typeToString(services.getTypeAtLocation(node))),
  };
});

const pairs = rule((context, report) => {
  const { sourceCode } = context;
  const services = sourceCode.parserServices;
  const pair = (from, to, offset) => {
    const { line, column } = sourceCode.getLocFromIndex(offset);
    report(sourceCode.ast, from + " -> " + to + " at " + line + ":" + (column + 1));
  };
  const visitEsTree = (node) => {
    pair(node.type, kindName(services.esTreeNodeToTSNodeMap.get(node)), node.range[0]);
    for (const key of sourceCode.visitorKeys[node.type]) {
      [node[key]].flat().filter(Boolean).forEach(visitEsTree);
    }
  };
  const visitTs = (node) => {
    const found = services.tsNodeToESTreeNodeMap.get(node)?.type ?? "nothing";
    pair(kindName(node), found, node.getStart());
    node.forEachChild(visitTs);
  };
  return {
    Program: (program) => {
      if (context.options[0] === "to TypeScript") {
        visitEsTree(program);
      } else {
        visitTs(services.program.getSourceFile(context.filename));
      }
    },
  };
});

const KINDS_OF_TYPES = [
  "isUnion",
  "isIntersection",
  "isClass",
  "isLiteral",
  "isStringLiteral",
  "isNumberLiteral",
];

const members = rule((context, report) => {
  const services = context.sourceCode.parserServices;
  const show = (value) =>
    typeof value === "object" ? value.negative + " " + value.base10Value : String(value);
  const checker = services.program.getTypeChecker();
  const isBuiltIn = ({ declarations }) =>
    declarations.some((node) => services.program.isSourceFileDefaultLibrary(node.getSourceFile()));
  const describe = (type) => [
    ...KINDS_OF_TYPES.filter((name) => type[name]()),
    ...["value", "intrinsicName"]
      .filter((name) => type[name] !== undefined)
      .map((name) => name + "=" + show(type[name])),
    ...["symbol", "aliasSymbol"]
      .filter((name) => type[name] !== undefined)
      .map((name) => name + "=" + type[name].name + (isBuiltIn(type[name]) ? " (built in)" : "")),
    ...type
      .getConstructSignatures()
      .map((signature) => "new=" + checker.typeToString(signature.getReturnType())),
  ];
  return {
    VariableDeclarator: (node) =>
      report(node, [node.id.name + ":", ...describe(services.getTypeAtLocation(node))].join(" ")),
  };
});

const files = rule((context, report) => ({
  Program: (node) => {
    const { program } = context.sourceCode.parserServices;
    const root = program.getCurrentDirectory() + "/";
    const found = program.getSourceFiles().map(({ fileName }) => fileName.replace(root, ""));
    report(node, found.sort().join(" "));
  },
}));

const processes = rule((_context, report) => ({
  Program: (node) => report(node, "tsrs processes: " + children.length),
}));

const kill = rule((context) => ({
  "Program:exit": () => {
    if (context.sourceCode.text.includes("kill tsrs here")) {
      children.at(-1).kill("SIGKILL");
    }
  },
}));

export default {
  meta: { name: "types" },
  rules: {
    declared: withTypeInformation(declared),
    files: withTypeInformation(files),
    members: withTypeInformation(members),
    pairs: withTypeInformation({ ...pairs, meta: { ...pairs.meta, schema: false } }),
    processes,
    kill,
  },
};
`;

/** @hime5 oxlint-typed-rules.test.linted-types.options */
const OPTIONS = '"module": "preserve", "moduleResolution": "bundler", "noEmit": true, "types": []';

/** @hime5 oxlint-typed-rules.test.linted-types.order-project */
export const ORDER_PROJECT: Readonly<Record<string, string>> = {
  "importer/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": false }, "include": ["src"] }`,
  "importer/src/index.ts": `import { found } from "../../imported/src/index.ts";

export const again = found;
`,
  "imported/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": true }, "include": ["src"] }`,
  "imported/src/index.ts": `export const found = ["a"].find((item) => item.length > 0);
`,
  "solution/tsconfig.json":
    '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.test.json" }] }',
  "solution/tsconfig.app.json": `{ "compilerOptions": { ${OPTIONS}, "strict": true, "composite": true }, "include": ["src"], "exclude": ["src/**/*.test.ts"] }`,
  "solution/tsconfig.test.json": `{ "compilerOptions": { ${OPTIONS}, "strict": false }, "include": ["src"] }`,
  "solution/src/app.ts": `export const found = ["a"].find((item) => item.length > 0);
`,
  "solution/src/app.test.ts": `import { found } from "./app.ts";

export const tested = found;
`,
  "outside/first.ts": `const shared = 1 as number;
`,
  "outside/second.ts": `const copy = shared;
`,
  "above/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": false }, "include": ["*.ts", "part/*.config.ts"] }`,
  "above/index.ts": `export const top = 1;
`,
  "above/part/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": true }, "include": ["src"] }`,
  "above/part/src/index.ts": `export const inner = 1;
`,
  "above/part/tool.config.ts": `export const found = ["a"].find((item) => item.length > 0);
`,
  "user/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": false }, "files": ["index.ts", "../used/index.ts"] }`,
  "user/index.ts": `export { found } from "../used/index.ts";
`,
  "used/index.ts": `export const found = ["a"].find((item) => item.length > 0);
`,
  "merged/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": true }, "include": ["**/*.ts"] }`,
  "merged/a/index.ts": `var shared: string;
`,
  "merged/b/tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": true }, "include": ["*.ts"] }`,
  "merged/b/index.ts": `var shared: number;
`,
  "merged/main.ts": `const copy = shared;
`,
};

/** @hime5 oxlint-typed-rules.test.linted-types.order-cases */
export const ORDER_CASES = [
  {
    name: "a file of another project that imports it",
    before: "importer/src/index.ts",
    file: "imported/src/index.ts",
    expected: ["imported/src/index.ts found: string | undefined"],
  },
  {
    name: "a test of the same directory with its own tsconfig",
    before: "solution/src/app.test.ts",
    file: "solution/src/app.ts",
    expected: ["solution/src/app.ts found: string | undefined"],
  },
  {
    name: "another script outside every tsconfig",
    before: "outside/first.ts",
    file: "outside/second.ts",
    expected: ["outside/second.ts copy: any"],
  },
  {
    name: "a file of the tsconfig above the nearest one, the only one that lists it",
    before: "above/index.ts",
    file: "above/part/tool.config.ts",
    expected: ["above/part/tool.config.ts found: string"],
  },
  {
    name: "a file of a project elsewhere that lists it",
    before: "user/index.ts",
    file: "used/index.ts",
    expected: ["used/index.ts found: string | undefined"],
  },
  {
    name: "a file of a project below that shares files with its own",
    before: "merged/b/index.ts",
    file: "merged/main.ts",
    expected: ["merged/main.ts copy: string"],
  },
];

/** @hime5 oxlint-typed-rules.test.linted-types.source-project */
export const SOURCE_PROJECT: Readonly<Record<string, string>> = {
  "tsconfig.json": `{ "compilerOptions": { ${OPTIONS}, "strict": true, "allowJs": true, "jsx": "preserve" }, "include": ["src"] }`,
  "src/a.ts": `export const first = ["a"].find((item) => item.length > 0);
`,
  "src/b.mts": `// kill tsrs here
export const second = [1].find((item) => item > 0);
`,
  "src/c.jsx": `export const third = ["c"].find((item) => item.length > 0);
`,
  "src/shapes.d.mts": `export interface Shape {}
`,
  "src/old-shapes.d.cts": `export interface OldShape {}
`,
  "src/view.vue": `<script setup lang="ts">
const count = [1].find((item) => item > 0);
</script>
<template><p>{{ count }}</p></template>
`,
};

/** @hime5 oxlint-typed-rules.test.linted-types.source-types */
export const SOURCE_TYPES: readonly string[] = [
  "src/a.ts first: string | undefined",
  "src/b.mts second: number | undefined",
  "src/c.jsx third: string | undefined",
];
