import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";

import { noUseEffect } from "./no-use-effect.ts";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

const banned = [{ messageId: "banned" }];

tester.run("no-use-effect", noUseEffect, {
  valid: [
    `import { useState, useLayoutEffect } from "react";`,
    `import { useMountEffect } from "~/lib/use-mount-effect"; useMountEffect(() => {});`,
    `const a = effects.useEffectful;`,
    {
      code: `import { useEffect } from "react"; export function useMountEffect(f) { useEffect(f, []); }`,
      filename: "src/lib/use-mount-effect.ts",
    },
  ],
  invalid: [
    { code: `import { useEffect } from "react";`, errors: banned },
    { code: `import { useEffect as run } from "react";`, errors: banned },
    { code: `import React from "react"; React.useEffect(() => {}, []);`, errors: banned },
  ],
});
