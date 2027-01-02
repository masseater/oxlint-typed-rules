import { once } from "@r_masseater/quinvaro";
import { Result } from "effect";
import type { SourceFile } from "tsrs/ast";

import { internProgram } from "./compat.ts";
import type { CompatProgram } from "./compat.ts";
import { Projects } from "./projects.ts";
import type { LintedFile } from "./projects.ts";

/** @hime5 oxlint-typed-rules.program.file-program */
export interface FileProgram {
  readonly program: CompatProgram;
  readonly sourceFile: SourceFile;
}

class Running {
  #projects = new Projects();

  public programOf(file: LintedFile): FileProgram {
    const { project, sourceFile } = Result.try(() => this.#projects.load(file)).pipe(
      Result.getOrElse((failure) => {
        if (this.#projects.isAnswering()) {
          throw failure;
        }
        this.#projects = new Projects();
        return this.#projects.load(file);
      }),
    );
    return { program: internProgram(project), sourceFile };
  }
}

const running = once(() => new Running());

export const programOf = (file: LintedFile): FileProgram => running().programOf(file);
