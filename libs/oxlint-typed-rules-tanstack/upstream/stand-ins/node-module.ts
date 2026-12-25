export const createRequire = (): ((specifier: string) => object) & {
  readonly resolve: (specifier: string) => string;
} =>
  Object.assign(() => ({ meta: { name: "oxc" } }), {
    resolve: (specifier: string) => specifier,
  });
