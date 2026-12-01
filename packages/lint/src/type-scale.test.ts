import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";

import { themeSizes, typeScale } from "./type-scale.ts";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  cwd: import.meta.dirname,
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

const options = [{ theme: "fixtures/theme.css" }];
const error = (messageId: string, count = 1) =>
  Array.from({ length: count }, () => ({ messageId }));

describe("themeSizes", () => {
  it("reads sizes in order and skips sub-tokens and resets", () => {
    const css = readFileSync(new URL("./fixtures/theme.css", import.meta.url), "utf8");
    assert.deepEqual(themeSizes(css), ["caption", "body", "heading"]);
  });
});

tester.run("type-scale", typeScale, {
  valid: [
    { code: `const a = <p className="text-caption text-type/70">x</p>;`, options },
    { code: `const a = <p className="text-body wide:text-heading font-medium">x</p>;`, options },
    { code: `const a = <p className="text-[#333] text-(--brand) text-[var(--x)]">x</p>;`, options },
    { code: `const a = <span className="leading-none">x</span>;`, options },
    { code: `const a = <div className="[--diffs-font-size:var(--text-caption)]" />;`, options },
    { code: `const a = <div className="[--diffs-font-family:var(--font-mono)]" />;`, options },
    {
      code: `const a = <div className="[--x-line-height:calc(var(--text-caption)*var(--text-caption--line-height))]" />;`,
      options,
    },
    { code: `const a = <p style={{ fontSize: "var(--text-body)" }}>x</p>;`, options },
    { code: `const a = "plain text, tracking and leading in prose";`, options },
    {
      code: `createCn({ extend: { classGroups: { "font-size": [{ text: ["caption", "body", "heading"] }] } } });`,
      options,
    },
  ],
  invalid: [
    { code: `const a = <p className="text-body/7">x</p>;`, options, errors: error("lineHeight") },
    {
      code: `const a = <p className="wide:text-heading/[1.3]">x</p>;`,
      options,
      errors: error("lineHeight"),
    },
    { code: `const a = <p className="text-sm">x</p>;`, options, errors: error("offScale") },
    { code: `const a = <p className="md:text-5xl/14">x</p>;`, options, errors: error("offScale") },
    {
      code: `const a = <p className="text-[13px]">x</p>;`,
      options,
      errors: error("arbitrarySize"),
    },
    {
      code: `const a = <p className="text-[14.7cqmin]/[1.07]">x</p>;`,
      options,
      errors: error("arbitrarySize"),
    },
    { code: `const a = <p className="leading-[1.14]">x</p>;`, options, errors: error("leading") },
    { code: `const a = <p className="leading-6">x</p>;`, options, errors: error("leading") },
    {
      code: `const a = <p className="tracking-tight sm:tracking-[-0.02em]">x</p>;`,
      options,
      errors: error("tracking", 2),
    },
    {
      code: `const a = <p className="font-[family-name:var(--x)]">x</p>;`,
      options,
      errors: error("fontArbitrary"),
    },
    {
      code: `const italic = "[font-family:var(--font-inter-italic)] italic";`,
      options,
      errors: error("property"),
    },
    {
      code: `const a = <p className="[font-size:var(--text-body)]">x</p>;`,
      options,
      errors: error("property"),
    },
    {
      code: `const a = cn("[--diffs-font-size:13px]", on && "text-caption/5");`,
      options,
      errors: [{ messageId: "property" }, { messageId: "lineHeight" }],
    },
    {
      code: "const a = <p className={`text-body/6 ${b}`}>x</p>;",
      options,
      errors: error("lineHeight"),
    },
    {
      code: `const a = <p style={{ fontSize: 13, letterSpacing: "-0.02em" }}>x</p>;`,
      options,
      errors: error("style", 2),
    },
    {
      code: `createCn({ extend: { classGroups: { "font-size": [{ text: ["caption", "hero"] }] } } });`,
      options,
      errors: [{ messageId: "cnMissing" }, { messageId: "cnMissing" }, { messageId: "cnExtra" }],
    },
  ],
});
