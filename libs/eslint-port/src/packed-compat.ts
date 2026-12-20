import { deepStrictEqual } from "@effect/vitest/utils";
import type { PlatformError } from "effect";
import { Array as Arr, Effect, FileSystem, Path, Schema, String as Str, pipe } from "effect";

import { ts } from "./ts-compat.ts";

/** @hime5 eslint-port.packed-compat.source-map-schema */
const SourceMap = Schema.Struct({ sources: Schema.Array(Schema.String) });

const decodeSourceMap = Schema.decodeUnknownEffect(Schema.fromJsonString(SourceMap));

const isSourceMap = Str.endsWith(".mjs.map");

const fromTypescriptPackage = Str.includes("/node_modules/typescript/");

const isCompatLayer = Str.endsWith("src/ts-compat.ts");

const bundledSources = (
  packageDirectory: string,
): Effect.Effect<
  readonly string[],
  PlatformError.PlatformError | Schema.SchemaError,
  FileSystem.FileSystem | Path.Path
> =>
  Effect.gen(function* readSources() {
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
export const bundlesTheCompatLayerForTypescript = (
  packageDirectory: string,
  compatLayerBundled: boolean,
): Effect.Effect<
  void,
  PlatformError.PlatformError | Schema.SchemaError,
  FileSystem.FileSystem | Path.Path
> =>
  Effect.gen(function* checkPackedPlugin() {
    const sources = yield* bundledSources(packageDirectory);
    deepStrictEqual(pipe(sources, Arr.filter(fromTypescriptPackage)), []);
    deepStrictEqual(pipe(sources, Arr.some(isCompatLayer)), compatLayerBundled);
    deepStrictEqual(
      [typeof ts.JsxEmit.ReactJSX, typeof ts.isExpressionStatement],
      ["number", "function"],
    );
  });
