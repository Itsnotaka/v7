import type { RuleTester } from "oxlint/plugins-dev";

type Rule = Parameters<RuleTester["run"]>[1];
type Create = NonNullable<Rule["create"]>;
type Visitor = ReturnType<Create>;
type NodeOf<K extends keyof Visitor> = Parameters<NonNullable<Visitor[K]>>[0];

const ESCAPE_HATCH = /(^|\/)use-mount-effect\.tsx?$/;

export const noUseEffect: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Ban useEffect. Derive values during render, act in event handlers, reset with a key, or sync once with useMountEffect.",
    },
    messages: {
      banned:
        "useEffect is banned. Derive the value in render, do the work in the event handler, remount with a key, or use useMountEffect from ~/lib/use-mount-effect for a one-time external sync.",
    },
  },
  create(context) {
    if (ESCAPE_HATCH.test(context.filename)) return {};

    return {
      ImportSpecifier(node: NodeOf<"ImportSpecifier">) {
        const imported = node.imported;
        const name = imported.type === "Identifier" ? imported.name : imported.value;
        if (name === "useEffect") context.report({ node, messageId: "banned" });
      },
      MemberExpression(node: NodeOf<"MemberExpression">) {
        const property = node.property;
        if (!node.computed && property.type === "Identifier" && property.name === "useEffect") {
          context.report({ node: property, messageId: "banned" });
        }
      },
    };
  },
};
