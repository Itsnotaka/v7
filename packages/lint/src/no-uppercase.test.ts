import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";

import { noUppercase } from "./no-uppercase.ts";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

const style = [{ messageId: "style" }];

tester.run("no-uppercase", noUppercase, {
  valid: [
    `const a = <p className="font-mono text-sm">Blocks</p>;`,
    `const a = <p className="uppercased-thing">x</p>;`,
    `const a = <p>Write it in uppercase if you must</p>;`,
    `const a = "the uppercase letter";`,
    `const a = <p title="uppercase">x</p>;`,
    `const a = s.toLowerCase();`,
    `const a = { textTransform: "none" };`,
  ],
  invalid: [
    { code: `const a = <p className="text-sm uppercase">x</p>;`, errors: style },
    { code: `const a = <p className="md:uppercase">x</p>;`, errors: style },
    { code: `const a = <p className={cn("text-sm", on && "uppercase")}>x</p>;`, errors: style },
    { code: "const a = <p className={`px-1 uppercase ${X}`}>x</p>;", errors: style },
    { code: `const a = <p style={{ textTransform: "uppercase" }}>x</p>;`, errors: style },
    { code: `const a = <text textTransform="uppercase">x</text>;`, errors: style },
    { code: "const css = `.label { text-transform: uppercase; }`;", errors: style },
    { code: `const a = s.toUpperCase();`, errors: [{ messageId: "call" }] },
    { code: `const a = s?.toLocaleUpperCase("tr");`, errors: [{ messageId: "call" }] },
    { code: `const a = s["toUpperCase"]();`, errors: [{ messageId: "call" }] },
  ],
});
