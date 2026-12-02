export type Kind =
  | "comment"
  | "string"
  | "punct"
  | "tag"
  | "keyword"
  | "type"
  | "number"
  | "attr"
  | "call"
  | "text";

export const tones: Record<Kind, string> = {
  comment: "text-code-comment",
  string: "text-code-string",
  punct: "text-type-muted",
  tag: "text-code-tag",
  keyword: "text-code-keyword",
  type: "text-code-type",
  number: "text-code-number",
  attr: "text-code-attr",
  call: "text-code-call",
  text: "text-type",
};

export type Token = { kind: Kind; text: string };

const reserved = new Set(
  "import from export default const let var function return if else for while of in new type interface as async await true false null undefined satisfies typeof extends keyof void this throw try catch switch case break continue".split(
    " ",
  ),
);

const lexeme =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(<\/?)([A-Za-z][\w.]*)|([A-Za-z_$][\w$-]*)|(\d[\d_.]*)|([^\sA-Za-z_$\d"'`]+)|(\s+)/g;

export function highlight(text: string): Token[][] {
  const tokens: Token[] = [];
  lex(text, tokens);

  const lines: Token[][] = [[]];
  for (const token of tokens) {
    const parts = token.text.split("\n");
    for (const [at, part] of parts.entries()) {
      if (at > 0) lines.push([]);
      if (part) lines.at(-1)?.push({ kind: token.kind, text: part });
    }
  }

  return lines;
}

export function toHtml(line: readonly Token[]) {
  let html = "";
  for (const token of line) {
    const whole = token.kind === "string" && token.text.length < 8 ? " whitespace-nowrap" : "";
    html += `<span class="${tones[token.kind]}${whole}">${escape(token.text)}</span>`;
  }

  return html;
}

function lex(text: string, out: Token[]) {
  for (const match of text.matchAll(lexeme)) {
    const [whole, comment, string, opener, tag, word, number, punct] = match;
    if (comment) out.push({ kind: "comment", text: whole });
    else if (string) out.push({ kind: "string", text: whole });
    else if (opener && tag) out.push({ kind: "punct", text: opener }, { kind: "tag", text: tag });
    else if (word) out.push({ kind: kindOf(word, text, match.index + word.length), text: word });
    else if (number) out.push({ kind: "number", text: whole });
    else if (punct) out.push({ kind: "punct", text: whole });
    else out.push({ kind: "text", text: whole });
  }
}

function kindOf(word: string, text: string, after: number): Kind {
  if (reserved.has(word)) return "keyword";
  const next = text.slice(after, after + 2);
  if (next.startsWith("=") && !next.startsWith("==")) return "attr";
  if (next.startsWith("(")) return "call";
  if (/^[A-Z]/.test(word)) return "type";

  return "text";
}

function escape(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
