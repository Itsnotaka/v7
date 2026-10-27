# Tailwind rules

Import `{ cn } from "cn"`. Do not add `clsx`, `tailwind-merge`, or a local `cn` wrapper.

After class changes, from the repo root:

```sh
pnpm lint
pnpm fmt
```

`pnpm lint` is the design-system check. Findings name the variant, size, or token file. Do not copy the allow list into this note.

`pnpm fmt` sorts classes. It does not collapse shorthands or resolve conflicts.

To canonicalize a class string (shorthand, conflicts, `bg-linear-*`, `size-*` when width equals height, `text-sm/6`):

```sh
pnpm fmt:classes -- "mt-2 mr-2 mb-2 ml-2"
```

Pass strings only. Do not run canonicalize across the tree.

## Where to add tokens

| Need                           | File                            |
| ------------------------------ | ------------------------------- |
| site color, type size, spacing | `apps/web/src/styles/theme.css` |
| desk object color              | `apps/web/src/styles/desk.css`  |

Colors and radii come from `@nyte-ai/ui/tailwind.css`, which maps `bg-background`, `text-muted-foreground`, `border-border`, `rounded-md` and the rest onto nyte tokens. `theme.css` only adds the roles it leaves out (card, secondary, accent, input, success, warning, destructive). Do not add `--color-*` to `globals.css`. That file is the import entry, not the theme.

## Components

Controls come from `@nyte-ai/ui/<name>` (button, input, menu, tooltip, dialog, …). Those components own padding, type, and radius. Pages pass layout (`mt-4`, `w-full`).

`packages/nyte-ui` is a compiled copy of nyte's `packages/ui`. Do not edit it; refresh it with `pnpm vendor:nyte-ui`. Once `@nyte-ai/ui` is on npm, add it to the pnpm catalog and delete the folder.

shadcn components (`base-nova`, Base UI) go in `apps/web/src/components/ui`: run `pnpm dlx shadcn@latest add <name>` in `apps/web`. They import `cn` from `cn` and paint with the same tokens.

## Idioms lint and canonicalize do not cover

Dark mode uses the `.dark` class. Put the light class first.
Flex and grid use `gap-*`, not `space-x-*`.
Use `min-h-dvh`, not `min-h-screen`.
Do not use `@apply`. Use a component or a token (`var(--color-background)`, `--spacing(4)`).
