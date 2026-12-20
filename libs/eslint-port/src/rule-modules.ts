import { Match, Option, String as Str } from "effect";

/** @hime5 eslint-port.rule-modules.resolution */
export type Resolution =
  | { readonly type: "virtual"; readonly payload: string }
  | { readonly type: "file"; readonly path: string };

/** @hime5 eslint-port.rule-modules.upstream-modules */
export interface UpstreamModules {
  readonly name: string;
  readonly resolve: (id: string, importer: string) => Option.Option<Resolution>;
  readonly load: (payload: string) => string;
}

export const virtual = (payload: string): Resolution => ({ type: "virtual", payload });

export const file = (path: string): Resolution => ({ type: "file", path });

export const afterPrefix = (prefix: string, id: string): Option.Option<string> =>
  Option.liftPredicate(id, (candidate) => Str.startsWith(prefix)(candidate)).pipe(
    Option.map(Str.slice(prefix.length)),
  );

/** @hime5 eslint-port.rule-modules.vite-plugin */
export interface UpstreamPlugin {
  readonly name: string;
  readonly enforce: "pre";
  readonly resolveId: (id: string, importer: string | undefined) => string | undefined;
  readonly load: (id: string) => string | undefined;
}

const resolvedId = (prefix: string): ((resolution: Resolution) => string) =>
  Match.type<Resolution>().pipe(
    Match.when({ type: "virtual" }, ({ payload }) => `${prefix}${payload}`),
    Match.when({ type: "file" }, ({ path }) => path),
    Match.exhaustive,
  );

export const upstreamModules = ({ name, resolve, load }: UpstreamModules): UpstreamPlugin => {
  const prefix = `\0upstream-${name}:`;
  return {
    name: `upstream-${name}`,
    enforce: "pre",
    resolveId: (id: string, importer: string | undefined): string | undefined =>
      Option.fromNullishOr(importer).pipe(
        Option.flatMap((from) => resolve(id, from)),
        Option.map(resolvedId(prefix)),
        Option.getOrUndefined,
      ),
    load: (id: string): string | undefined =>
      Option.getOrUndefined(afterPrefix(prefix, id).pipe(Option.map(load))),
  };
};
