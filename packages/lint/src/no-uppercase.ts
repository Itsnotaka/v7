import type { RuleTester } from "oxlint/plugins-dev";

type Rule = Parameters<RuleTester["run"]>[1];
type Create = NonNullable<Rule["create"]>;
type Visitor = ReturnType<Create>;
type NodeOf<K extends keyof Visitor> = Parameters<NonNullable<Visitor[K]>>[0];
type AnyNode = { type: string; range: [number, number]; parent?: AnyNode | null } & Record<
  string,
  any
>;

const CASE_METHODS = new Set(["toUpperCase", "toLocaleUpperCase"]);
const CLASS_ATTRIBUTES = new Set(["className", "class"]);
const CLASS_FUNCTIONS = new Set([
  "cn",
  "clsx",
  "cx",
  "cva",
  "tv",
  "twMerge",
  "twJoin",
  "classNames",
]);
const TRANSFORM_KEYS = new Set(["textTransform", "text-transform"]);
const CSS_UPPERCASE = /text-transform\s*:\s*uppercase\b/i;

function hasUppercaseClass(text: string) {
  return text
    .split(/\s+/)
    .some((token) => token.replace(/^.*:/, "").replace(/^!|!$/g, "") === "uppercase");
}

function keyName(node: AnyNode | undefined) {
  if (!node) return undefined;
  if (node.type === "Identifier" || node.type === "JSXIdentifier") return node.name;
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  return undefined;
}

function destination(node: AnyNode) {
  const parent = node.parent;
  if (
    parent?.type === "Property" &&
    parent.value === node &&
    TRANSFORM_KEYS.has(keyName(parent.key) ?? "")
  ) {
    return "transform";
  }
  if (parent?.type === "JSXAttribute" && TRANSFORM_KEYS.has(keyName(parent.name) ?? ""))
    return "transform";

  for (let n = parent; n; n = n.parent) {
    if (n.type === "JSXAttribute")
      return CLASS_ATTRIBUTES.has(keyName(n.name) ?? "") ? "class" : null;
    if (n.type === "CallExpression") {
      return n.callee.type === "Identifier" && CLASS_FUNCTIONS.has(n.callee.name) ? "class" : null;
    }
    if (/Statement$|Declaration$|Function|^JSXElement$|^Program$/.test(n.type)) return null;
  }
  return null;
}

export const noUppercase: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Ban uppercase text: the `uppercase` class, `text-transform: uppercase`, and toUpperCase().",
    },
    messages: {
      style:
        "Uppercase text is banned. Drop the transform and write the text in the case it should show.",
      call: "{{method}}() is banned. Write the text in the case it should show.",
    },
  },
  create(context) {
    function check(node: AnyNode, text: string) {
      if (CSS_UPPERCASE.test(text)) return context.report({ node, messageId: "style" });

      const target = destination(node);
      if (target === "transform" && text.trim().toLowerCase() === "uppercase") {
        context.report({ node, messageId: "style" });
      } else if (target === "class" && hasUppercaseClass(text)) {
        context.report({ node, messageId: "style" });
      }
    }

    return {
      Literal(node: NodeOf<"Literal">) {
        if (typeof node.value === "string") check(node as AnyNode, node.value);
      },
      TemplateElement(node: NodeOf<"TemplateElement">) {
        check(node as AnyNode, node.value.cooked ?? node.value.raw);
      },
      CallExpression(node: NodeOf<"CallExpression">) {
        const callee =
          node.callee.type === "ChainExpression" ? node.callee.expression : node.callee;
        if (callee.type !== "MemberExpression") return;

        const name = keyName(callee.property as AnyNode);
        if (name && CASE_METHODS.has(name)) {
          context.report({ node: callee.property, messageId: "call", data: { method: name } });
        }
      },
    };
  },
};
