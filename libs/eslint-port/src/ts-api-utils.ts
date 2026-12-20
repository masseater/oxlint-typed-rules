import { Option } from "effect";

export const unionConstituents = <
  Type extends { readonly isUnion: () => boolean; readonly types: readonly Type[] },
>(
  type: Type,
): readonly Type[] =>
  Option.liftPredicate(type, (candidate) => candidate.isUnion()).pipe(
    Option.match({ onSome: ({ types }) => types, onNone: () => [type] }),
  );
