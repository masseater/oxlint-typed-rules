import { DECLARATION_EXTENSIONS } from "@r_masseater/glossary";
import { endsWithAny } from "@r_masseater/quinvaro";
import { Array as Arr, Function as Fn, Option, pipe, String as Str } from "effect";
import type { CallExpression, Node, SourceFile, TypeNode } from "tsrs/ast";
import type {
  Checker,
  CompilerOptions,
  IndexKind,
  Program as NativeProgram,
  Project,
  Type as NativeType,
} from "tsrs/sync";

import { CompatSymbol } from "./compat-symbol.ts";
import { CompatType } from "./compat-type.ts";
import type { CompatSignature } from "./compat-type.ts";

/** @hime5 oxlint-typed-rules.compat.compat-checker */
export interface CompatChecker {
  readonly getSymbolAtLocation: (node: Node) => CompatSymbol | undefined;
  readonly getAliasedSymbol: (symbol: CompatSymbol) => CompatSymbol;
  readonly getTypeAtLocation: (node: Node) => CompatType;
  readonly getTypeOfSymbol: (symbol: CompatSymbol) => CompatType;
  readonly getTypeOfSymbolAtLocation: (symbol: CompatSymbol, location: Node) => CompatType;
  readonly getTypeFromTypeNode: (node: TypeNode) => CompatType;
  readonly getResolvedSignature: (call: CallExpression) => CompatSignature;
  readonly getStringType: () => CompatType;
  readonly getNonNullableType: (type: CompatType) => CompatType;
  readonly getBaseConstraintOfType: (type: CompatType) => CompatType | undefined;
  readonly getAwaitedType: (type: CompatType) => CompatType | undefined;
  readonly getPropertyOfType: (type: CompatType, name: string) => CompatSymbol | undefined;
  readonly getPropertiesOfType: (type: CompatType) => readonly CompatSymbol[];
  readonly getIndexTypeOfType: (type: CompatType, kind: IndexKind) => CompatType | undefined;
  readonly getTypeArguments: (type: CompatType) => readonly CompatType[];
  readonly isArrayType: (type: CompatType) => boolean;
  readonly isTupleType: (type: CompatType) => boolean;
  readonly getFullyQualifiedName: (symbol: CompatSymbol) => string;
  readonly typeToString: (type: CompatType) => string;
}

/** @hime5 oxlint-typed-rules.compat.compat-program */
export interface CompatProgram {
  readonly native: Project;
  readonly getSourceFile: (fileName: string) => SourceFile | undefined;
  readonly getSourceFiles: () => readonly SourceFile[];
  readonly getTypeChecker: () => CompatChecker;
  readonly getCompilerOptions: () => CompilerOptions;
  readonly getCurrentDirectory: () => string;
  readonly isSourceFileDefaultLibrary: (sourceFile: SourceFile) => boolean;
}

const typeArgumentsOf = (checker: Checker, native: NativeType): readonly NativeType[] =>
  Option.liftPredicate(native, (type) => type.isTypeReference()).pipe(
    Option.map((reference) => checker.getTypeArguments(reference)),
    Option.getOrElse((): readonly NativeType[] => []),
  );

const compatChecker = (project: Project, checker: Checker): CompatChecker => ({
  getSymbolAtLocation: (node) => CompatSymbol.optional(project, checker.getSymbolAtLocation(node)),
  getAliasedSymbol: (symbol) =>
    CompatSymbol.intern(project, checker.getAliasedSymbol(symbol.native)),
  getTypeAtLocation: (node) => CompatType.intern(project, checker.getTypeAtLocation(node)),
  getTypeOfSymbol: (symbol) => CompatType.intern(project, checker.getTypeOfSymbol(symbol.native)),
  getTypeOfSymbolAtLocation: (symbol, location) =>
    CompatType.intern(project, checker.getTypeOfSymbolAtLocation(symbol.native, location)),
  getTypeFromTypeNode: (node) => CompatType.intern(project, checker.getTypeFromTypeNode(node)),
  getResolvedSignature: (call) => CompatType.signature(project, checker.getResolvedSignature(call)),
  getStringType: () => CompatType.intern(project, checker.getStringType()),
  getNonNullableType: (type) => CompatType.intern(project, checker.getNonNullableType(type.native)),
  getBaseConstraintOfType: (type) =>
    CompatType.optional(project, checker.getBaseConstraintOfType(type.native)),
  getAwaitedType: (type) => CompatType.optional(project, checker.getAwaitedType(type.native)),
  getPropertyOfType: (type, name) => type.getProperty(name),
  getPropertiesOfType: (type) => type.getProperties(),
  getIndexTypeOfType: (type, kind) =>
    CompatType.optional(project, checker.getIndexTypeOfType(type.native, kind)),
  getTypeArguments: (type) =>
    pipe(
      typeArgumentsOf(checker, type.native),
      Arr.map((argument) => CompatType.intern(project, argument)),
    ),
  isArrayType: (type) => checker.isArrayType(type.native),
  isTupleType: (type) => checker.isTupleType(type.native),
  getFullyQualifiedName: (symbol) => checker.getFullyQualifiedName(symbol.native),
  typeToString: (type) => checker.typeToString(type.native),
});

const isDeclarationFile = endsWithAny(DECLARATION_EXTENSIONS);

const isOwnSourceFile = (fileName: string): boolean =>
  !Str.includes("/node_modules/")(fileName) && !isDeclarationFile(fileName);

const ownSourceFiles = Fn.memoize((program: NativeProgram): readonly SourceFile[] =>
  pipe(
    program.getSourceFileNames(),
    Arr.filter(isOwnSourceFile),
    Arr.flatMap((fileName) =>
      Option.fromNullishOr(program.getSourceFile(fileName)).pipe(Option.toArray),
    ),
  ),
);

/** @hime5 oxlint-typed-rules.compat.compat-programs */
const compatPrograms = new WeakMap<NativeProgram, CompatProgram>();

export const internProgram = (project: Project): CompatProgram =>
  Option.fromNullishOr(compatPrograms.get(project.program)).pipe(
    Option.getOrElse(() => {
      const { program } = project;
      const checker = compatChecker(project, project.checker);
      const created: CompatProgram = {
        native: project,
        getSourceFile: program.getSourceFile.bind(program),
        getSourceFiles: () => ownSourceFiles(program),
        getTypeChecker: () => checker,
        getCompilerOptions: program.getCompilerOptions.bind(program),
        getCurrentDirectory: program.getCurrentDirectory.bind(program),
        isSourceFileDefaultLibrary: (sourceFile) => program.isSourceFileDefaultLibrary(sourceFile),
      };
      compatPrograms.set(program, created);
      return created;
    }),
  );
