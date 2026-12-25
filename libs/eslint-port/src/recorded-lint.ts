import { Array as Arr, Match, Number as Num, Option, Predicate, String as Str, pipe } from "effect";
import type {
  Context,
  CreateRule,
  Diagnostic,
  Fix,
  FixFn,
  Fixer,
  SourceCode,
} from "vite-plus/lint/plugins";
import type { RuleTester } from "vite-plus/lint/plugins-dev";

import { testImmediately } from "./immediate-rule-tester.ts";

/** @hime5 eslint-port.recorded-lint.fixer */
const FIXER: Fixer = {
  insertTextAfter: ({ range }, text) => FIXER.insertTextAfterRange(range, text),
  insertTextAfterRange: ([, end], text) => ({ range: [end, end], text }),
  insertTextBefore: ({ range }, text) => FIXER.insertTextBeforeRange(range, text),
  insertTextBeforeRange: ([start], text) => ({ range: [start, start], text }),
  remove: ({ range }) => FIXER.removeRange(range),
  removeRange: (range) => ({ range, text: "" }),
  replaceText: ({ range }, text) => FIXER.replaceTextRange(range, text),
  replaceTextRange: (range, text) => ({ range, text }),
};

/** @hime5 eslint-port.recorded-lint.linted-code */
interface LintedCode {
  readonly config?: RuleTester.Config | undefined;
  readonly rule: CreateRule;
  readonly testCase: RuleTester.ValidTestCase;
}

/** @hime5 eslint-port.recorded-lint.suggested-fix */
interface SuggestedFix {
  readonly messageId: string | undefined;
  readonly fix: Fix | undefined;
}

/** @hime5 eslint-port.recorded-lint.lint-message */
interface LintMessage extends SuggestedFix {
  readonly line: number | undefined;
  readonly suggestions: readonly SuggestedFix[];
}

const isFix = (value: object): value is Fix => Predicate.hasProperty(value, "range");

const fixOf = (makeFix: FixFn | undefined): Fix | undefined =>
  Option.fromUndefinedOr(makeFix).pipe(
    Option.flatMapNullishOr((make) => make(FIXER)),
    Option.flatMapNullishOr((made) =>
      Match.value(made).pipe(
        Match.when(isFix, (fix) => fix),
        Match.orElse((fixes) => Option.getOrUndefined(Arr.head(Arr.fromIterable(fixes)))),
      ),
    ),
    Option.getOrUndefined,
  );

const lineOf = (sourceCode: SourceCode, { node }: Diagnostic): number | undefined =>
  Option.fromUndefinedOr(node).pipe(
    Option.map(({ range: [start] }) => sourceCode.getLocFromIndex(start).line),
    Option.getOrUndefined,
  );

const messageOf = (sourceCode: SourceCode, diagnostic: Diagnostic): LintMessage => ({
  line: lineOf(sourceCode, diagnostic),
  messageId: Option.getOrUndefined(Option.fromNullishOr(diagnostic.messageId)),
  fix: fixOf(diagnostic.fix),
  suggestions: pipe(
    diagnostic.suggest ?? [],
    Arr.map(({ messageId, fix }) => ({ messageId, fix: fixOf(fix) })),
  ),
});

const isContext = (value: unknown): value is Context =>
  Predicate.hasProperty(value, "report") && Predicate.hasProperty(value, "sourceCode");

const reportingTo = (context: Context, report: Context["report"]): Context => {
  const derived: unknown = Object.create(context, { report: { value: report } });
  return Option.getOrThrow(Option.liftPredicate(derived, isContext));
};

/** @internal */
export const recordedLint = ({ config, rule, testCase }: LintedCode): readonly LintMessage[] => {
  const messages: LintMessage[] = [];
  const recording: CreateRule = {
    ...rule,
    create: (context) =>
      rule.create(
        reportingTo(context, (diagnostic) => {
          messages.push(messageOf(context.sourceCode, diagnostic));
        }),
      ),
  };
  testImmediately({ config, rule: recording, tests: { valid: [testCase], invalid: [] } });
  return messages;
};

/** @hime5 eslint-port.recorded-lint.fix-report */
interface FixReport {
  readonly fixed: boolean;
  readonly messages: readonly LintMessage[];
  readonly output: string;
}

/** @hime5 eslint-port.recorded-lint.first-pass */
const FIRST_PASS = 1;

/** @hime5 eslint-port.recorded-lint.last-pass */
const LAST_PASS = 10;

const fixedCode = (code: string, { range: [start, end], text }: Fix): string =>
  `${Str.takeLeft(start)(code)}${text}${Str.slice(end)(code)}`;

/** @internal */
export const recordedFix = (linted: LintedCode, pass: number = FIRST_PASS): FixReport => {
  const { testCase } = linted;
  const { code } = testCase;
  const messages = recordedLint(linted);
  return pipe(
    messages,
    Arr.flatMap(({ fix }) => Option.toArray(Option.fromUndefinedOr(fix))),
    Arr.head,
    Option.filter(() => pass <= LAST_PASS),
    Option.match({
      onNone: () => ({ fixed: false, messages, output: code }),
      onSome: (fix) => {
        const next = { ...linted, testCase: { ...testCase, code: fixedCode(code, fix) } };
        return { ...recordedFix(next, Num.increment(pass)), fixed: true };
      },
    }),
  );
};
