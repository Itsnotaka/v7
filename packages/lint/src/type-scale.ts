import type { RuleTester } from "oxlint/plugins-dev";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Rule = Parameters<RuleTester["run"]>[1];
type Create = NonNullable<Rule["create"]>;
type Context = Parameters<Create>[0];
type Visitor = ReturnType<Create>;
type NodeOf<K extends keyof Visitor> = Parameters<NonNullable<Visitor[K]>>[0];
type AnyNode = { type: string; range: [number, number]; parent?: AnyNode | null } & Record<
  string,
  any
>;

type Options = { theme?: string };

const TAILWIND_SIZES = /^(xs|sm|base|lg|[2-9]?xl)$/;
const ARBITRARY_SIZE = /^(length:|[0-9.]|clamp\(|calc\(|min\(|max\()/;
const TYPE_PROPERTY = /(^|-)(font-size|font-family|font-weight|line-height|letter-spacing)$/;
const TOKEN_VALUE = /^(calc\()?var\(--/;
const STYLE_KEYS = new Set(["fontSize", "fontFamily", "fontWeight", "lineHeight", "letterSpacing"]);

const themes = new Map<string, string[]>();

/** The --text-* sizes a theme file declares, in order. Sub-tokens such as --text-x--line-height are skipped. */
export function themeSizes(css: string) {
  const names: string[] = [];
  for (const match of css.matchAll(/--text-([a-z0-9-]+)\s*:/g)) {
    const name = match[1]!;
    if (!name.includes("--") && !names.includes(name)) names.push(name);
  }
  return names;
}

function sizesFor(context: Context) {
  const theme = (context.options[0] as Options | undefined)?.theme;
  if (!theme) return [];
  const path = resolve(context.cwd, theme);
  let sizes = themes.get(path);
  if (!sizes) {
    sizes = themeSizes(readFileSync(path, "utf8"));
    themes.set(path, sizes);
  }
  return sizes;
}

/** The utility a class applies, without variants, the important marker or a negative sign. */
function utilityOf(token: string) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) start = i + 1;
  }
  return token
    .slice(start)
    .replace(/^!|!$/g, "")
    .replace(/^-(?=[a-z])/, "");
}

type Finding =
  | { messageId: "lineHeight" | "offScale" | "arbitrarySize"; className: string }
  | { messageId: "leading" | "tracking" | "fontArbitrary" | "property"; className: string };

export function checkClass(token: string, sizes: readonly string[]): Finding | undefined {
  const utility = utilityOf(token);

  const property = /^\[([a-z-]+)\s*:(.*)\]$/.exec(utility);
  if (property) {
    const [, name = "", value = ""] = property;
    if (!TYPE_PROPERTY.test(name)) return undefined;
    // A third-party custom property may take type, as long as it points at a theme token. The
    // properties themselves always have a class.
    const custom = name.startsWith("--");
    return custom && TOKEN_VALUE.test(value)
      ? undefined
      : { messageId: "property", className: token };
  }

  if (utility.startsWith("leading-")) {
    return utility === "leading-none" ? undefined : { messageId: "leading", className: token };
  }
  if (utility.startsWith("tracking-")) return { messageId: "tracking", className: token };
  if (/^font-[[(]/.test(utility)) return { messageId: "fontArbitrary", className: token };

  if (!utility.startsWith("text-")) return undefined;
  const value = utility.slice("text-".length);

  if (value.startsWith("[") || value.startsWith("(")) {
    return ARBITRARY_SIZE.test(value.slice(1))
      ? { messageId: "arbitrarySize", className: token }
      : undefined;
  }

  const slash = value.indexOf("/");
  const name = slash === -1 ? value : value.slice(0, slash);
  if (sizes.includes(name)) {
    return slash === -1 ? undefined : { messageId: "lineHeight", className: token };
  }
  if (TAILWIND_SIZES.test(name)) return { messageId: "offScale", className: token };
  return undefined;
}

function keyName(node: AnyNode | undefined) {
  if (!node) return undefined;
  if (node.type === "Identifier") return node.name as string;
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  return undefined;
}

/** The `text: [...]` list inside cn's "font-size" class group, if this property holds it. */
function cnSizeList(node: AnyNode) {
  if (keyName(node.key) !== "font-size" || node.value?.type !== "ArrayExpression") return undefined;
  for (const element of node.value.elements as AnyNode[]) {
    if (element?.type !== "ObjectExpression") continue;
    for (const prop of element.properties as AnyNode[]) {
      if (keyName(prop.key) === "text" && prop.value?.type === "ArrayExpression") {
        return prop.value as AnyNode;
      }
    }
  }
  return undefined;
}

export const typeScale: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Keep type on the theme's scale: one size class sets size, line height and tracking together.",
    },
    schema: [
      {
        type: "object",
        properties: { theme: { type: "string" } },
        additionalProperties: false,
      },
    ],
    messages: {
      lineHeight:
        '"{{className}}" overrides the line height its size sets. Drop the "/…" modifier; to change the leading, change the size or its token in the theme. Sizes: {{sizes}}.',
      offScale: '"{{className}}" is not on the type scale. Use one of: {{sizes}}.',
      arbitrarySize:
        '"{{className}}" hardcodes a font size. Use one of: {{sizes}}, or add a role to the theme.',
      leading:
        '"{{className}}" sets line height by hand. Each size brings its own; pick the size for the role ({{sizes}}).',
      tracking:
        '"{{className}}" sets letter-spacing by hand. Each size brings its own; pick the size for the role ({{sizes}}).',
      fontArbitrary:
        '"{{className}}" hardcodes a font. Use font-sans or font-mono, and font-normal, font-medium or font-semibold.',
      property:
        '"{{className}}" sets type in an arbitrary property. Use a class (text-*, font-sans, font-mono); a third-party custom property must point at a token, such as var(--text-caption) or var(--font-mono).',
      style:
        "{{key}} in a style object bypasses the type scale. Use a size class ({{sizes}}) or a var(--text-…) token.",
      cnMissing:
        'cn does not know "text-{{name}}" from the theme, so it reads it as a colour and drops the colour beside it. Add "{{name}}" here.',
      cnExtra: 'cn lists "text-{{name}}", which the theme does not declare. Remove it.',
    },
  },
  create(context) {
    const sizes = sizesFor(context);
    const listed = sizes.map((size) => `text-${size}`).join(", ") || "the theme's --text-* sizes";

    function check(node: AnyNode, text: string) {
      for (const token of text.split(/\s+/)) {
        if (!token) continue;
        const finding = checkClass(token, sizes);
        if (finding) {
          context.report({
            node,
            messageId: finding.messageId,
            data: { ...finding, sizes: listed },
          });
        }
      }
    }

    return {
      Literal(node: NodeOf<"Literal">) {
        if (typeof node.value === "string") check(node as AnyNode, node.value);
      },
      TemplateElement(node: NodeOf<"TemplateElement">) {
        check(node as AnyNode, node.value.cooked ?? node.value.raw);
      },
      Property(node: NodeOf<"Property">) {
        const property = node as AnyNode;
        const key = keyName(property.key);
        if (key && STYLE_KEYS.has(key)) {
          const value = property.value as AnyNode;
          const token =
            value.type === "Literal" &&
            typeof value.value === "string" &&
            TOKEN_VALUE.test(value.value);
          if (!token)
            context.report({
              node: property.key,
              messageId: "style",
              data: { key, sizes: listed },
            });
          return;
        }

        const list = cnSizeList(property);
        if (!list || sizes.length === 0) return;
        const names = (list.elements as AnyNode[])
          .filter((element) => element?.type === "Literal" && typeof element.value === "string")
          .map((element) => element.value as string);
        for (const name of sizes) {
          if (!names.includes(name))
            context.report({ node: list, messageId: "cnMissing", data: { name } });
        }
        for (const element of list.elements as AnyNode[]) {
          const name = element?.value;
          if (typeof name === "string" && !sizes.includes(name)) {
            context.report({ node: element, messageId: "cnExtra", data: { name } });
          }
        }
      },
    };
  },
};
