import { RuleTester } from "@typescript-eslint/rule-tester";

import { name, rule } from "../rules/mutation-property-order.ts";

const mutationWith = (...properties: readonly string[]): string => `
import { useMutation } from "@tanstack/react-query";

useMutation({
  ${properties.join(",\n  ")}
});
`;

/** @hime5 oxlint-typed-rules-tanstack.test.mutation-property-order.on-mutate */
const ON_MUTATE = "onMutate: (data) => ({ foo: data })";

/** @hime5 oxlint-typed-rules-tanstack.test.mutation-property-order.on-error */
const ON_ERROR = "onError: (error, variables, onMutateResult) => log(onMutateResult)";

/** @hime5 oxlint-typed-rules-tanstack.test.mutation-property-order.on-settled */
const ON_SETTLED = "onSettled: (data, error, variables, onMutateResult) => log(onMutateResult)";

new RuleTester().run(name, rule, {
  valid: [],
  invalid: [
    {
      name: "onError before onMutate",
      code: mutationWith(ON_ERROR, ON_MUTATE),
      errors: [{ messageId: "invalidOrder" }],
      output: mutationWith(ON_MUTATE, ON_ERROR),
    },
    {
      name: "onSettled before onMutate",
      code: mutationWith(ON_SETTLED, ON_MUTATE),
      errors: [{ messageId: "invalidOrder" }],
      output: mutationWith(ON_MUTATE, ON_SETTLED),
    },
    {
      name: "onMutate between onError and onSettled",
      code: mutationWith(ON_ERROR, ON_MUTATE, ON_SETTLED),
      errors: [{ messageId: "invalidOrder" }],
      output: mutationWith(ON_MUTATE, ON_ERROR, ON_SETTLED),
    },
  ],
});
