import { recordedLint } from "@r_masseater/eslint-port/recorded-lint";
import { Array as Arr, Option, Record as Rec, pipe } from "effect";
import type { CreateRule } from "vite-plus/lint/plugins";

/** @hime5 oxlint-typed-rules-tanstack.test.eslint.config */
interface Config {
  readonly plugins: Readonly<
    Record<string, { readonly rules: Readonly<Record<string, CreateRule>> }>
  >;
  readonly rules: Readonly<Record<string, string>>;
}

const ruleNamed = ({ plugins }: Config, id: string): CreateRule => {
  const separator = id.lastIndexOf("/");
  return Rec.get(plugins, id.slice(0, separator)).pipe(
    Option.flatMap(({ rules }) => Rec.get(rules, id.slice(separator + 1))),
    Option.getOrThrowWith(() => new Error(`No plugin has the rule ${id}`)),
  );
};

export class Linter {
  public verify(
    code: string,
    configs: readonly Config[],
    filename: string,
  ): ReturnType<typeof recordedLint> {
    return pipe(
      configs,
      Arr.flatMap((config) =>
        pipe(
          Rec.keys(config.rules),
          Arr.flatMap((id) =>
            recordedLint({ rule: ruleNamed(config, id), testCase: { code, filename } }),
          ),
        ),
      ),
    );
  }
}
