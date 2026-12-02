import { noUppercase } from "./no-uppercase.ts";
import { noUseEffect } from "./no-use-effect.ts";
import { typeScale } from "./type-scale.ts";

export default {
  meta: { name: "v7" },
  rules: { "no-uppercase": noUppercase, "no-use-effect": noUseEffect, "type-scale": typeScale },
};
