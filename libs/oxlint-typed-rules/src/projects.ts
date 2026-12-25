import { Option } from "effect";
import type { SourceFile } from "tsrs/ast";
import { createFileSystemLayer } from "tsrs/fs";
import { API } from "tsrs/sync";
import type { Project } from "tsrs/sync";

import { Programs } from "./programs.ts";

/** @hime5 oxlint-typed-rules.projects.linted-file */
export interface LintedFile {
  readonly fileName: string;
  readonly text: string;
}

/** @hime5 oxlint-typed-rules.projects.loaded-file */
export interface LoadedFile {
  readonly project: Project;
  readonly sourceFile: SourceFile;
}

const loadedIn = (project: Project, { fileName, text }: LintedFile): Option.Option<LoadedFile> =>
  Option.fromNullishOr(project.program.getSourceFile(fileName)).pipe(
    Option.filter((sourceFile) => sourceFile.text === text),
    Option.map((sourceFile) => ({ project, sourceFile })),
  );

export class Projects {
  readonly #api = new API();

  readonly #loaded = new Set<string>();

  #programs = new Programs(this.#api, {});

  #filesChange = false;

  public load(file: LintedFile): LoadedFile {
    if (this.#loaded.has(file.fileName)) {
      this.#filesChange = true;
    }
    this.#loaded.add(file.fileName);
    return this.#loadSaved(file).pipe(Option.getOrElse(() => this.#loadChanged(file)));
  }

  public isAnswering(): boolean {
    const ask = Option.liftThrowable(() => {
      this.#api.createSnapshot().dispose();
    });
    return Option.isSome(ask());
  }

  #loadSaved(file: LintedFile): Option.Option<LoadedFile> {
    if (this.#filesChange) {
      return Option.none();
    }
    return loadedIn(this.#programs.projectOf(file.fileName), file);
  }

  #loadChanged(file: LintedFile): LoadedFile {
    const { fileName, text } = file;
    this.#filesChange = true;
    const earlier = this.#programs;
    this.#programs = new Programs(this.#api, {
      fileSystem: createFileSystemLayer([[fileName, text]]),
    });
    const loaded = loadedIn(this.#programs.projectOf(file.fileName), file);
    earlier.dispose();
    return Option.getOrThrowWith(loaded, () => new Error(`tsrs did not load ${fileName}`));
  }
}
