import { once } from "@r_masseater/quinvaro";
import { Clock, Config, Effect, Exit, Option, String as Str } from "effect";

import type { Opening } from "./export-openings.ts";

/** @hime5 oxlint-typed-rules.openings.openings */
const openings: Opening[] = [];

/** @hime5 oxlint-typed-rules.openings.clock */
const clock = Clock.Clock.defaultValue();

const exportAtExit = (): void => {
  Effect.runFork(
    Effect.promise(() => import("./export-openings.ts")).pipe(
      Effect.flatMap(({ exportOpenings }) => exportOpenings(openings)),
    ),
  );
};

const isExported = once((): boolean => {
  const exporters = Effect.runSyncExit(Config.String("OTEL_TRACES_EXPORTER"));
  const isAsked = Exit.getSuccess(exporters).pipe(Option.exists(Str.isNonEmpty));
  if (isAsked) {
    process.once("beforeExit", exportAtExit);
  }
  return isAsked;
});

export const traced = <Value>(fileName: string, open: () => Value): Value => {
  if (!isExported()) {
    return open();
  }
  const startTime = clock.currentTimeNanosUnsafe();
  const value = open();
  openings.push({ fileName, startTime, endTime: clock.currentTimeNanosUnsafe() });
  return value;
};
