/** @hime5 oxlint-typed-rules.test.node-pairs.node-pairs */
export interface NodePairs {
  readonly asTypescriptEslint: readonly string[];
  readonly unlikeTypescriptEslint: readonly string[];
}

/** @hime5 oxlint-typed-rules.test.node-pairs.tsconfig */
const TSCONFIG =
  '{ "compilerOptions": { "strict": true, "module": "preserve", "moduleResolution": "bundler", "jsx": "preserve", "noEmit": true, "types": [], "target": "es2023" }, "include": ["src"] }';

/** @hime5 oxlint-typed-rules.test.node-pairs.source */
export const NODES_SOURCE: Readonly<Record<string, string>> = {
  "tsconfig.json": TSCONFIG,
  "src/nodes.tsx": `import first, { type Second as renamed } from "./other.ts";
export const limit: number = 1, { size, inner: [head = 2] } = first;
export default function read(this: Window, path?: string, { deep }: renamed = first, ...rest: number[]) {
  path;
  for (const item of rest) (item);
  return typeof path === "string" ? { path, deep } : null;
}
export abstract class Store<Item> extends Map<string, Item> implements Shape {
  label;
  static open: Shape | null = null;
  constructor(private readonly name: string, public count = 0) {
    super();
  }
  abstract load<Key extends keyof Item>(key: Key): asserts key is Key;
  get [Symbol.iterator]() {
    return super[Symbol.iterator];
  }
}
interface Shape extends Base {
  tag: "a" | -1;
  (index: number): void;
}
enum Level { Low, High = "high" }
declare namespace Outer { type Alias = [name?: string]; }
export { limit as bound };
try {
  read?.call(window, \`a\${limit}\`)!;
} catch (error: unknown) {
  throw <Level bold size={(size)}>text{}</Level>;
}
`,
  "src/other.ts": `export type Second = { deep: number };
const first = { size: 1, inner: [1], deep: 2 };
export default first;
`,
};

/** @hime5 oxlint-typed-rules.test.node-pairs.to-typescript */
export const TO_TYPESCRIPT: NodePairs = {
  asTypescriptEslint: [
    "ArrayPattern -> ArrayBindingPattern at 2:48",
    "AssignmentPattern -> BindingElement at 2:49",
    "AssignmentPattern -> Parameter at 3:59 11:53",
    "BinaryExpression -> BinaryExpression at 6:10",
    "BlockStatement -> Block at 3:105 11:64 15:27 26:5 28:26",
    "CallExpression -> CallExpression at 12:5 27:3",
    "CatchClause -> CatchClause at 28:3",
    "ChainExpression -> NonNullExpression at 27:3",
    "ClassBody -> ClassDeclaration at 8:78",
    "ClassDeclaration -> ClassDeclaration at 8:8",
    "ConditionalExpression -> ConditionalExpression at 6:10",
    "ExportDefaultDeclaration -> FunctionDeclaration at 3:1",
    "ExportNamedDeclaration -> ClassDeclaration at 8:1",
    "ExportNamedDeclaration -> ExportDeclaration at 25:1",
    "ExportNamedDeclaration -> VariableStatement at 2:1",
    "ExportSpecifier -> ExportSpecifier at 25:10",
    "ExpressionStatement -> ExpressionStatement at 4:3 5:28 12:5 27:3",
    "ForOfStatement -> ForOfStatement at 5:3",
    "FunctionDeclaration -> FunctionDeclaration at 3:16",
    "FunctionExpression -> Constructor at 11:14",
    "FunctionExpression -> GetAccessor at 15:24",
    "Identifier -> Constructor at 11:3",
    "Identifier -> Identifier at 1:8 1:22 1:32 2:14 2:35 2:35 2:41 2:49 2:63 3:25 3:30 3:36 3:44 3:61 3:61 3:69 3:79 3:89 4:3 5:14 5:22 5:29 6:17 6:39 6:39 6:45 6:45 8:23 8:29 8:43 8:55 8:72 9:3 10:10 10:16 11:32 11:53 14:12 14:17 14:35 14:41 14:46 14:60 14:67 15:8 15:15 16:18 16:25 19:11 19:25 20:3 21:4 23:6 23:14 23:19 24:19 24:32 24:41 25:10 25:19 27:3 27:9 27:14 27:26 28:10 29:28",
    "ImportDeclaration -> ImportDeclaration at 1:1",
    "ImportDefaultSpecifier -> ImportClause at 1:8",
    "ImportSpecifier -> ImportSpecifier at 1:17",
    "JSXAttribute -> JsxAttribute at 29:16 29:21",
    "JSXClosingElement -> JsxClosingElement at 29:41",
    "JSXElement -> JsxElement at 29:9",
    "JSXEmptyExpression -> JsxExpression at 29:40",
    "JSXExpressionContainer -> JsxExpression at 29:26 29:39",
    "JSXIdentifier -> Identifier at 29:10 29:16 29:21 29:43",
    "JSXOpeningElement -> JsxOpeningElement at 29:9",
    "JSXText -> JsxText at 29:35",
    "Literal -> NullKeyword at 6:54 10:31",
    "Literal -> NumericLiteral at 2:30 2:56 11:61 20:15",
    "Literal -> StringLiteral at 1:47 6:26 20:8 23:26",
    "MemberExpression -> ElementAccessExpression at 16:12",
    "MemberExpression -> PropertyAccessExpression at 15:8 16:18 27:3",
    "MethodDefinition -> Constructor at 11:3",
    "MethodDefinition -> GetAccessor at 15:3",
    "ObjectExpression -> ObjectLiteralExpression at 6:37",
    "ObjectPattern -> ObjectBindingPattern at 2:33 3:59",
    "Program -> SourceFile at 1:1",
    "Property -> BindingElement at 2:35 2:41 3:61",
    "Property -> ShorthandPropertyAssignment at 6:39 6:45",
    "PropertyDefinition -> PropertyDeclaration at 9:3 10:3",
    "RestElement -> Parameter at 3:86",
    "ReturnStatement -> ReturnStatement at 6:3 16:5",
    "Super -> SuperKeyword at 12:5 16:12",
    "TSAbstractMethodDefinition -> MethodDeclaration at 14:3",
    "TSArrayType -> ArrayType at 3:95",
    "TSCallSignatureDeclaration -> CallSignature at 21:3",
    "TSEmptyBodyFunctionExpression -> MethodDeclaration at 14:16",
    "TSEnumBody -> EnumDeclaration at 23:12",
    "TSEnumDeclaration -> EnumDeclaration at 23:1",
    "TSEnumMember -> EnumMember at 23:14 23:19",
    "TSInterfaceBody -> InterfaceDeclaration at 19:30",
    "TSInterfaceDeclaration -> InterfaceDeclaration at 19:1",
    "TSLiteralType -> LiteralType at 20:8 20:14",
    "TSModuleBlock -> ModuleBlock at 24:25",
    "TSModuleDeclaration -> ModuleDeclaration at 24:1",
    "TSNamedTupleMember -> NamedTupleMember at 24:41",
    "TSNonNullExpression -> NonNullExpression at 27:3",
    "TSNullKeyword -> NullKeyword at 10:24",
    "TSNumberKeyword -> NumberKeyword at 2:21 3:95 21:11",
    "TSParameterProperty -> Parameter at 11:15 11:46",
    "TSPropertySignature -> PropertySignature at 20:3",
    "TSStringKeyword -> StringKeyword at 3:51 8:47 11:38 24:48",
    "TSTupleType -> TupleType at 24:40",
    "TSTypeAliasDeclaration -> TypeAliasDeclaration at 24:27",
    "TSTypeOperator -> TypeOperator at 14:29",
    "TSTypeParameter -> TypeParameter at 8:29 14:17",
    "TSTypeParameterInstantiation -> ExpressionWithTypeArguments at 8:46",
    "TSTypePredicate -> TypePredicate at 14:52",
    "TSTypeReference -> TypeReference at 3:36 3:69 8:55 10:16 14:35 14:46 14:67",
    "TSUnionType -> UnionType at 10:16 20:8",
    "TSUnknownKeyword -> UnknownKeyword at 28:17",
    "TSVoidKeyword -> VoidKeyword at 21:20",
    "TemplateElement -> TemplateHead at 27:22",
    "TemplateElement -> TemplateTail at 27:31",
    "TemplateLiteral -> TemplateExpression at 27:22",
    "ThrowStatement -> ThrowStatement at 29:3",
    "TryStatement -> TryStatement at 26:1",
    "UnaryExpression -> PrefixUnaryExpression at 20:14",
    "UnaryExpression -> TypeOfExpression at 6:10",
    "VariableDeclaration -> VariableDeclarationList at 5:8",
    "VariableDeclaration -> VariableStatement at 2:8",
    "VariableDeclarator -> VariableDeclaration at 2:14 2:33 5:14",
  ],
  unlikeTypescriptEslint: [
    "TSClassImplements -> TypeReference at 8:72",
    "TSInterfaceHeritage -> TypeReference at 19:25",
    "TSTypeAnnotation -> CallSignature at 21:18",
    "TSTypeAnnotation -> Identifier at 14:67",
    "TSTypeAnnotation -> MethodDeclaration at 14:50",
    "TSTypeAnnotation -> Parameter at 3:34 3:49 3:67 3:93 11:36 14:44 21:9",
    "TSTypeAnnotation -> PropertyDeclaration at 10:14",
    "TSTypeAnnotation -> PropertySignature at 20:6",
    "TSTypeAnnotation -> VariableDeclaration at 2:19 28:15",
    "TSTypeParameterDeclaration -> ClassDeclaration at 8:28",
    "TSTypeParameterDeclaration -> MethodDeclaration at 14:16",
  ],
};

/** @hime5 oxlint-typed-rules.test.node-pairs.to-estree */
export const TO_ESTREE: NodePairs = {
  asTypescriptEslint: [
    "AbstractKeyword -> nothing at 8:8 14:3",
    "ArrayBindingPattern -> ArrayPattern at 2:48",
    "ArrayType -> TSArrayType at 3:95",
    "AssertsKeyword -> nothing at 14:52",
    "BinaryExpression -> BinaryExpression at 6:10",
    "BindingElement -> AssignmentPattern at 2:49",
    "BindingElement -> Property at 2:35 2:41 3:61",
    "Block -> BlockStatement at 3:105 11:64 15:27 26:5 28:26",
    "CallExpression -> CallExpression at 12:5",
    "CallSignature -> TSCallSignatureDeclaration at 21:3",
    "CatchClause -> CatchClause at 28:3",
    "ClassDeclaration -> ClassDeclaration at 8:1",
    "ColonToken -> nothing at 6:52",
    "ComputedPropertyName -> MemberExpression at 15:7",
    "ConditionalExpression -> ConditionalExpression at 6:10",
    "Constructor -> MethodDefinition at 11:3",
    "DeclareKeyword -> nothing at 24:1",
    "DefaultKeyword -> nothing at 3:8",
    "DotDotDotToken -> nothing at 3:86",
    "ElementAccessExpression -> MemberExpression at 16:12",
    "EnumDeclaration -> TSEnumDeclaration at 23:1",
    "EnumMember -> TSEnumMember at 23:14 23:19",
    "EqualsEqualsEqualsToken -> nothing at 6:22",
    "ExportDeclaration -> ExportNamedDeclaration at 25:1",
    "ExportKeyword -> nothing at 2:1 3:1 8:1",
    "ExportSpecifier -> ExportSpecifier at 25:10",
    "ExpressionStatement -> ExpressionStatement at 4:3 5:28 12:5 27:3",
    "ExpressionWithTypeArguments -> nothing at 8:43",
    "ForOfStatement -> ForOfStatement at 5:3",
    "FunctionDeclaration -> FunctionDeclaration at 3:1",
    "GetAccessor -> MethodDefinition at 15:3",
    "HeritageClause -> nothing at 8:35 8:61 19:17",
    "Identifier -> Identifier at 1:8 1:22 1:32 2:14 2:35 2:41 2:49 2:63 3:25 3:30 3:36 3:44 3:61 3:69 3:79 3:89 4:3 5:14 5:22 5:29 6:17 6:39 6:45 8:23 8:29 8:43 8:55 8:72 9:3 10:10 10:16 11:32 11:53 14:12 14:17 14:35 14:41 14:46 14:60 14:67 15:8 15:15 16:18 16:25 19:11 19:25 20:3 21:4 23:6 23:14 23:19 24:32 24:41 25:10 25:19 27:3 27:9 27:14 27:26 28:10 29:28",
    "Identifier -> JSXIdentifier at 29:10 29:16 29:21 29:43",
    "ImportClause -> ImportDefaultSpecifier at 1:8",
    "ImportDeclaration -> ImportDeclaration at 1:1",
    "ImportSpecifier -> ImportSpecifier at 1:17",
    "InterfaceDeclaration -> TSInterfaceDeclaration at 19:1",
    "JsxAttribute -> JSXAttribute at 29:16 29:21",
    "JsxAttributes -> nothing at 29:16",
    "JsxClosingElement -> JSXClosingElement at 29:41",
    "JsxElement -> JSXElement at 29:9",
    "JsxExpression -> JSXExpressionContainer at 29:26 29:39",
    "JsxOpeningElement -> JSXOpeningElement at 29:9",
    "JsxText -> JSXText at 29:35",
    "LiteralType -> TSLiteralType at 20:8 20:14",
    "LiteralType -> TSNullKeyword at 10:24",
    "MethodDeclaration -> TSAbstractMethodDefinition at 14:3",
    "ModuleBlock -> TSModuleBlock at 24:25",
    "ModuleDeclaration -> TSModuleDeclaration at 24:1",
    "NamedExports -> nothing at 25:8",
    "NamedImports -> nothing at 1:15",
    "NamedTupleMember -> TSNamedTupleMember at 24:41",
    "NonNullExpression -> ChainExpression at 27:3",
    "NullKeyword -> Literal at 6:54 10:31",
    "NumberKeyword -> TSNumberKeyword at 2:21 3:95 21:11",
    "NumericLiteral -> Literal at 2:30 2:56 11:61 20:15",
    "ObjectBindingPattern -> ObjectPattern at 2:33 3:59",
    "ObjectLiteralExpression -> ObjectExpression at 6:37",
    "Parameter -> AssignmentPattern at 3:59",
    "Parameter -> Identifier at 3:30 3:44 14:41 21:4",
    "Parameter -> RestElement at 3:86",
    "Parameter -> TSParameterProperty at 11:15 11:46",
    "ParenthesizedExpression -> Identifier at 5:28 29:27",
    "PrefixUnaryExpression -> UnaryExpression at 20:14",
    "PrivateKeyword -> nothing at 11:15",
    "PropertyAccessExpression -> MemberExpression at 15:8 16:18",
    "PropertyDeclaration -> PropertyDefinition at 9:3 10:3",
    "PropertySignature -> TSPropertySignature at 20:3",
    "PublicKeyword -> nothing at 11:46",
    "QuestionDotToken -> nothing at 27:7",
    "QuestionToken -> nothing at 3:48 6:35 24:45",
    "ReadonlyKeyword -> nothing at 11:23",
    "ReturnStatement -> ReturnStatement at 6:3 16:5",
    "ShorthandPropertyAssignment -> Property at 6:39 6:45",
    "SourceFile -> Program at 1:1",
    "StaticKeyword -> nothing at 10:3",
    "StringKeyword -> TSStringKeyword at 3:51 8:47 11:38 24:48",
    "StringLiteral -> Literal at 1:47 6:26 20:8 23:26",
    "SuperKeyword -> Super at 12:5 16:12",
    "TemplateExpression -> TemplateLiteral at 27:22",
    "TemplateHead -> TemplateElement at 27:22",
    "TemplateSpan -> nothing at 27:26",
    "TemplateTail -> TemplateElement at 27:31",
    "ThrowStatement -> ThrowStatement at 29:3",
    "TryStatement -> TryStatement at 26:1",
    "TupleType -> TSTupleType at 24:40",
    "TypeAliasDeclaration -> TSTypeAliasDeclaration at 24:27",
    "TypeOfExpression -> UnaryExpression at 6:10",
    "TypeOperator -> TSTypeOperator at 14:29",
    "TypeParameter -> TSTypeParameter at 8:29 14:17",
    "TypePredicate -> TSTypePredicate at 14:52",
    "TypeReference -> TSTypeReference at 3:36 3:69 8:55 10:16 14:35 14:46 14:67",
    "UnionType -> TSUnionType at 10:16 20:8",
    "UnknownKeyword -> TSUnknownKeyword at 28:17",
    "VariableDeclaration -> VariableDeclarator at 2:14 2:33 5:14",
    "VariableDeclaration -> nothing at 28:10",
    "VariableDeclarationList -> VariableDeclaration at 5:8",
    "VariableDeclarationList -> nothing at 2:8",
    "VariableStatement -> VariableDeclaration at 2:1",
    "VoidKeyword -> TSVoidKeyword at 21:20",
  ],
  unlikeTypescriptEslint: [
    "CallExpression -> CallExpression at 27:3",
    "EndOfFile -> nothing at 31:1",
    "Identifier -> Identifier at 24:19",
    "NullKeyword -> TSNullKeyword at 10:24",
    "PropertyAccessExpression -> MemberExpression at 27:3",
    "TypeReference -> TSClassImplements at 8:72",
    "TypeReference -> TSInterfaceHeritage at 19:25",
  ],
};

/** @hime5 oxlint-typed-rules.test.node-pairs.members-source */
export const MEMBERS_SOURCE: Readonly<Record<string, string>> = {
  "tsconfig.json": TSCONFIG,
  "src/members.ts": `enum Level {
  Low,
  High = "high",
}
type Pair = "left" | 2;
interface Named {
  readonly name: string;
}
class Box {
  constructor(readonly size: number) {}
}
declare const flag: boolean;
declare const pair: Pair;
declare const anything: any;
declare const unknown: unknown;
declare const unique: unique symbol;
declare const shape: Named;
declare const both: Box & Named;
const yes = true;
const no = false;
const word = "word";
const empty = "";
const count = 1;
const minus = -1;
const big = 12n;
const negative = -3n;
const low = Level.Low;
const high = Level.High;
const nothing = null;
const missing = undefined;
const maybe = flag ? yes : nothing;
const list = [word];
const named = { name: word };
const box = new Box(1);
const makesBoxes = Box;
const found = /a/u;
`,
};

/** @hime5 oxlint-typed-rules.test.node-pairs.type-members */
export const TYPE_MEMBERS: readonly string[] = [
  "anything: intrinsicName=any",
  "big: isLiteral value=false 12",
  "both: isIntersection",
  "box: isClass symbol=Box",
  "count: isLiteral isNumberLiteral value=1",
  "empty: isLiteral isStringLiteral value=",
  "flag: isUnion intrinsicName=boolean",
  "found: symbol=RegExp (built in)",
  "high: isLiteral isStringLiteral value=high symbol=High",
  "list: symbol=Array (built in)",
  "low: isLiteral isNumberLiteral value=0 symbol=Low",
  "makesBoxes: symbol=Box new=Box",
  "maybe: isUnion",
  "minus: isLiteral isNumberLiteral value=-1",
  "missing: intrinsicName=undefined",
  "named: symbol=__object",
  "negative: isLiteral value=true 3",
  "no: intrinsicName=false",
  "nothing: intrinsicName=null",
  "pair: isUnion aliasSymbol=Pair",
  "shape: symbol=Named",
  "unique: symbol=unique",
  "unknown: intrinsicName=unknown",
  "word: isLiteral isStringLiteral value=word",
  "yes: intrinsicName=true",
];
