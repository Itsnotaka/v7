#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, rmSync } from "node:fs";
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { homedir, tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const nyte = resolve(process.argv[2] ?? join(homedir(), "Developer/nyte"));
const out = resolve(
  process.argv[3] ?? join(import.meta.dirname, "../../design/assets/images/nyte"),
);
const app = join(nyte, "packages/app");
const dist = join(app, "dist");
if (!existsSync(join(dist, "index.html")))
  throw new Error(`No web build at ${dist}. Build nyte's packages/app first.`);

const require = createRequire(join(app, "package.json"));
const load = (name) => import(pathToFileURL(require.resolve(name)).href);
const { chromium } = require("@playwright/test");
const { createModels, InMemoryCredentialStore, InMemoryModelsStore } = await load("@nyte-ai/ai");
const { sqliteStore } = await load("@nyte-ai/host");
const { sdk } = await load("@nyte-ai/sdk");
const {
  afterTool,
  afterUser,
  CI_PROMPT,
  ciHome,
  ciRepo,
  ciScript,
  fakeModels,
  lastUserText,
  script,
  testModel,
  titleReply,
} = await load("@nyte-ai/bench");

const PORT = 5391;
const MODEL = { provider: "ci", id: "scripted" };
const W = 1440;
const H = 900;
const CONNECTION_BAR = 33;

const FOLLOW_UP = "add a test for negative numbers too";
const SIDEBAR_CHATS = [
  { prompt: "what does this repo do?", title: "Explain the ci-fixture repo" },
  { prompt: "set up node --test in package.json", title: "Set up the test runner" },
  { prompt: "write a short CONTRIBUTING.md", title: "Draft a contributing guide" },
];
const TITLES = new Map([
  [CI_PROMPT, "Fix the failing CI check"],
  [FOLLOW_UP, "Fix the failing CI check"],
  ...SIDEBAR_CHATS.map((chat) => [chat.prompt, chat.title]),
]);
const PACE = { firstMs: 30, deltaMs: 2 };

const NEGATIVES = `
test("sum handles negatives", () => {
  assert.equal(sum(-2, 5), 3);
  assert.equal(sum(-2, -3), -5);
});
`;

const followUpScript = () =>
  script([
    {
      name: "add the test",
      when: afterUser,
      reply: {
        timing: PACE,
        content: [
          { type: "text", text: "Adding a case for negative inputs next to `sum adds`." },
          {
            type: "toolCall",
            id: "negatives",
            name: "edit",
            arguments: {
              path: "test/sum.test.js",
              edits: [
                {
                  oldText: "  assert.equal(sum(1, 2), 3);\n});\n",
                  newText: `  assert.equal(sum(1, 2), 3);\n});\n${NEGATIVES}`,
                },
              ],
            },
          },
        ],
      },
    },
    {
      name: "run the tests",
      when: afterTool("edit"),
      reply: {
        timing: PACE,
        content: [
          {
            type: "toolCall",
            id: "negatives-run",
            name: "bash",
            arguments: { command: "node --test", description: "Run the tests" },
          },
        ],
      },
    },
    {
      name: "answer",
      when: afterTool("bash"),
      reply: {
        timing: PACE,
        tokens: 12,
        content: [
          {
            type: "text",
            text: "Added `sum handles negatives` to `test/sum.test.js`. `node --test` passes 2 of 2, so the fix holds for mixed and negative inputs.",
          },
        ],
      },
    },
  ]);

const TYPES = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript"],
  [".css", "text/css"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".woff2", "font/woff2"],
  [".wasm", "application/wasm"],
  [".json", "application/json"],
]);

async function serveApp(request) {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith("/.nyte") || request.method !== "GET") return undefined;
  const path = normalize(join(dist, pathname));
  const file = path.startsWith(dist) && extname(path) !== "" ? path : join(dist, "index.html");
  try {
    const type = TYPES.get(extname(file)) ?? "application/octet-stream";
    return new Response(await readFile(file), {
      headers: pathname.startsWith("/canvas/")
        ? { "Content-Type": type, "Access-Control-Allow-Origin": "*" }
        : { "Content-Type": type },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

await using cleanup = new AsyncDisposableStack();
const temp = await realpath(await mkdtemp(join(tmpdir(), "nyte-shots-")));
cleanup.defer(() => rm(temp, { recursive: true, force: true }));
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    rmSync(temp, { recursive: true, force: true });
    process.exit(130);
  });
}

const repo = await ciRepo(temp);
const git = (cwd, ...args) => execFileSync("git", args, { cwd });
git(temp, "init", "--quiet", "--bare", "origin.git");
git(repo.root, "remote", "add", "origin", join(temp, "origin.git"));
git(repo.root, "push", "--quiet", "--set-upstream", "origin", "fix-sum");

const home = await ciHome({ route: "mcp", root: temp });
await writeFile(join(home.home, ".zshrc"), "");

let turns;
const answer = (request) => {
  const title = titleReply(request);
  if (title !== null) return { content: [{ type: "text", text: TITLES.get(title) ?? title }] };

  if (request.context.messages.at(-1)?.role === "user") {
    const prompt = lastUserText(request);
    if (prompt === CI_PROMPT)
      turns = ciScript({ skill: home.skills["ci-triage"] ?? "", route: "mcp" });
    else if (prompt === FOLLOW_UP) turns = followUpScript();
    else {
      turns = undefined;
      return { timing: PACE, content: [{ type: "text", text: "Done." }] };
    }
  }

  return turns === undefined
    ? { content: [{ type: "text", text: "Done." }] }
    : turns.answer(request);
};

const fake = fakeModels({
  id: MODEL.provider,
  name: "CI",
  models: [testModel(MODEL.id, { name: "Scripted", provider: MODEL.provider })],
  into: createModels({
    credentials: new InMemoryCredentialStore(),
    modelsStore: new InMemoryModelsStore(),
  }),
  fallback: answer,
});

const host = await sdk.open({
  store: sqliteStore({ path: join(temp, "nyte.db") }),
  models: fake.models,
  workspace: { kind: "local", path: repo.root },
  home: home.home,
});
cleanup.defer(() => host.close());
await host.models.setDefault(MODEL);

const token = randomBytes(24).toString("hex");
const listener = await host.listen({
  transport: { kind: "http", hostname: "127.0.0.1", port: PORT },
  auth: { kind: "token", token },
  before: serveApp,
});
cleanup.defer(() => listener.close());

const origin = `http://127.0.0.1:${PORT}`;
const pairing = `${origin}/pair#host=${encodeURIComponent(origin)}&token=${token}`;

const browser = await chromium.launch();
cleanup.defer(() => browser.close());

const pane = (page) => page.getByRole("region", { name: "Active chat pane" });
const log = (page) => page.getByRole("region", { name: "Messages", exact: true });
const ciCanvas = (page) =>
  log(page)
    .getByRole("figure", { name: "CI failures" })
    .locator("iframe")
    .contentFrame()
    .getByRole("link", { name: "Open the job log" });

async function open(scale, scheme) {
  const context = await browser.newContext({
    viewport: { width: W, height: H + CONNECTION_BAR },
    deviceScaleFactor: scale,
    colorScheme: scheme,
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => console.error("pageerror", error.message));
  await page.goto(pairing);
  await page.getByRole("form", { name: "Message", exact: true }).waitFor({ timeout: 60_000 });
  return page;
}

async function send(page, text) {
  await page.getByRole("combobox", { name: "Message" }).click();
  await page.keyboard.type(text);
  await page.keyboard.press("Enter");
}

async function useRepo(page) {
  if (await pane(page).getByRole("button", { name: "fix-sum", exact: true }).isVisible()) return;
  await pane(page).getByRole("button", { name: "Home", exact: true }).first().click();
  await page.getByRole("menuitem", { name: "Open Folder…", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Add Folder on Host" });
  await dialog.getByRole("textbox", { name: "Full path on the host" }).fill(repo.root);
  await dialog.getByRole("button", { name: "Add Folder", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  await pane(page)
    .getByRole("button", { name: "fix-sum", exact: true })
    .first()
    .waitFor({ timeout: 30_000 });
}

async function scrollToStart(page) {
  const box = await log(page).boundingBox();
  await page.mouse.move(box.x + box.width / 2, CONNECTION_BAR + 300);
  for (let i = 0; i < 8; i += 1) {
    await page.mouse.wheel(0, -1500);
    await page.waitForTimeout(80);
  }
  await ciCanvas(page).waitFor({ timeout: 30_000 });
}

async function settle(page) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(W - 4, 600);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
}

async function newChat(page, prompt) {
  await page.getByRole("button", { name: /^New Chat/u }).click();
  await useRepo(page);
  await send(page, prompt);
}

const build = await open(1, "light");
await useRepo(build);
for (const { prompt } of SIDEBAR_CHATS) {
  await newChat(build, prompt);
  await log(build).getByText("Done.", { exact: true }).waitFor({ timeout: 30_000 });
}
await newChat(build, CI_PROMPT);
await log(build)
  .getByText(/passes now/u)
  .waitFor({ timeout: 90_000 });
await ciCanvas(build).waitFor({ timeout: 30_000 });
await send(build, FOLLOW_UP);
await log(build)
  .getByText(/passes 2 of 2/u)
  .waitFor({ timeout: 60_000 });
await build.getByText("Fix the failing CI check").first().waitFor({ timeout: 30_000 });
const session = build.url();
await build.context().close();

await mkdir(out, { recursive: true });
for (const scheme of ["light", "dark"]) {
  for (const scale of [1, 2]) {
    const page = await open(scale, scheme);
    await page.goto(session);
    await log(page)
      .getByText(/passes 2 of 2/u)
      .waitFor({ timeout: 60_000 });
    await scrollToStart(page);
    await settle(page);
    const path = join(out, `nyte-${scheme}${scale === 2 ? "@2x" : ""}.png`);
    await page.screenshot({
      path,
      clip: { x: 0, y: CONNECTION_BAR, width: W, height: H },
      caret: "hide",
      animations: "disabled",
    });
    await page.context().close();
    console.log(`wrote ${path}`);
  }
}
