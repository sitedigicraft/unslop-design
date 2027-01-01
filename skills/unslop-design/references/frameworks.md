# Tailwind, React, Vue, Next and other projects

Commit first, so every change can be undone.

## Tailwind 4
```bash
node scripts/system.mjs --brand "#c2410c" --mood friendly --out design-system
node scripts/tailwind.mjs src            # shows what would change
node scripts/tailwind.mjs src --write
```
1. Paste `design-system/tailwind-theme.css` under `@import "tailwindcss";` in the main stylesheet. It sets the fonts, sizes and radii, adds `brand-50` to `brand-950`, and remaps the violet, indigo, blue, pink and grey ramps. Classes you have not touched change too. If the project uses one of those colours on purpose (for example blue for information), delete its lines.
2. Load the fonts. `system.json` has the Google Fonts address; in Next use `next/font/google` with the same families and point `--font-sans` and `--font-heading` at them.
3. Run the dev server and audit it: `node scripts/audit.mjs http://localhost:3000`.

`tailwind.mjs` removes gradients, gradient text, glows, blur blobs, hover lifts and endless animation, and puts spacing and sizes on the scale. It reads plain class lists only. It counts lists built with `cn`, `clsx`, `cva` or template strings, and you edit those by hand. `text-gray-400` is left alone because it is right on dark sections; the audit shows where it fails on light ones.

## Tailwind 3
Put the values from `system.json` into `theme.extend` in `tailwind.config.js`: `brandRamp` as `colors.brand`, `neutral` as `colors.gray`, `type` as `fontSize`, `radius` as `borderRadius`. Then run `tailwind.mjs`.

## shadcn/ui
Set its variables from `system.json`: `--background` = bg, `--foreground` = text, `--card` = surface, `--primary` and `--primary-foreground` = primary and on-primary, `--muted` = surface-2, `--muted-foreground` = text-muted, `--border` and `--input` = border, `--ring` = link, `--destructive` = danger, `--radius` = radius.md. Use the `dark` block the same way.

## CSS modules, styled-components, plain CSS in a build
Import `design-system/tokens.css` once. Then replace fixed values with the variables, file by file, using the audit to find what is left. `unslop.mjs` also rewrites a saved copy of the page, which is a quick way to preview the result before editing components.
