import { Option } from "effect";
import type { Node } from "tsrs/ast";
import type { Context } from "vite-plus/lint/plugins";

import type { CompatSymbol } from "#/compat-symbol.ts";
import type { CompatType } from "#/compat-type.ts";
import type { CompatProgram } from "#/compat.ts";
import { programOf } from "#/program.ts";

import { nodeMaps } from "./node-maps.ts";
import type { MappedNode, RangedNode } from "./node-maps.ts";

/** @hime5 oxlint-typed-rules.parser-services.parser-services */
export interface ParserServices {
  readonly program: CompatProgram;
  readonly esTreeNodeToTSNodeMap: { readonly get: (node: RangedNode) => Node };
  readonly tsNodeToESTreeNodeMap: {
    readonly get: (node: Node) => MappedNode | undefined;
  };
  readonly getTypeAtLocation: (node: RangedNode) => CompatType;
  readonly getSymbolAtLocation: (node: RangedNode) => CompatSymbol | undefined;
}

const createParserServices = ({
  filename,
  sourceCode,
}: Pick<Context, "filename" | "sourceCode">): ParserServices => {
  const { program, sourceFile } = programOf({ fileName: filename, text: sourceCode.text });
  const checker = program.getTypeChecker();
  const { toEsTree, toTypeScript } = nodeMaps(sourceCode, sourceFile);
  const isLinted = (node: Node): boolean => node.getSourceFile() === sourceFile;
  return {
    program,
    esTreeNodeToTSNodeMap: { get: toTypeScript },
    getTypeAtLocation: (node) => checker.getTypeAtLocation(toTypeScript(node)),
    getSymbolAtLocation: (node) => checker.getSymbolAtLocation(toTypeScript(node)),
    tsNodeToESTreeNodeMap: {
      get: (node) =>
        Option.liftPredicate(node, isLinted).pipe(Option.flatMap(toEsTree), Option.getOrUndefined),
    },
  };
};

/** @hime5 oxlint-typed-rules.parser-services.services-of-files */
const servicesOfFiles = new WeakMap<Context["sourceCode"]["ast"], ParserServices>();

export const parserServicesOf = (file: Pick<Context, "filename" | "sourceCode">): ParserServices =>
  servicesOfFiles.getOrInsertComputed(file.sourceCode.ast, () => createParserServices(file));
