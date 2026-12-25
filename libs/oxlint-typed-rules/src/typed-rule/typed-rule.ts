import { hasExtension } from "@r_masseater/quinvaro";
import { Function as Fn, Option, Predicate, Record, pipe } from "effect";
import type { Context, CreateRule, RuleMeta, Visitor } from "vite-plus/lint/plugins";

import { parserServicesOf } from "./parser-services.ts";
import type { ParserServices } from "./parser-services.ts";

export type ContextWith<Services> = Omit<Context, "sourceCode"> & {
  readonly sourceCode: Context["sourceCode"] & { readonly parserServices: Services };
};

export interface RuleWith<Services> {
  readonly meta: RuleMeta;
  readonly create: (context: ContextWith<Services>) => Visitor;
}

/** @hime5 oxlint-typed-rules.typed-rule.typed-rule */
export type TypedRule = RuleWith<ParserServices>;

/** @hime5 oxlint-typed-rules.typed-rule.optionally-typed-rule */
export type OptionallyTypedRule = RuleWith<ParserServices | undefined>;

export const isTypedRule = <Rule>(rule: Rule): rule is OptionallyTypedRule & Rule =>
  Predicate.hasProperty(rule, "meta") &&
  Predicate.hasProperty(rule, "create") &&
  Predicate.isFunction(rule.create);

const isContextWith = <Services>(value: unknown): value is ContextWith<Services> =>
  Predicate.hasProperty(value, "report") &&
  Predicate.hasProperty(value, "sourceCode") &&
  Predicate.hasProperty(value.sourceCode, "parserServices");

const isTypeScriptName = hasExtension([
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
]);

const hasTypes = ({ filename }: Pick<Context, "filename">): boolean => isTypeScriptName(filename);

const inheriting = (
  prototype: object,
  name: string,
  descriptor: Readonly<PropertyDescriptor>,
): unknown => Object.create(prototype, { [name]: { ...descriptor, enumerable: true } });

const contextWith = <Services>(
  context: Context,
  servicesOf: (context: Context) => Services,
): ContextWith<Services> => {
  const sourceCode = inheriting(context.sourceCode, "parserServices", {
    get: () => servicesOf(context),
  });
  return Option.liftPredicate(
    inheriting(context, "sourceCode", { value: sourceCode }),
    isContextWith<Services>,
  ).pipe(Option.getOrThrowWith(() => new TypeError("The rule context has no source code.")));
};

const typedContextOf = Fn.memoize((context: Context) => contextWith(context, parserServicesOf));

const untypedContextOf = Fn.memoize((context: Context) => contextWith(context, Fn.constUndefined));

export const withTypeInformation = (rule: TypedRule): CreateRule => ({
  meta: rule.meta,
  create: (context): Visitor => {
    if (!hasTypes(context)) {
      return {};
    }
    return rule.create(typedContextOf(context));
  },
});

export const withOptionalTypeInformation = (rule: OptionallyTypedRule): CreateRule => ({
  meta: rule.meta,
  create: (context): Visitor => {
    if (!hasTypes(context)) {
      return rule.create(untypedContextOf(context));
    }
    return rule.create(typedContextOf(context));
  },
});

export const typedRules = (
  rules: Record.ReadonlyRecord<string, unknown>,
): Record.ReadonlyRecord<string, CreateRule> =>
  pipe(rules, Record.filter(isTypedRule), Record.map(withTypeInformation));

export const optionallyTypedRules = (
  rules: Record.ReadonlyRecord<string, unknown>,
): Record.ReadonlyRecord<string, CreateRule> =>
  pipe(rules, Record.filter(isTypedRule), Record.map(withOptionalTypeInformation));
