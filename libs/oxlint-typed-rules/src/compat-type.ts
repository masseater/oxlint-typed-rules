import { Array as Arr, BigInt as BigInt_, Option, pipe } from "effect";
import { SyntaxKind } from "tsrs/ast";
import type { Declaration } from "tsrs/ast";
import { TypeFlags } from "tsrs/sync";
import type {
  Project,
  Signature as NativeSignature,
  Type as NativeType,
  UnionOrIntersectionType,
} from "tsrs/sync";

import { CompatSymbol } from "./compat-symbol.ts";

/** @hime5 oxlint-typed-rules.compat-type.pseudo-big-int */
export interface PseudoBigInt {
  readonly negative: boolean;
  readonly base10Value: string;
}

/** @hime5 oxlint-typed-rules.compat-type.literal-value */
export type LiteralValue = string | number | PseudoBigInt;

/** @hime5 oxlint-typed-rules.compat-type.zero */
const ZERO = 0n;

const pseudoBigInt = (value: bigint): PseudoBigInt => ({
  negative: value < ZERO,
  base10Value: BigInt_.abs(value).toString(),
});

const literalValueOf = (native: NativeType): Option.Option<LiteralValue> => {
  if (native.isBigIntLiteralType()) {
    return Option.some(pseudoBigInt(native.value));
  }
  return Option.liftPredicate(
    native,
    (type) => type.isStringLiteralType() || type.isNumberLiteralType(),
  ).pipe(Option.map(({ value }) => value));
};

/** @hime5 oxlint-typed-rules.compat-type.names-of-flags */
const NAMES_OF_FLAGS: ReadonlyMap<number, string> = new Map([
  [TypeFlags.Union + TypeFlags.Boolean, "boolean"],
]);

const intrinsicNameOf = (native: NativeType): Option.Option<string> => {
  if (native.isIntrinsicType()) {
    return Option.some(native.intrinsicName);
  }
  if (native.isBooleanLiteralType()) {
    return Option.some(String(native.value));
  }
  return Option.fromNullishOr(NAMES_OF_FLAGS.get(native.flags));
};

const isUnionOrIntersection = (type: NativeType): type is UnionOrIntersectionType =>
  type.isUnionType() || type.isIntersectionType();

const constituentsOf = (native: NativeType): readonly NativeType[] =>
  Option.liftPredicate(native, isUnionOrIntersection).pipe(
    Option.map((type) => type.getTypes()),
    Option.getOrElse((): readonly NativeType[] => []),
  );

/** @hime5 oxlint-typed-rules.compat-type.class-kinds */
const CLASS_KINDS: ReadonlySet<SyntaxKind> = new Set([
  SyntaxKind.ClassDeclaration,
  SyntaxKind.ClassExpression,
]);

const isClassType = (native: NativeType): boolean =>
  native.isClassOrInterface() &&
  Option.fromNullishOr(native.getSymbol()).pipe(
    Option.map(({ declarations }) => declarations),
    Option.exists(Arr.some(({ kind }) => CLASS_KINDS.has(kind))),
  );

/** @hime5 oxlint-typed-rules.compat-type.compat-signature */
export interface CompatSignature {
  readonly native: NativeSignature;
  readonly declaration: Declaration | undefined;
  readonly parameters: readonly CompatSymbol[];
  readonly getReturnType: () => CompatType;
}

/** @hime5 oxlint-typed-rules.compat-type.legacy-type */
export interface LegacyType {
  readonly symbol: CompatSymbol | undefined;
  readonly aliasSymbol: CompatSymbol | undefined;
  readonly types: readonly CompatType[];
  readonly getSymbol: () => CompatSymbol | undefined;
  readonly getProperty: (name: string) => CompatSymbol | undefined;
  readonly getProperties: () => readonly CompatSymbol[];
  readonly getCallSignatures: () => readonly CompatSignature[];
  readonly getConstructSignatures: () => readonly CompatSignature[];
}

export class CompatType implements LegacyType {
  static readonly #interned = new WeakMap<NativeType, CompatType>();

  public readonly native: NativeType;

  public readonly flags: TypeFlags;

  public readonly intrinsicName: string | undefined;

  public readonly value: LiteralValue | undefined;

  public readonly isUnion: () => boolean;

  public readonly isLiteral: () => boolean;

  public readonly isStringLiteral: () => boolean;

  public readonly isNumberLiteral: () => boolean;

  readonly #project: Project;

  #symbol: Option.Option<CompatSymbol | undefined> = Option.none();

  #aliasSymbol: Option.Option<CompatSymbol | undefined> = Option.none();

  #types: readonly CompatType[] | undefined;

  private constructor(project: Project, native: NativeType) {
    this.#project = project;
    this.native = native;
    this.flags = native.flags;
    this.intrinsicName = Option.getOrUndefined(intrinsicNameOf(native));
    this.value = Option.getOrUndefined(literalValueOf(native));
    this.isUnion = native.isUnionType.bind(native);
    this.isLiteral = (): boolean => native.isLiteralType() && !native.isBooleanLiteralType();
    this.isStringLiteral = native.isStringLiteralType.bind(native);
    this.isNumberLiteral = native.isNumberLiteralType.bind(native);
  }

  public static intern(project: Project, native: NativeType): CompatType {
    return CompatType.#interned.getOrInsertComputed(native, () => new CompatType(project, native));
  }

  public static optional(project: Project, native: NativeType | undefined): CompatType | undefined {
    return Option.fromNullishOr(native).pipe(
      Option.map((type) => CompatType.intern(project, type)),
      Option.getOrUndefined,
    );
  }

  public static signature(project: Project, native: NativeSignature): CompatSignature {
    return {
      native,
      get declaration(): Declaration | undefined {
        return Option.fromNullishOr(native.declaration).pipe(
          Option.flatMapNullishOr((handle) => handle.resolve(project)),
          Option.getOrUndefined,
        );
      },
      get parameters(): readonly CompatSymbol[] {
        return pipe(
          native.getParameters(),
          Arr.map((parameter) => CompatSymbol.intern(project, parameter)),
        );
      },
      getReturnType: () => CompatType.intern(project, native.getReturnType()),
    };
  }

  static #signatures(
    project: Project,
    natives: readonly NativeSignature[],
  ): readonly CompatSignature[] {
    return pipe(
      natives,
      Arr.map((native) => CompatType.signature(project, native)),
    );
  }

  public get symbol(): CompatSymbol | undefined {
    const { native } = this;
    const project = this.#project;
    this.#symbol = Option.orElse(this.#symbol, () =>
      Option.some(CompatSymbol.optional(project, native.getSymbol())),
    );
    return Option.getOrUndefined(this.#symbol);
  }

  public get aliasSymbol(): CompatSymbol | undefined {
    const { native } = this;
    const project = this.#project;
    this.#aliasSymbol = Option.orElse(this.#aliasSymbol, () =>
      Option.some(CompatSymbol.optional(project, native.getAliasSymbol())),
    );
    return Option.getOrUndefined(this.#aliasSymbol);
  }

  public get types(): readonly CompatType[] {
    const project = this.#project;
    this.#types ??= pipe(
      constituentsOf(this.native),
      Arr.map((member) => CompatType.intern(project, member)),
    );
    return this.#types;
  }

  public readonly isIntersection = (): boolean => this.native.isIntersectionType();

  public readonly isClass = (): boolean => isClassType(this.native);

  public readonly getSymbol = (): CompatSymbol | undefined => this.symbol;

  public readonly getProperty = (name: string): CompatSymbol | undefined =>
    CompatSymbol.optional(this.#project, this.native.getProperty(name));

  public readonly getProperties = (): readonly CompatSymbol[] => {
    const project = this.#project;
    return pipe(
      this.native.getProperties(),
      Arr.map((property) => CompatSymbol.intern(project, property)),
    );
  };

  public readonly getCallSignatures = (): readonly CompatSignature[] =>
    CompatType.#signatures(this.#project, this.native.getCallSignatures());

  public readonly getConstructSignatures = (): readonly CompatSignature[] =>
    CompatType.#signatures(this.#project, this.native.getConstructSignatures());
}
