import { once } from "@r_masseater/quinvaro";
import { Clock, Config, Effect, Exit, Option, String as Str } from "effect";

import type { Opening } from "./export-openings.ts";

class Openings {
  readonly #openings: Opening[] = [];

  readonly #clock = Clock.Clock.defaultValue();

  public constructor() {
    process.once("beforeExit", () => {
      Effect.runFork(
        Effect.promise(() => import("./export-openings.ts")).pipe(
          Effect.flatMap(({ exportOpenings }) => exportOpenings(this.#openings)),
        ),
      );
    });
  }

  public traced<Value>(fileName: string, open: () => Value): Value {
    const startTime = this.#clock.currentTimeNanosUnsafe();
    const value = open();
    this.#openings.push({ fileName, startTime, endTime: this.#clock.currentTimeNanosUnsafe() });
    return value;
  }
}

const exported = once((): Option.Option<Openings> => {
  const exporters = Effect.runSyncExit(Config.String("OTEL_TRACES_EXPORTER"));
  return Exit.getSuccess(exporters).pipe(
    Option.filter(Str.isNonEmpty),
    Option.map(() => new Openings()),
  );
});

export const traced = <Value>(fileName: string, open: () => Value): Value =>
  Option.match(exported(), {
    onNone: open,
    onSome: (openings) => openings.traced(fileName, open),
  });
