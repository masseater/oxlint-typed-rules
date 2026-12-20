import { Option } from "effect";

/** @hime5 eslint-port.ts-api-utils.union-like */
export interface UnionLike<Member> {
  readonly isUnion: () => boolean;
  readonly types: readonly Member[];
}

export const unionConstituents = <Type extends UnionLike<Type>>(type: Type): readonly Type[] =>
  Option.liftPredicate(type, (candidate) => candidate.isUnion()).pipe(
    Option.match({ onSome: ({ types }) => types, onNone: () => [type] }),
  );
