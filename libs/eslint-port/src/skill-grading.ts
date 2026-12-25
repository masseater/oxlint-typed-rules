import { toJson } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Boolean as Bool,
  Config,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  Schema,
  Stream,
  String as Str,
  pipe,
} from "effect";
import type { PlatformError, Scope } from "effect";
import { ChildProcess } from "effect/process";
import type { ChildProcessSpawner } from "effect/process";

const taggedError = Schema.TaggedError;

class GradeError extends taggedError<GradeError, { readonly brand: unique symbol }>()(
  "GradeError",
  { message: Schema.String },
) {}

/** @hime5 eslint-port.skill-grading.timeout */
const TIMEOUT = 120_000;

/** @stability experimental */
export const timeout = (): typeof TIMEOUT => TIMEOUT;

/** @hime5 eslint-port.skill-grading.sequential */
const SEQUENTIAL = { concurrency: 1, discard: true } as const;

/** @hime5 eslint-port.skill-grading.plugin-failure */
const PLUGIN_FAILURE = "Error running JS plugin";

/** @hime5 eslint-port.skill-grading.config-file */
const CONFIG_FILE = ".oxlintrc.json";

/** @hime5 eslint-port.skill-grading.load-lint */
const LOAD_LINT =
  "const { lint } = await import(process.argv[1]); process.stdout.write(JSON.stringify(lint));";

/** @hime5 eslint-port.skill-grading.services */
type Services = ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem | Path.Path;

/** @hime5 eslint-port.skill-grading.published-manifest */
const PublishedManifest = Schema.Struct({
  name: Schema.String,
  publishConfig: Schema.Struct({ exports: Schema.Record(Schema.String, Schema.String) }),
});

/** @hime5 eslint-port.skill-grading.label */
const Label = Schema.Struct({ span: Schema.Struct({ line: Schema.Finite }) });

/** @hime5 eslint-port.skill-grading.diagnostic */
const OxlintDiagnostic = Schema.Struct({
  message: Schema.String,
  code: Schema.optional(Schema.String),
  filename: Schema.String,
  labels: Schema.Array(Label),
});

type Diagnostic = typeof OxlintDiagnostic.Type;

/** @hime5 eslint-port.skill-grading.oxlint-report */
const OxlintReport = Schema.Struct({ diagnostics: Schema.Array(OxlintDiagnostic) });

const decodeManifest = Schema.decodeUnknownEffect(Schema.fromJsonString(PublishedManifest));

const decodeReport = Schema.decodeUnknownEffect(Schema.fromJsonString(OxlintReport));

const failed = (message: string): GradeError => GradeError.make({ message });

const failedWith =
  (message: string) =>
  (cause: unknown): GradeError =>
    failed(`${message}: ${String(cause)}`);

/** @stability experimental */
export const messageOf = <Requirements>(
  graded: Effect.Effect<void, GradeError, Requirements>,
): Effect.Effect<string, never, Requirements> =>
  graded.pipe(
    Effect.as("the wrong solution passed"),
    Effect.catchTag("GradeError", ({ message }) => Effect.succeed(message)),
  );

const textOf = <Err, Req>(
  stream: Stream.Stream<Uint8Array, Err, Req>,
): Effect.Effect<string, Err, Req> => stream.pipe(Stream.decodeText(), Stream.mkString);

/** @hime5 eslint-port.skill-grading.run-options */
interface RunOptions {
  readonly cwd: string;
  readonly env?: Readonly<Record<string, string>>;
}

/** @hime5 eslint-port.skill-grading.output */
interface Output {
  readonly stdout: string;
  readonly stderr: string;
}

const run = (
  command: string,
  args: readonly string[],
  options: RunOptions,
): Effect.Effect<Output, PlatformError.PlatformError, ChildProcessSpawner.ChildProcessSpawner> =>
  Effect.scoped(
    Effect.gen(function* runCommand() {
      const inherited = { extendEnv: true, stdin: "ignore" } as const;
      const handle = yield* ChildProcess.make(command, args, { ...options, ...inherited });
      const [stdout, stderr] = yield* Effect.all(
        [textOf(handle.stdout), textOf(handle.stderr), handle.exitCode],
        { concurrency: "unbounded" },
      );
      return { stdout, stderr };
    }),
  );

const oxlintBin = (
  root: string,
): Effect.Effect<string, PlatformError.PlatformError, FileSystem.FileSystem | Path.Path> =>
  Effect.gen(function* findOxlint() {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const vitePlus = yield* fs.realPath(path.join(root, "node_modules", "vite-plus"));
    return path.join(path.dirname(vitePlus), "oxlint", "bin", "oxlint");
  });

const installPublishedPackage = (
  project: string,
  root: string,
): Effect.Effect<void, PlatformError.PlatformError | Schema.SchemaError, Services> =>
  Effect.gen(function* install() {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const manifest = yield* fs
      .readFileString(path.join(root, "package.json"))
      .pipe(Effect.flatMap(decodeManifest));
    const installed = path.join(project, "node_modules", manifest.name);
    yield* fs.makeDirectory(installed, { recursive: true });
    const installedManifest = toJson({
      name: manifest.name,
      type: "module",
      exports: manifest.publishConfig.exports,
    });
    yield* fs.writeFileString(path.join(installed, "package.json"), installedManifest);
    yield* fs.symlink(path.join(root, "dist"), path.join(installed, "dist"));
  });

/** @stability experimental */
export const writeProject = (
  files: Readonly<Record<string, string>>,
  packageDirectories: readonly string[],
): Effect.Effect<string, GradeError, Services | Scope.Scope> =>
  Effect.gen(function* writeFiles() {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const project = yield* fs.makeTempDirectoryScoped({ prefix: "oxlint-typed-rules-skill-" });
    yield* Effect.forEach(
      Rec.toEntries(files),
      ([name, text]) =>
        Effect.gen(function* writeFile() {
          const file = path.join(project, name);
          yield* fs.makeDirectory(path.dirname(file), { recursive: true });
          yield* fs.writeFileString(file, text);
        }),
      SEQUENTIAL,
    );
    yield* Effect.forEach(
      packageDirectories,
      (directory) => installPublishedPackage(project, directory),
      SEQUENTIAL,
    );
    return project;
  }).pipe(Effect.mapError(failedWith("could not write the project")));

const placeOf = (diagnostic: Diagnostic): string =>
  pipe(
    Arr.head(diagnostic.labels),
    Option.map(({ span }) => span.line),
    Option.match({
      onNone: () => `${diagnostic.filename} ${diagnostic.code ?? ""}`,
      onSome: (line) => `${diagnostic.filename}:${String(line)} ${diagnostic.code ?? ""}`,
    }),
  );

const watchedBy =
  (plugins: readonly string[]) =>
  (diagnostic: Diagnostic): boolean =>
    pipe(
      plugins,
      Arr.some((plugin) => Str.startsWith(`${plugin}(`)(diagnostic.code ?? "")),
    );

const failureLines = (diagnostics: readonly Diagnostic[]): string =>
  pipe(
    diagnostics,
    Arr.filter(({ message }) => Str.startsWith(PLUGIN_FAILURE)(message)),
    Arr.map(({ message }) =>
      pipe(
        Str.split(message, "\n"),
        Arr.findFirst(Str.includes("Error:")),
        Option.getOrElse(() => message),
      ),
    ),
    Arr.dedupe,
    Arr.join("; "),
  );

/** @hime5 eslint-port.skill-grading.lint-run */
interface LintRun {
  readonly packageDirectory: string;
  readonly paths: readonly string[];
  readonly env?: Readonly<Record<string, string>>;
}

const lintDiagnostics = (
  project: string,
  { packageDirectory, paths, env = {} }: LintRun,
): Effect.Effect<readonly Diagnostic[], GradeError, Services> =>
  Effect.gen(function* lint() {
    const bin = yield* oxlintBin(packageDirectory).pipe(
      Effect.mapError(failedWith("oxlint is missing")),
    );
    const args = ["-c", CONFIG_FILE, "--threads=1", "--format", "json", ...paths];
    const { stdout, stderr } = yield* run(bin, args, { cwd: project, env }).pipe(
      Effect.mapError(failedWith("oxlint did not run")),
    );
    const report = yield* decodeReport(stdout).pipe(
      Effect.mapError(() => failed(`oxlint did not lint: ${stdout}${stderr}`)),
    );
    return report.diagnostics;
  });

const messageLine = (diagnostic: Diagnostic): string =>
  Bool.match(Str.startsWith(PLUGIN_FAILURE)(diagnostic.message), {
    onTrue: () => `${diagnostic.filename} failed: ${failureLines([diagnostic])}`,
    onFalse: () => `${diagnostic.filename} ${diagnostic.message}`,
  });

/** @stability experimental */
export const lintedMessages = (
  project: string,
  lintRun: LintRun,
): Effect.Effect<readonly string[], GradeError, Services> =>
  lintDiagnostics(project, lintRun).pipe(Effect.map(Arr.map(messageLine)));

/** @stability experimental */
export const lintedPlaces = (
  project: string,
  plugins: readonly string[],
  packageDirectory: string,
): Effect.Effect<readonly string[], GradeError, Services> =>
  Effect.gen(function* lint() {
    const diagnostics = yield* lintDiagnostics(project, { packageDirectory, paths: ["src"] });
    const failures = failureLines(diagnostics);
    if (Str.isNonEmpty(failures)) {
      return yield* failed(`the plugin failed: ${failures}`);
    }
    return pipe(diagnostics, Arr.filter(watchedBy(plugins)), Arr.map(placeOf), Arr.dedupe);
  });

const sameMembers = (left: readonly string[], right: readonly string[]): boolean =>
  Arr.isReadonlyArrayEmpty(Arr.difference(left, right)) &&
  Arr.isReadonlyArrayEmpty(Arr.difference(right, left));

/** @stability experimental */
export const expectPlaces = (
  places: readonly string[],
  expected: readonly string[],
): Effect.Effect<void, GradeError> =>
  Bool.match(sameMembers(places, expected), {
    onTrue: () => Effect.void,
    onFalse: () =>
      Effect.fail(
        failed(`expected [${Arr.join(expected, ", ")}], got [${Arr.join(places, ", ")}]`),
      ),
  });

/** @stability experimental */
export const writeConfig = (
  project: string,
  config: string,
): Effect.Effect<void, GradeError, FileSystem.FileSystem | Path.Path> =>
  Effect.gen(function* writeOxlintConfig() {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    yield* fs.writeFileString(path.join(project, CONFIG_FILE), config);
  }).pipe(Effect.mapError(failedWith("could not write the oxlint config")));

/** @stability experimental */
export const lintConfigOf = (project: string): Effect.Effect<string, GradeError, Services> =>
  Effect.gen(function* loadLint() {
    const path = yield* Path.Path;
    const url = yield* path
      .toFileUrl(path.join(project, "lint.config.ts"))
      .pipe(Effect.mapError(failedWith("lint.config.ts has no URL")));
    const args = ["--input-type=module", "-e", LOAD_LINT, url.href];
    const { stdout, stderr } = yield* run("node", args, { cwd: project }).pipe(
      Effect.mapError(failedWith("lint.config.ts does not load")),
    );
    return `${stdout}${stderr}`;
  });

const candidateText = (
  variable: string,
): Effect.Effect<Option.Option<string>, GradeError, FileSystem.FileSystem> =>
  Config.option(Config.String(variable)).pipe(
    Effect.orElseSucceed(() => Option.none<string>()),
    Effect.flatMap(
      Option.match({
        onNone: () => Effect.succeedNone,
        onSome: (file) =>
          Effect.gen(function* readCandidate() {
            const fs = yield* FileSystem.FileSystem;
            const text = yield* fs.readFileString(file);
            return Option.some(text);
          }).pipe(Effect.mapError(failedWith(`could not read ${file}`))),
      }),
    ),
  );

/** @stability experimental */
export const gradeCandidate = (
  variable: string,
  grade: (solution: string) => Effect.Effect<void, GradeError, Services>,
): Effect.Effect<void, GradeError, Services> =>
  candidateText(variable).pipe(
    Effect.flatMap(Option.match({ onNone: () => Effect.void, onSome: grade })),
  );
