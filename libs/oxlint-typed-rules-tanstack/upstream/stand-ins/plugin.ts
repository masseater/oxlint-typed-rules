import tanstackRouter from "@tanstack/eslint-plugin-router";

import plugin from "../../src/router.ts";

export default { ...tanstackRouter, rules: plugin.rules };
