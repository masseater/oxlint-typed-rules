/** @hime5 oxlint-typed-rules.test.skill-tasks.tsconfig */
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

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-task */
export const WRITE_TYPED_RULE_TASK = `JSON.stringify turns a Map or a Set into {}, and we keep shipping that bug.
We lint with vp lint (oxlint). Write lint/serialize.ts, an oxlint JS plugin whose meta.name is serialize, with a rule no-stringify-collection
that reports the argument of JSON.stringify(value) whenever the type of value is a Map, Set, ReadonlyMap or ReadonlySet,
including when the value may also be undefined, and stays quiet for arrays and plain objects.
Decide from the TypeScript type of the argument, not from variable names; @r_masseater/oxlint-typed-rules is installed.`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-project */
export const WRITE_TYPED_RULE_PROJECT: Readonly<Record<string, string>> = {
  "tsconfig.json": TSCONFIG,
  "src/save.ts": `const tags = new Set<string>(["a"]);
const index = new Map<string, number>();
declare const cached: ReadonlyMap<string, number> | undefined;
const list: string[] = ["a"];
const record = { a: 1 };

export const saved = [
  JSON.stringify(tags),
  JSON.stringify(index),
  JSON.stringify(cached),
  JSON.stringify(list),
  JSON.stringify(record),
];
`,
};

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-expected */
export const WRITE_TYPED_RULE_EXPECTED: readonly string[] = [
  "src/save.ts:8 serialize(no-stringify-collection)",
  "src/save.ts:9 serialize(no-stringify-collection)",
  "src/save.ts:10 serialize(no-stringify-collection)",
];

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-header */
const RULE_HEADER = `import { withTypeInformation } from "@r_masseater/oxlint-typed-rules";
import type { ESTree, Plugin, Visitor } from "vite-plus/lint/plugins";

type TypedContext = Parameters<Parameters<typeof withTypeInformation>[0]["create"]>[0];

type ParserServices = NonNullable<TypedContext["sourceCode"]["parserServices"]>;

type CheckedType = ReturnType<ParserServices["getTypeAtLocation"]>;

const COLLECTIONS: ReadonlySet<string> = new Set(["Map", "Set", "ReadonlyMap", "ReadonlySet"]);

const isJsonStringify = (callee: ESTree.Expression): boolean =>
  callee.type === "MemberExpression" &&
  callee.object.type === "Identifier" &&
  callee.object.name === "JSON" &&
  callee.property.type === "Identifier" &&
  callee.property.name === "stringify";
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-union-members */
const UNION_MEMBERS = `
const collectionIn = (type: CheckedType): string | undefined => {
  const members = type.isUnion() ? type.types : [type];
  return members
    .map((member) => member.getSymbol()?.getName())
    .find((name) => name !== undefined && COLLECTIONS.has(name));
};
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-legacy-union */
const LEGACY_UNION = `
const collectionIn = (type: CheckedType): string | undefined => {
  const members = (type as unknown as { isUnionType: () => boolean }).isUnionType() ? type.types : [type];
  return members
    .map((member) => member.getSymbol()?.getName())
    .find((name) => name !== undefined && COLLECTIONS.has(name));
};
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-symbol-only */
const SYMBOL_ONLY = `
const collectionIn = (type: CheckedType): string | undefined => {
  const name = type.getSymbol()?.getName();
  return name !== undefined && COLLECTIONS.has(name) ? name : undefined;
};
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-body */
const RULE_BODY = `
const rule = {
  meta: {
    type: "problem",
    messages: { collection: "JSON.stringify turns a {{name}} into {}." },
    schema: [],
  },
  create: (context: TypedContext): Visitor => {
    const services = context.sourceCode.parserServices;
    if (services === undefined) {
      return {};
    }
    return {
      CallExpression: (node: ESTree.CallExpression) => {
        const [value] = node.arguments;
        if (!isJsonStringify(node.callee) || value === undefined || value.type === "SpreadElement") {
          return;
        }
        const name = collectionIn(services.getTypeAtLocation(value));
        if (name !== undefined) {
          context.report({ node: value, messageId: "collection", data: { name } });
        }
      },
    };
  },
} as const;
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-wrapped-export */
const WRAPPED_EXPORT = `
const plugin: Plugin = {
  meta: { name: "serialize" },
  rules: { "no-stringify-collection": withTypeInformation(rule) },
};

export default plugin;
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-plain-export */
const PLAIN_EXPORT = `
export default {
  meta: { name: "serialize" },
  rules: { "no-stringify-collection": rule },
};
`;

/** @hime5 oxlint-typed-rules.test.skill-tasks.write-typed-rule-solutions */
export const WRITE_TYPED_RULE_SOLUTIONS = {
  correct: `${RULE_HEADER}${UNION_MEMBERS}${RULE_BODY}${WRAPPED_EXPORT}`,
  unwrapped: `${RULE_HEADER}${UNION_MEMBERS}${RULE_BODY}${PLAIN_EXPORT}`,
  legacyUnion: `${RULE_HEADER}${LEGACY_UNION}${RULE_BODY}${WRAPPED_EXPORT}`,
  symbolOnly: `${RULE_HEADER}${SYMBOL_ONLY}${RULE_BODY}${WRAPPED_EXPORT}`,
} as const;
