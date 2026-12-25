import plugin from "@r_masseater/oxlint-typed-rules-tanstack/query";
import { Option, Record } from "effect";

/** @hime5 oxlint-typed-rules-tanstack.upstream-rules.mutation-property-order.name */
export const name = "mutation-property-order";

/** @hime5 oxlint-typed-rules-tanstack.upstream-rules.mutation-property-order.rule */
export const rule = Record.get(plugin.rules, name).pipe(
  Option.getOrThrowWith(() => new Error(`rule ${name} is missing`)),
);
