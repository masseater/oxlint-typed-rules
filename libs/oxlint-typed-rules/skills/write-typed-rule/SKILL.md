---
name: write-typed-rule
description: Use when writing a new oxlint or `vp lint` rule that must know the TypeScript type or symbol of an expression, such as reporting a call by what its argument's type is rather than by its spelling, with @r_masseater/oxlint-typed-rules. Covers withTypeInformation, the context and parserServices it gives a rule, reading types through the TypeScript 7 (tsrs) checker, and the failures of an unwrapped rule. Enabling the TanStack, Drizzle or ESLint React rules that the sibling packages already port is a separate task.
---

# write-typed-rule

oxlint gives a JS plugin rule no type information: `context.sourceCode.parserServices` is an empty object.
`withTypeInformation` from `@r_masseater/oxlint-typed-rules` wraps a rule so that, for each linted file, the rule's context carries `parserServices` backed by a TypeScript 7 program built with `tsrs`.

## Requirements

- Install the package as a dev dependency together with its peers `tsrs` (the TypeScript 7 compiler) and `effect`: `vp add -D @r_masseater/oxlint-typed-rules tsrs effect`.
- A linted file is checked in the program of the nearest `tsconfig.json` or `jsconfig.json` above it that contains the file. The projects in the `references` of a config are searched before the next directory up. A config contains the files it lists and, unless it is `composite`, the files that those import. A file that no config contains is checked on its own with the compiler options TypeScript gives a file without a config. The files linted before make no difference.
- When the text oxlint lints differs from the file on disk, that text takes the place of the file in the program, so unsaved editor buffers are checked as typed. Every other file is read once, until a file is linted for the second time or with a changed text, as in an editor. From then on every lint reads the files again.
- When oxlint already has the rule of the same name built in, including the typed `typescript/` rules such as `no-floating-promises`, enable that one instead. With those typed rules enabled as well, type information is built twice, once by this package and once by `tsrs-lint` of the `tsrs` package, and memory grows by that much.

## Setup

A plugin file whose rule reports `JSON.stringify` on a `Map` or `Set`, which serialize to `{}`. It reads the argument's type, so it also catches `ReadonlyMap<string, number> | undefined`:

```ts
import { withTypeInformation } from "@r_masseater/oxlint-typed-rules";
import type { ESTree, Plugin, Visitor } from "vite-plus/lint/plugins";

type TypedContext = Parameters<Parameters<typeof withTypeInformation>[0]["create"]>[0];

type ParserServices = TypedContext["sourceCode"]["parserServices"];

type CheckedType = ReturnType<ParserServices["getTypeAtLocation"]>;

const COLLECTIONS: ReadonlySet<string> = new Set(["Map", "Set", "ReadonlyMap", "ReadonlySet"]);

const collectionIn = (type: CheckedType): string | undefined => {
  const members = type.isUnion() ? type.types : [type];
  return members
    .map((member) => member.getSymbol()?.getName())
    .find((name) => name !== undefined && COLLECTIONS.has(name));
};

const isJsonStringify = (callee: ESTree.Expression): boolean =>
  callee.type === "MemberExpression" &&
  callee.object.type === "Identifier" &&
  callee.object.name === "JSON" &&
  callee.property.type === "Identifier" &&
  callee.property.name === "stringify";

const noStringifyCollection = withTypeInformation({
  meta: {
    type: "problem",
    messages: { collection: "JSON.stringify turns a {{name}} into {}." },
    schema: [],
  },
  create: (context: TypedContext): Visitor => {
    const services = context.sourceCode.parserServices;
    return {
      CallExpression: (node: ESTree.CallExpression) => {
        const [value] = node.arguments;
        if (
          !isJsonStringify(node.callee) ||
          value === undefined ||
          value.type === "SpreadElement"
        ) {
          return;
        }
        const name = collectionIn(services.getTypeAtLocation(value));
        if (name !== undefined) {
          context.report({ node: value, messageId: "collection", data: { name } });
        }
      },
    };
  },
});

const plugin: Plugin = {
  meta: { name: "serialize" },
  rules: { "no-stringify-collection": noStringifyCollection },
};

export default plugin;
```

Register the file as a local plugin and enable the rule with the plugin's `meta.name` as prefix:

```ts
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    jsPlugins: ["./lint/serialize.ts"],
    rules: { "serialize/no-stringify-collection": "error" },
  },
});
```

Result: `vp lint` reports `serialize(no-stringify-collection)` on `JSON.stringify(new Set(["a"]))` and stays quiet on `JSON.stringify(["a"])`.

## Core Patterns

### Read what `parserServices` offers

`withTypeInformation(rule)` takes `{ meta, create }` and returns a rule for `rules` of a plugin. Inside `create`, `context.sourceCode.parserServices` has:

| Member                                  | Gives                                                                                                                                                                                                                |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getTypeAtLocation(esTreeNode)`         | the type of an ESTree node                                                                                                                                                                                           |
| `getSymbolAtLocation(esTreeNode)`       | its symbol, or `undefined`                                                                                                                                                                                           |
| `esTreeNodeToTSNodeMap.get(esTreeNode)` | the `tsrs` node that typescript-eslint pairs with it, or the innermost `tsrs` node around an ESTree node that has none, such as `TSTypeAnnotation`                                                                   |
| `tsNodeToESTreeNodeMap.get(tsNode)`     | the ESTree node that typescript-eslint pairs with it, or `undefined` for a token, a node that only TypeScript has, such as `VariableDeclarationList`, and a node of another file                                     |
| `program.getTypeChecker()`              | a checker with the methods of `CompatChecker`, such as `getTypeAtLocation`, `getAliasedSymbol`, `getTypeOfSymbol`, `getAwaitedType`, `getResolvedSignature`, `getPropertiesOfType`, `isArrayType` and `typeToString` |
| `program.getSourceFiles()`              | the source files of the project, without declaration files and the files in `node_modules`                                                                                                                           |
| `program.native`                        | the `tsrs` project, whose `checker` is the full TypeScript 7 checker                                                                                                                                                 |

`withTypeInformation` returns an empty visitor for a file that is not TypeScript or JavaScript, such as a `.vue` file, so `parserServices` is always set when `create` runs. `withOptionalTypeInformation` runs the rule on those files too, with `parserServices` set to `undefined`.

### Use the narrow type surface, then `native` for the rest

A type from `getTypeAtLocation` mirrors the old `typescript` API for what typescript-eslint rules read: `flags`, `symbol` and `getSymbol()`, `aliasSymbol`, `types`, `isUnion()`, `isIntersection()`, `isClass()`, `isLiteral()`, `isStringLiteral()`, `isNumberLiteral()`, `intrinsicName`, `value`, `getProperty(name)`, `getProperties()`, `getCallSignatures()` and `getConstructSignatures()`. As in `typescript`, the types `true` and `false` have an `intrinsicName` and no `value`, and `isLiteral()` is false for them. A symbol has `name`, `getName()`, `flags`, `declarations` and `getDeclarations()`. A signature has `declaration`, `parameters` and `getReturnType()`.
For anything else, use `type.native`, a `tsrs` `Type` with methods such as `isObjectType()`, `isTypeParameter()` and `isTemplateLiteralType()`, together with `services.program.native.checker`:

```ts
import type { withTypeInformation } from "@r_masseater/oxlint-typed-rules";
import type { ESTree } from "vite-plus/lint/plugins";

type TypedContext = Parameters<Parameters<typeof withTypeInformation>[0]["create"]>[0];

type ParserServices = TypedContext["sourceCode"]["parserServices"];

export const describeType = (services: ParserServices, node: ESTree.Expression): string => {
  const type = services.getTypeAtLocation(node).native;
  const checker = services.program.native.checker;
  return type.isTemplateLiteralType()
    ? `template ${checker.typeToString(type)}`
    : checker.typeToString(type);
};
```

Take `SyntaxKind`, the node guards and the flag enums from `tsrs/ast`, `tsrs/ast/is` and `tsrs/sync`: the nodes and types come from `tsrs`, not from the `typescript` package.

## Common Mistakes

### HIGH: Exporting the rule without `withTypeInformation`

```ts
import type { withTypeInformation } from "@r_masseater/oxlint-typed-rules";
import type { Visitor } from "vite-plus/lint/plugins";

type TypedContext = Parameters<Parameters<typeof withTypeInformation>[0]["create"]>[0];

export const unwrapped = {
  meta: { type: "problem", messages: {}, schema: [] },
  create: (context: TypedContext): Visitor => {
    const services = context.sourceCode.parserServices;
    return { CallExpression: (node) => void services.getTypeAtLocation(node) };
  },
};
```

oxlint sets `parserServices` to `{}`, so every file fails with `Error running JS plugin ... TypeError: services.getTypeAtLocation is not a function`, and the rule reports nothing. Wrap every rule that reads `parserServices` with `withTypeInformation` (see [typed-rule.ts](../../src/typed-rule/typed-rule.ts)).

### HIGH: Calling `typescript` or `tsrs` type methods on the compat type

`services.getTypeAtLocation(node).isUnionType()` throws `isUnionType is not a function`, which stops the plugin for the whole file. Call `isUnion()` on the compat type, or `isUnionType()` on `type.native` ([compat-type.ts](../../src/compat-type.ts)).

### HIGH: Reading the symbol of a possibly undefined value

A union such as `Map<string, number> | undefined` has no symbol, so `getSymbol()` returns `undefined` and the rule misses the case. Check `isUnion()` and look at each of `type.types`, as `collectionIn` does in Setup.

### MEDIUM: Mapping a declaration back to ESTree

`symbol.getDeclarations()` returns `tsrs` nodes that often live in another file, such as `lib.es2015.collection.d.ts`, and `tsNodeToESTreeNodeMap.get` returns `undefined` for them. Report on the ESTree node you are visiting, and read other files through the `tsrs` node, for example `declaration.getSourceFile().fileName`.

## Completion

1. Lint a file with one case the rule must report and one it must leave alone. The report names the rule as `<meta.name>(<rule>)`.
2. An `Error running JS plugin` line names the failing call: a `... is not a function` on a `parserServices` member means the rule is not wrapped, and on a type method means a `typescript` or `tsrs` method was called on the compat type.
3. No report and no error: check the case's type with `services.program.getTypeChecker().typeToString(type)` in a temporary report message; a union or alias often explains the miss.

## 出典

- [typed-rule.ts](../../src/typed-rule/typed-rule.ts)
- [parser-services.ts](../../src/typed-rule/parser-services.ts), [node-maps.ts](../../src/typed-rule/node-maps.ts)
- [placement.ts](../../src/placement.ts), [projects.ts](../../src/projects.ts)
- [compat.ts](../../src/compat.ts), [compat-type.ts](../../src/compat-type.ts), [compat-symbol.ts](../../src/compat-symbol.ts)
- [index.ts](../../src/index.ts)
