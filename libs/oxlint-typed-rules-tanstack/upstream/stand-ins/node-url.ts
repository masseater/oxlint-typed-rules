import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";

import { afterAll } from "vite-plus/test";

/** @hime5 oxlint-typed-rules-tanstack.test.node-url.installed */
const INSTALLED = new URL("../../node_modules", import.meta.url).pathname;

/** @hime5 oxlint-typed-rules-tanstack.test.node-url.router-packages */
const ROUTER_PACKAGES = ["history", "react-router", "router-core"];

export const fileURLToPath = (): string => {
  const repository = mkdtempSync(`${tmpdir()}/tanstack-router-`);
  afterAll(() => {
    rmSync(repository, { recursive: true });
  });
  symlinkSync(INSTALLED, `${repository}/node_modules`);
  mkdirSync(`${repository}/packages`);
  for (const name of ROUTER_PACKAGES) {
    symlinkSync(`${INSTALLED}/@tanstack/${name}`, `${repository}/packages/${name}`);
  }
  return `${repository}/packages/eslint-plugin-router/src/__tests__/test.ts`;
};
