# Tailwind

Tailwind v4, no config file. From the repo root after any class change:

```sh
pnpm lint        # oxlint: outtrue, @shadcn/lint, v7/no-uppercase and v7/type-scale
pnpm fmt         # oxfmt, also sorts classes (fmt:check to verify)
```

Findings name the token, size or primitive to use. Don't copy allow lists into this note, and don't add disable comments to get past them.

To canonicalize one class string (shorthands, conflicts, `size-*`, `text-sm/6`):

```sh
pnpm fmt:classes -- "mt-2 mr-2 mb-2 ml-2"
```

## Tokens

`apps/web/src/styles/theme.css`, in its `@theme inline` block. Add a token when a value repeats or belongs to the system, named for its role (`paper-sunk`, not `beige-94`). Never rename one; delete one only when nothing uses it.

- Colours: `stage`, `night`, `ink`, `ink-muted` (on the blue), `paper`, `paper-sunk`, `type`, `type-muted`, `rule` (on paper), `brand-*`. Opacity modifiers (`text-type/80`) are fine; secondary text on paper is `text-type-muted`.
- Fonts: `font-sans` (Inter), `font-mono` (Geist Mono, also for code), `font-italic` (Inter's true italic, loaded on post routes only). Weights: `font-normal`, `font-medium` for headings and labels, `font-semibold` for emphasis.

### Type scale

The scale is closed. Each size sets its own line height and tracking, so a class names a role and nothing else: no `text-*/N` line heights, `leading-*` (except `leading-none` on a box such as `Keyword`), `tracking-*`, `text-[…]` or arbitrary font properties. `v7/type-scale` rejects all of them and lists the sizes; Tailwind's default sizes are switched off in the theme. Pick the role, then step it at a breakpoint if needed (`text-heading sm:text-title`).

| Class           | Size / line       | Role                                                   |
| --------------- | ----------------- | ------------------------------------------------------ |
| `text-kicker`   | 12 / 16, +0.04em  | Mono eyebrows, tags, mono meta. Pair with `font-mono`. |
| `text-caption`  | 13 / 20           | Captions, dates, small labels, code blocks             |
| `text-ui`       | 15 / 22           | Controls, tables, short supporting copy                |
| `text-body`     | 17 / 28           | Reading text                                           |
| `text-lede`     | 19 / 30           | Standfirsts; statements on small screens               |
| `text-heading`  | 22 / 28, −0.015em | Article and list headings                              |
| `text-section`  | 28 / 36, −0.02em  | Statements, section titles                             |
| `text-title`    | 32 / 40, −0.02em  | Page titles                                            |
| `text-display`  | 40 / 48, −0.025em | Chapter and post titles, next-page link                |
| `text-headline` | 56 / 62, −0.03em  | Chapter and post titles at `wide:`                     |
| `text-foil`     | 14.7cqmin         | The home hero's wordmark only                          |
| `text-code`     | 0.85em            | Inline code, relative to its text                      |

A new size is a new role in `theme.css` plus the same name in `cn`'s `font-size` group (`src/lib/cn.ts`); the rule reports the list when the two drift. The mockups under `features/work/mockups` copy other products' type and are exempt.

- Layout: `wide:` is the 840px breakpoint. `w-frame` is the paper's width at `wide:`, `max-w-measure` the reading column, `max-w-column` the list and nav column, `w-gutter` the side margin beside the frame.
- Motion: a bare `transition-*` is 150ms `ease-out-cubic`, so don't repeat `duration-150 ease-out-cubic`. Also `ease-out-quint`, `ease-open`, `ease-out-gentle` (the CSS `ease-out` curve).
- Focus: `focus-ring-N outline-<colour>` draws the 2px focus-visible ring at offset N (`focus-ring-2 outline-stage` on paper, `outline-ink` on the stage).
- Also `shadow-paper`, `shadow-print`, `shadow-control`, `drop-shadow-scrap`, `blur-shade`, `blur-glow`.

`nyte-tokens.css` and `@nyte-ai/ui/tailwind.css` map nyte-ui's fonts, radii, border, ring and `background`/`foreground` onto Tailwind. `packages/nyte-ui` is a compiled copy of nyte's `packages/ui`: don't edit it, refresh it with `pnpm vendor:nyte-ui`.

apps/cv has its own small theme in `apps/cv/app/globals.css` (the Letter sheet's colours and print geometry).

## Components

Merge classes with `cn` from `~/lib/cn`, which knows the theme's own text sizes. Don't add `clsx` or `tailwind-merge`.

`apps/web/src/components/ui` holds the primitives (`Paper`, `Pill`, `Keyword`, `Outbound`, `NextUp`, `LogoMark`). A chapter route renders `ChapterPage` from `components/chapter.tsx` with a `Masthead`, and an MDX body goes in `Article` from `features/writing/article.tsx`.

Static styling goes in `className`; `style` only carries values computed at runtime. `styles/transitions.css` holds view-transition pseudo-elements and nothing a component could style itself. They own their look: a `className` passed to one may only place it (`mt-4`, `w-full`). If it needs a different look, add a variant to the primitive.

## Idioms the tools don't cover

- `gap-*` on flex and grid, not `space-x-*`.
- `min-h-dvh`, not `min-h-screen`.
- No `@apply`. Use a component or a token (`var(--color-paper)`, `--spacing(4)`).
