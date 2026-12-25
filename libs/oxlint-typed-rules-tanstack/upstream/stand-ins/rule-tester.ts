import { isTypedRule, withOptionalTypeInformation } from "@r_masseater/oxlint-typed-rules";
import { RuleTester as SharedRuleTester } from "@typescript-eslint/rule-tester";
import type { TestCases, UpstreamConfig } from "@typescript-eslint/rule-tester";
import { Option } from "effect";
import type { Rule } from "vite-plus/lint/plugins";

const withTypes = (rule: Rule): Rule =>
  Option.liftPredicate(rule, isTypedRule).pipe(
    Option.map(withOptionalTypeInformation),
    Option.getOrElse(() => rule),
  );

export class RuleTester extends SharedRuleTester {
  readonly #isTyped: boolean;

  public constructor(config: UpstreamConfig) {
    super(config);
    this.#isTyped = config.languageOptions?.parserOptions?.projectService === true;
  }

  public override run(name: string, rule: Rule, tests: TestCases): void {
    super.run(name, this.#isTyped ? withTypes(rule) : rule, tests);
  }
}
