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

| Need | File |
| site color / `text-2xs` | `apps/web/src/styles/theme.css` |
| `ui-*` color, type, radius, space | `packages/ui/src/styles/tokens.css` |
| v3 / v4 edition color | `apps/web/src/styles/v3.css` or `v4.css` |

Do not add `--color-*` to `globals.css`. That file is the import entry, not the theme.

Kit lives in `@v7/ui/components` and `apps/web/src/components/ui`. Those files own padding, type, and radius. Pages pass layout (`mt-4`, `w-full`). New look = variant in the kit file.

`text-ui-caption` is a size. `text-ui-muted` is a color. `text-2xs` is a size in this theme.

## Idioms lint and canonicalize do not cover

Dark mode uses the `.dark` class. Put the light class first.
Flex and grid use `gap-*`, not `space-x-*`.
Use `min-h-dvh`, not `min-h-screen`.
Do not use `@apply`. Use a component or a token (`var(--color-background)`, `--spacing(4)`).
