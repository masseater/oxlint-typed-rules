import { Array as Arr, Function, Option, Predicate } from "effect";
import { NodeFlags, SyntaxKind } from "tsrs/ast";
import type { Decorator, Modifier, Node, TypeNode, TypeParameterDeclaration } from "tsrs/ast";
import {
  isArrayBindingPattern,
  isArrowFunction,
  isBindingElement,
  isCallExpression,
  isClassDeclaration,
  isClassExpression,
  isComputedPropertyName,
  isEnumDeclaration,
  isEnumMember,
  isExpressionStatement,
  isFunctionDeclaration,
  isFunctionExpression,
  isFunctionTypeNode,
  isIdentifier,
  isImportClause,
  isImportSpecifier,
  isInterfaceDeclaration,
  isIntersectionTypeNode,
  isJsxAttribute,
  isJsxExpression,
  isJsxOpeningElement,
  isJsxSelfClosingElement,
  isMappedTypeNode,
  isMethodDeclaration,
  isMethodSignatureDeclaration,
  isModuleDeclaration,
  isNamespaceExport,
  isNamespaceExportDeclaration,
  isNamespaceImport,
  isObjectBindingPattern,
  isObjectLiteralExpression,
  isParameterDeclaration,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isPropertyDeclaration,
  isPropertySignatureDeclaration,
  isSourceFile,
  isStringLiteral,
  isTypeAliasDeclaration,
  isTypeLiteralNode,
  isTypeParameterDeclaration as isNativeTypeParameterDeclaration,
  isTypeQueryNode,
  isTypeReferenceNode,
  isUnionTypeNode,
  isVariableDeclaration,
  isVariableDeclarationList,
  isVariableStatement,
} from "tsrs/ast/is";
import { IndexKind, JsxEmit, SymbolFlags, TypeFlags } from "tsrs/sync";

/** @hime5 eslint-port.ts-compat.function-like-kinds */
const FUNCTION_LIKE_KINDS: ReadonlySet<SyntaxKind> = new Set([
  SyntaxKind.FunctionDeclaration,
  SyntaxKind.MethodDeclaration,
  SyntaxKind.Constructor,
  SyntaxKind.GetAccessor,
  SyntaxKind.SetAccessor,
  SyntaxKind.FunctionExpression,
  SyntaxKind.ArrowFunction,
  SyntaxKind.MethodSignature,
  SyntaxKind.CallSignature,
  SyntaxKind.JSDocSignature,
  SyntaxKind.ConstructSignature,
  SyntaxKind.IndexSignature,
  SyntaxKind.FunctionType,
  SyntaxKind.ConstructorType,
]);

export const isFunctionLike = (node: Node | null | undefined): boolean =>
  Option.fromNullishOr(node).pipe(Option.exists(({ kind }) => FUNCTION_LIKE_KINDS.has(kind)));

export const forEachChild: {
  <Result>(visit: (child: Node) => Result | undefined): (node: Node) => Result | undefined;
  <Result>(node: Node, visit: (child: Node) => Result | undefined): Result | undefined;
} = Function.dual(
  (args) =>
    Arr.head(Arr.fromIterable(args)).pipe(Option.exists(Predicate.not(Predicate.isFunction))),
  <Result>(node: Node, visit: (child: Node) => Result | undefined): Result | undefined =>
    node.forEachChild(visit),
);

/** @hime5 eslint-port.ts-compat.modified-node */
interface ModifiedNode extends Node {
  readonly modifiers?: Iterable<Decorator | Modifier> | undefined;
}

export const canHaveModifiers = (node: Node): node is ModifiedNode =>
  Predicate.hasProperty(node, "modifiers");

const isModifier = (node: Decorator | Modifier): node is Modifier =>
  node.kind !== SyntaxKind.Decorator;

export const getModifiers = ({ modifiers }: ModifiedNode): readonly Modifier[] | undefined =>
  Option.fromUndefinedOr(modifiers).pipe(Option.map(Arr.filter(isModifier)), Option.getOrUndefined);

/** @hime5 eslint-port.ts-compat.legacy-type-parameter-declaration */
interface LegacyTypeParameterDeclaration extends TypeParameterDeclaration {
  readonly default?: TypeNode | undefined;
}

export const isTypeParameterDeclaration = (node: Node): node is LegacyTypeParameterDeclaration => {
  if (!isNativeTypeParameterDeclaration(node)) {
    return false;
  }
  Object.defineProperty(node, "default", { configurable: true, value: node.defaultType });
  return true;
};

/** @hime5 eslint-port.ts-compat.ts-namespace */
export const ts = {
  canHaveModifiers,
  forEachChild,
  getModifiers,
  isArrayBindingPattern,
  isArrowFunction,
  isBindingElement,
  isCallExpression,
  isClassDeclaration,
  isClassExpression,
  isComputedPropertyName,
  isEnumDeclaration,
  isEnumMember,
  isExpressionStatement,
  isFunctionDeclaration,
  isFunctionExpression,
  isFunctionLike,
  isFunctionTypeNode,
  isIdentifier,
  isImportClause,
  isImportSpecifier,
  isInterfaceDeclaration,
  isIntersectionTypeNode,
  isJsxAttribute,
  isJsxExpression,
  isJsxOpeningElement,
  isJsxSelfClosingElement,
  isMappedTypeNode,
  isMethodDeclaration,
  isMethodSignature: isMethodSignatureDeclaration,
  isModuleDeclaration,
  isNamespaceExport,
  isNamespaceExportDeclaration,
  isNamespaceImport,
  isObjectBindingPattern,
  isObjectLiteralExpression,
  isParameter: isParameterDeclaration,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isPropertyDeclaration,
  isPropertySignature: isPropertySignatureDeclaration,
  isSourceFile,
  isStringLiteral,
  isTypeAliasDeclaration,
  isTypeLiteralNode,
  isTypeParameterDeclaration,
  isTypeQueryNode,
  isTypeReferenceNode,
  isUnionTypeNode,
  isVariableDeclaration,
  isVariableDeclarationList,
  isVariableStatement,
  IndexKind,
  JsxEmit,
  NodeFlags,
  SymbolFlags,
  SyntaxKind,
  TypeFlags,
} as const;

export {
  isArrayBindingPattern,
  isArrowFunction,
  isBindingElement,
  isCallExpression,
  isClassDeclaration,
  isClassExpression,
  isComputedPropertyName,
  isEnumDeclaration,
  isEnumMember,
  isExpressionStatement,
  isFunctionDeclaration,
  isFunctionExpression,
  isFunctionTypeNode,
  isIdentifier,
  isImportClause,
  isImportSpecifier,
  isInterfaceDeclaration,
  isIntersectionTypeNode,
  isJsxAttribute,
  isJsxExpression,
  isJsxOpeningElement,
  isJsxSelfClosingElement,
  isMappedTypeNode,
  isMethodDeclaration,
  isMethodSignatureDeclaration as isMethodSignature,
  isModuleDeclaration,
  isNamespaceExport,
  isNamespaceExportDeclaration,
  isNamespaceImport,
  isObjectBindingPattern,
  isObjectLiteralExpression,
  isParameterDeclaration as isParameter,
  isParenthesizedExpression,
  isPropertyAccessExpression,
  isPropertyAssignment,
  isPropertyDeclaration,
  isPropertySignatureDeclaration as isPropertySignature,
  isSourceFile,
  isStringLiteral,
  isTypeAliasDeclaration,
  isTypeLiteralNode,
  isTypeQueryNode,
  isTypeReferenceNode,
  isUnionTypeNode,
  isVariableDeclaration,
  isVariableDeclarationList,
  isVariableStatement,
} from "tsrs/ast/is";
export { NodeFlags, SyntaxKind } from "tsrs/ast";
export { IndexKind, JsxEmit, SymbolFlags, TypeFlags } from "tsrs/sync";
