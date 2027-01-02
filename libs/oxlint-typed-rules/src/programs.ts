import { JSON_EXTENSION, TSCONFIG_FILE } from "@r_masseater/glossary";
import { join } from "@r_masseater/quinvaro";
import { Array as Arr, Function as Fn, Option, Predicate, String as Str, pipe } from "effect";
import { createFileSystem } from "tsrs/fs";
import type { API, CreateSnapshotParams, Project, RawCompilerOptions, Snapshot } from "tsrs/sync";

import { traced } from "./openings.ts";
import { configOf } from "./placement.ts";
import type { Config, Configs } from "./placement.ts";

type ProgramParams = NonNullable<CreateSnapshotParams["createPrograms"]>[number];

/** @hime5 oxlint-typed-rules.programs.parsed-config */
interface ParsedConfig extends Config {
  readonly program: ProgramParams;
}

/** @hime5 oxlint-typed-rules.programs.outside-file */
const OUTSIDE_FILE = "/outside.ts";

const optionsOutside = Fn.memoize((api: API): RawCompilerOptions => {
  const snapshot = api.createSnapshot({
    fileSystem: createFileSystem([[OUTSIDE_FILE, ""]]),
    openFiles: [OUTSIDE_FILE],
  });
  const [{ project }] = snapshot.operation.openedFiles;
  snapshot.dispose();
  return project.parsedCommandLine.options;
});

const configFileOf = (reference: string): string => {
  if (Str.endsWith(JSON_EXTENSION)(reference)) {
    return reference;
  }
  return join(reference)(TSCONFIG_FILE);
};

const createdIn = (snapshot: Snapshot): Project =>
  Option.fromNullishOr(snapshot.operation.createdPrograms).pipe(
    Option.flatMap(Arr.head),
    Option.flatMapNullishOr(({ id }) => snapshot.getProject(id)),
    Option.getOrThrow,
  );

export class Programs implements Configs {
  readonly #api: API;

  readonly #configs = new Map<string, Option.Option<ParsedConfig>>();

  readonly #projects = new Map<string, Project>();

  readonly #snapshots: Snapshot[] = [];

  #saved: Snapshot;

  #outside: Option.Option<Snapshot> = Option.none();

  public constructor(api: API, files: Pick<CreateSnapshotParams, "fileSystem">) {
    this.#api = api;
    this.#saved = api.createSnapshot(files);
    this.#snapshots.push(this.#saved);
  }

  public projectOf(fileName: string): Project {
    return configOf(fileName, this).pipe(
      Option.flatMap((configFileName) => this.#projectOf(configFileName, fileName)),
      Option.getOrElse(() => this.#openOutside(fileName)),
    );
  }

  public parsed(configFileName: string): Option.Option<ParsedConfig> {
    return this.#configs.getOrInsertComputed(configFileName, () => this.#parse(configFileName));
  }

  public imports(configFileName: string, fileName: string): boolean {
    return Option.exists(this.#projectOf(configFileName, fileName), ({ program }) =>
      Predicate.isNotUndefined(program.getSourceFile(fileName)),
    );
  }

  public dispose(): void {
    for (const snapshot of [...Option.toArray(this.#outside), ...this.#snapshots]) {
      snapshot.dispose();
    }
  }

  #parse(configFileName: string): Option.Option<ParsedConfig> {
    const parse = Option.liftThrowable(() => this.#api.parseConfigFile(configFileName));
    const canonical = (fileName: string): string => this.#api.getCanonicalFileName(fileName);
    return Option.map(parse(), ({ fileNames, options, projectReferences }) => {
      const listed = new Set(pipe(fileNames, Arr.map(canonical)));
      return {
        lists: (fileName) => listed.has(canonical(fileName)),
        program: { compilerOptions: options, options: { projectReferences }, rootFiles: fileNames },
        references: pipe(
          projectReferences ?? [],
          Arr.map(({ path }) => configFileOf(path)),
        ),
        takesImports: Arr.isReadonlyArrayNonEmpty(fileNames) && options.composite !== true,
      };
    });
  }

  #projectOf(configFileName: string, fileName: string): Option.Option<Project> {
    return Option.fromUndefinedOr(this.#projects.get(configFileName)).pipe(
      Option.orElse(() =>
        Option.map(this.parsed(configFileName), ({ program }) => {
          this.#saved = this.#create(fileName, program);
          this.#snapshots.push(this.#saved);
          const project = createdIn(this.#saved);
          this.#projects.set(configFileName, project);
          return project;
        }),
      ),
    );
  }

  #openOutside(fileName: string): Project {
    const compilerOptions = optionsOutside(this.#api);
    const opened = this.#create(fileName, { compilerOptions, rootFiles: [fileName] });
    for (const earlier of Option.toArray(this.#outside)) {
      earlier.dispose();
    }
    this.#outside = Option.some(opened);
    return createdIn(opened);
  }

  #create(fileName: string, program: ProgramParams): Snapshot {
    return traced(fileName, () => this.#saved.update({ createPrograms: [program] }));
  }
}
