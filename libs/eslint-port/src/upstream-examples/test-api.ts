import { Function as Fn } from "effect";

export { afterAll, expect } from "vite-plus/test";

export const describe = Object.assign(
  (_name: string, body: () => void): void => {
    body();
  },
  {
    each:
      <Case>(cases: readonly Case[]) =>
      (_name: string, body: (testCase: Case) => void): void => {
        for (const testCase of cases) {
          body(testCase);
        }
      },
  },
);

/** @hime5 eslint-port.examples.test-api.it */
export const it = Object.assign(
  (): void => {
    Fn.constVoid();
  },
  {
    each: () => Fn.constVoid,
    only: Fn.constVoid,
  },
);

/** @hime5 eslint-port.examples.test-api.test */
export const test = it;
