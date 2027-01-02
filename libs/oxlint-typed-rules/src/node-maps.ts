import { Array as Arr, Function as Fn, Option, Predicate, pipe } from "effect";
import { SyntaxKind } from "tsrs/ast";
import type { Node, SourceFile } from "tsrs/ast";
import {
  isBindingElement,
  isComputedPropertyName,
  isLiteralTypeNode,
  isParameterDeclaration,
  isParenthesizedExpression,
  isParenthesizedTypeNode,
  isSourceFile,
  isVariableDeclaration,
} from "tsrs/ast/is";
import type { Context, Location, Range } from "vite-plus/lint/plugins";

/** @hime5 oxlint-typed-rules.node-maps.ranged-node */
export interface RangedNode {
  readonly range: Readonly<Range>;
}

/** @hime5 oxlint-typed-rules.node-maps.mapped-node */
export interface MappedNode {
  readonly type: string;
  readonly range: Readonly<Range>;
  readonly loc: Location;
}

export type LintedTree = Readonly<Pick<Context["sourceCode"], "ast" | "visitorKeys">>;

/** @hime5 oxlint-typed-rules.node-maps.node-maps */
export interface NodeMaps {
  readonly toTypeScript: (node: RangedNode) => Node;
  readonly toEsTree: (node: Node) => Option.Option<MappedNode>;
}

/** @hime5 oxlint-typed-rules.node-maps.outer-kinds */
const OUTER_KINDS: Readonly<Partial<Record<string, readonly SyntaxKind[]>>> = {
  AccessorProperty: [SyntaxKind.PropertyDeclaration],
  ExportSpecifier: [SyntaxKind.ExportSpecifier],
  ExpressionStatement: [SyntaxKind.ExpressionStatement],
  ImportDefaultSpecifier: [SyntaxKind.ImportClause],
  ImportSpecifier: [SyntaxKind.ImportSpecifier],
  JSXAttribute: [SyntaxKind.JsxAttribute],
  Property: [SyntaxKind.BindingElement, SyntaxKind.ShorthandPropertyAssignment],
  PropertyDefinition: [SyntaxKind.PropertyDeclaration],
  TSAbstractAccessorProperty: [SyntaxKind.PropertyDeclaration],
  TSAbstractPropertyDefinition: [SyntaxKind.PropertyDeclaration],
  TSClassImplements: [SyntaxKind.TypeReference],
  TSEnumMember: [SyntaxKind.EnumMember],
  TSInterfaceHeritage: [SyntaxKind.TypeReference],
  TSLiteralType: [SyntaxKind.LiteralType],
  TSPropertySignature: [SyntaxKind.PropertySignature],
  TSTypeParameter: [SyntaxKind.TypeParameter],
  TSTypeReference: [SyntaxKind.TypeReference],
  VariableDeclaration: [SyntaxKind.VariableStatement],
  VariableDeclarator: [SyntaxKind.VariableDeclaration],
};

/** @hime5 oxlint-typed-rules.node-maps.binding-types */
const BINDING_TYPES: ReadonlySet<string> = new Set(["ArrayPattern", "Identifier", "ObjectPattern"]);

/** @hime5 oxlint-typed-rules.node-maps.part-types */
const PART_TYPES: ReadonlySet<string> = new Set([
  "TSTypeAnnotation",
  "TSTypeParameterDeclaration",
  "TSTypeParameterInstantiation",
]);

const nodesAt = (node: RangedNode, key: string): readonly MappedNode[] =>
  Option.liftPredicate(node, Predicate.hasProperty(key)).pipe(
    Option.map((owner) => owner[key]),
    Option.toArray,
    Arr.flatMap((value) => Arr.ensure(value)),
    Arr.filter(
      (value): value is MappedNode =>
        Predicate.hasProperty(value, "type") &&
        Predicate.isString(value.type) &&
        Predicate.hasProperty(value, "range") &&
        Arr.isArray(value.range),
    ),
  );

const covers = (node: Node, [start, end]: Readonly<Range>): boolean =>
  node.pos <= start && node.end >= end;

const isWithin = (node: Node, [start, end]: Readonly<Range>): boolean =>
  start <= node.getStart() && end >= node.end;

const overlaps = (node: Node, [start, end]: Readonly<Range>): boolean =>
  start < node.end && end > node.pos;

const parentOf = (node: RangedNode): Option.Option<MappedNode> => Arr.head(nodesAt(node, "parent"));

const climb = (node: Node, range: Readonly<Range>): Node => {
  if (covers(node, range) || isSourceFile(node)) {
    return node;
  }
  return climb(node.parent, range);
};

const descend = (node: Node, range: Readonly<Range>): Node => {
  const isAround = Option.liftPredicate((child: Node) => covers(child, range));
  const child = node.forEachChild((candidate) => Option.getOrUndefined(isAround(candidate)));
  return Option.fromNullishOr(child).pipe(
    Option.map((inner) => descend(inner, range)),
    Option.getOrElse(() => node),
  );
};

const outerNode = (type: string, innermost: Node): Option.Option<Node> => {
  const outerKinds = OUTER_KINDS[type] ?? [];
  return Option.liftPredicate(
    innermost,
    (node) => !isSourceFile(node) && !outerKinds.includes(node.kind),
  ).pipe(
    Option.map(({ parent }) => parent),
    Option.filter(({ kind }) => outerKinds.includes(kind)),
  );
};

const bindingName = (type: string, innermost: Node): Option.Option<Node> =>
  Option.liftPredicate(innermost, Predicate.or(isParameterDeclaration, isVariableDeclaration)).pipe(
    Option.filter(() => BINDING_TYPES.has(type)),
    Option.map(({ name }) => name),
  );

const namedBy = (type: string, innermost: Node): Node =>
  outerNode(type, innermost).pipe(
    Option.orElse(() => bindingName(type, innermost)),
    Option.getOrElse(() => innermost),
  );

const wrappedExpression = (node: Node): Option.Option<Node> =>
  Option.liftPredicate(node, Predicate.or(isParenthesizedExpression, isComputedPropertyName)).pipe(
    Option.map(({ expression }) => expression),
  );

const wrappedType = (node: Node): Option.Option<Node> =>
  Option.liftPredicate(node, isParenthesizedTypeNode).pipe(
    Option.map(({ type }): Node => type),
    Option.orElse(() =>
      Option.liftPredicate(node, isLiteralTypeNode).pipe(Option.map(({ literal }) => literal)),
    ),
  );

const declaredName = (node: Node): Option.Option<Node> =>
  Option.liftPredicate(node, Predicate.or(isParameterDeclaration, isBindingElement)).pipe(
    Option.flatMapNullishOr(({ name }) => name),
  );

const convertedAs = (node: Node): Option.Option<Node> =>
  wrappedExpression(node).pipe(
    Option.orElse(() => wrappedType(node)),
    Option.orElse(() => declaredName(node)),
  );

const typeScriptNodes = (sourceFile: SourceFile): NodeMaps["toTypeScript"] => {
  const innermost: (node: RangedNode) => Node = Fn.memoize((node) => {
    const around = parentOf(node).pipe(
      Option.map(innermost),
      Option.getOrElse(() => sourceFile),
    );
    return descend(climb(around, node.range), node.range);
  });

  return Fn.memoize((node) => {
    if (!Predicate.hasProperty(node, "type") || !Predicate.isString(node.type)) {
      return innermost(node);
    }
    if (node.type === "Program") {
      return sourceFile;
    }
    return namedBy(node.type, innermost(node));
  });
};

const esTreeNodes = (
  { ast, visitorKeys }: LintedTree,
  toTypeScript: NodeMaps["toTypeScript"],
): NodeMaps["toEsTree"] => {
  const isPair = (candidate: MappedNode, node: Node): boolean =>
    !PART_TYPES.has(candidate.type) && toTypeScript(candidate) === node;

  const search = (tree: MappedNode, node: Node): Option.Option<MappedNode> => {
    if (isPair(tree, node)) {
      const declaration = pipe(
        nodesAt(tree, "declaration"),
        Arr.findFirst((declared) => isPair(declared, node)),
      );
      return Option.orElseSome(declaration, () => tree);
    }
    return pipe(
      visitorKeys[tree.type] ?? [],
      Arr.flatMap((key) => nodesAt(tree, key)),
      Arr.filter(({ range }) => overlaps(node, range)),
      Arr.findFirst((child) => search(child, node)),
    );
  };

  const searchAround = (tree: MappedNode, node: Node): Option.Option<MappedNode> =>
    search(tree, node).pipe(
      Option.orElse(() =>
        parentOf(tree).pipe(
          Option.filter(() => !isWithin(node, tree.range)),
          Option.flatMap((parent) => searchAround(parent, node)),
        ),
      ),
    );

  const nearest: (node: Node) => MappedNode = Fn.memoize((node) => {
    if (isSourceFile(node)) {
      return ast;
    }
    const around = nearest(node.parent);
    return Option.getOrElse(searchAround(around, node), () => around);
  });

  const toEsTree = (node: Node): Option.Option<MappedNode> =>
    Option.liftPredicate(nearest(node), (candidate) => isPair(candidate, node)).pipe(
      Option.orElse(() => Option.flatMap(convertedAs(node), toEsTree)),
    );

  return toEsTree;
};

export const nodeMaps = (tree: LintedTree, sourceFile: SourceFile): NodeMaps => {
  const toTypeScript = typeScriptNodes(sourceFile);
  return { toEsTree: esTreeNodes(tree, toTypeScript), toTypeScript };
};
