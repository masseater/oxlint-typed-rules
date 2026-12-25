import { Cause, Console, Context, Effect, Exit, Layer, Option, Tracer } from "effect";
import { FetchHttpClient } from "effect/http";
import { OtlpSerialization, OtlpTracer } from "effect/observability";

/** @hime5 oxlint-typed-rules.export-openings.opening */
export interface Opening {
  readonly fileName: string;
  readonly startTime: bigint;
  readonly endTime: bigint;
}

/** @hime5 oxlint-typed-rules.export-openings.tracing */
const tracing = OtlpTracer.layerFromConfig({
  resource: { serviceName: "oxlint-typed-rules" },
}).pipe(Layer.provide(OtlpSerialization.layerJson), Layer.provide(FetchHttpClient.layer));

const recordSpan = (tracer: Tracer.Tracer, { fileName, startTime, endTime }: Opening): void => {
  const span = tracer.span({
    name: "oxlint-typed-rules.open-file",
    parent: Option.none(),
    annotations: Context.empty(),
    links: [],
    startTime,
    kind: "internal",
    root: true,
    sampled: true,
  });
  span.attribute("fileName", fileName);
  span.end(endTime, Exit.void);
};

export const exportOpenings = (openings: readonly Opening[]): Effect.Effect<void> =>
  Effect.scoped(
    Effect.gen(function* exportSpans() {
      const context = yield* Layer.build(tracing);
      const tracer = Context.get(context, Tracer.Tracer);
      for (const opening of openings) {
        recordSpan(tracer, opening);
      }
    }),
  ).pipe(
    Effect.catchCause((cause) =>
      Console.error(`Could not export the traces of oxlint-typed-rules: ${Cause.pretty(cause)}`),
    ),
  );
