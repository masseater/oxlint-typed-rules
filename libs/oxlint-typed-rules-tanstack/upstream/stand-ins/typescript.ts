import { readFileSync } from "node:fs";

import { Array as Arr, pipe } from "effect";
import type { SourceFile } from "tsrs/ast";
import { API, flattenDiagnosticMessage } from "tsrs/sync";
import type { ParsedCommandLine, Program } from "tsrs/sync";

/** @hime5 oxlint-typed-rules-tanstack.test.typescript.api */
const api = new API();

/** @hime5 oxlint-typed-rules-tanstack.test.typescript.sys */
export const sys = { readFile: (path: string): string => readFileSync(path, "utf8") };

export const readConfigFile = (
  path: string,
  readFile: (path: string) => string,
): ReturnType<API["parseConfigFileTextToJson"]> =>
  api.parseConfigFileTextToJson(path, readFile(path));

export const parseJsonConfigFileContent = (
  json: unknown,
  _host: unknown,
  configDirectory: string,
): ParsedCommandLine => api.parseJsonConfigFileContent(json, { configDirectory });

export const createProgram = ({
  rootNames,
  options,
}: Readonly<{
  rootNames: readonly string[];
  options: ParsedCommandLine["options"];
}>): Program => api.createProgram(rootNames, options);

/** @hime5 oxlint-typed-rules-tanstack.test.typescript.legacy-diagnostic */
interface LegacyDiagnostic {
  readonly file: { readonly fileName: string | undefined };
  readonly code: number;
  readonly messageText: string;
}

export const getPreEmitDiagnostics = (
  program: Program,
  sourceFile: SourceFile,
): readonly LegacyDiagnostic[] =>
  pipe(
    [
      program.getProgramDiagnostics(),
      program.getGlobalDiagnostics(),
      program.getSyntacticDiagnostics(sourceFile.fileName),
      program.getSemanticDiagnostics(sourceFile.fileName),
    ],
    Arr.flatten,
    Arr.map((diagnostic) => ({
      file: { fileName: diagnostic.fileName },
      code: diagnostic.code,
      messageText: flattenDiagnosticMessage(diagnostic, "\n"),
    })),
  );

export const flattenDiagnosticMessageText = (messageText: string): string => messageText;

export { SyntaxKind } from "tsrs/ast";
export { TypeFlags } from "tsrs/sync";
