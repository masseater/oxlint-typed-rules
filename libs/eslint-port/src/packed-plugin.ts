import { deepStrictEqual } from "@effect/vitest/utils";
import type { PlatformError } from "effect";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 eslint-port.packed-plugin.source-map-schema */
const SourceMap = Schema.Struct({ sources: Schema.Array(Schema.String) });

/** @hime5 eslint-port.packed-plugin.packed-plugin-schema */
const PackedPlugin = Schema.Struct({
  default: Schema.Struct({ rules: Schema.Record(Schema.String, Schema.Unknown) }),
});

const decodePackedPlugin = Schema.decodeUnknownEffect(PackedPlugin);

const decodeSourceMap = Schema.decodeUnknownEffect(Schema.fromJsonString(SourceMap));

const isSourceMap = Str.endsWith(".mjs.map");

const fromTypescriptPackage = Str.includes("/node_modules/typescript/");

const bundledSources = Effect.fn(function* bundledSources(
  packageDirectory: string,
): Effect.fn.Return<
  readonly string[],
  PlatformError.PlatformError | Schema.SchemaError,
  FileSystem.FileSystem | Path.Path
> {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const dist = path.join(packageDirectory, "dist");
  const files = yield* fs.readDirectory(dist);
  const paths = pipe(
    files,
    Arr.filter(isSourceMap),
    Arr.map((file) => path.join(dist, file)),
  );
  const maps = yield* Effect.forEach(
    paths,
    (file) => pipe(fs.readFileString(file), Effect.flatMap(decodeSourceMap)),
    { concurrency: "unbounded" },
  );
  return pipe(
    maps,
    Arr.flatMap(({ sources }) => sources),
  );
});

/** @stability experimental */
export const leavesTypescriptOut = Effect.fn(function* leavesTypescriptOut(
  packageDirectory: string,
): Effect.fn.Return<
  void,
  PlatformError.PlatformError | Schema.SchemaError,
  FileSystem.FileSystem | Path.Path
> {
  const sources = yield* bundledSources(packageDirectory);
  deepStrictEqual(pipe(sources, Arr.filter(fromTypescriptPackage)), []);
});

/** @stability experimental */
export const packsTheRules = Effect.fn(function* packsTheRules(
  url: string,
  rules: Readonly<Record<string, unknown>>,
): Effect.fn.Return<void, Schema.SchemaError> {
  const packed: unknown = yield* Effect.promise(() => import(url));
  const plugin = yield* decodePackedPlugin(packed);
  deepStrictEqual(Rec.keys(plugin.default.rules), Rec.keys(rules));
});
