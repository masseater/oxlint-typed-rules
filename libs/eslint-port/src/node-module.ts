import { Option, Record as Rec } from "effect";

import { ts } from "./ts-compat.ts";

/** @hime5 eslint-port.node-module.modules */
const MODULES: Readonly<Record<string, typeof ts>> = { typescript: ts };

/** @hime5 eslint-port.node-module.require */
interface Require {
  (specifier: string): typeof ts;
  readonly cache: Readonly<Record<string, never>>;
}

/** @hime5 eslint-port.node-module.require-module */
const requireModule: Require = Object.assign(
  (specifier: string): typeof ts =>
    Option.getOrThrowWith(
      Rec.get(MODULES, specifier),
      () => new Error(`Cannot find module '${specifier}'`),
    ),
  { cache: {} },
);

export const createRequire = (): Require => requireModule;
