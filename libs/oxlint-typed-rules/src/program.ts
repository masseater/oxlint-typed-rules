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

/** @hime5 oxlint-typed-rules.program.running */
const running: { projects?: Projects } = {};

const currentProjects = (): Projects => {
  running.projects ??= new Projects();
  return running.projects;
};

export const programOf = (file: LintedFile): FileProgram => {
  const { project, sourceFile } = Result.try(() => currentProjects().load(file)).pipe(
    Result.getOrElse((failure) => {
      if (currentProjects().isAnswering()) {
        throw failure;
      }
      running.projects = new Projects();
      return running.projects.load(file);
    }),
  );
  return { program: internProgram(project), sourceFile };
};
