# WordPress Elementor

This writes Global Colors and Global Fonts into Site Settings, then links the chosen pages to them. Afterwards the owner changes a colour once and the whole site follows.

**Global Colors and Fonts belong to the whole site.** Other pages that already use them will change as well. Tell the owner, and use a staging copy for a live business site.

```bash
# measure first: a published page by its address, a draft through its preview in a logged-in browser
node scripts/audit.mjs https://example.com/page --out before
node scripts/system.mjs --brand "#0b6e4f" --mood modern --out design-system

# from the WordPress folder, with WP-CLI
wp eval-file elementor.php design-system/system.json pages=42 dry-run --user=1
wp eval-file elementor.php design-system/system.json pages=42 --user=1
```
Keep the backup path it prints. Undo everything with `wp eval-file elementor.php restore=<that file> --user=1`. A restore also removes edits made to those pages after the backup.

What changes on a page: fixed colours and fonts become links to the globals, gradients become solid, spacing and radii go on the scale, emoji headings become icon widgets, coloured left stripes become thin borders, and white text stays readable on brand or dark sections. CSS inside HTML widgets is rewritten too. Small uppercase labels become normal case, because global fonts carry their own case.

What it leaves alone: page structure, words, links, images, theme templates and popups (give their ID in `pages=` to include them). Pages with a dark background as their main look are not supported; leave out `pages=` to set only the globals.

Then clear every cache, including the host's, and audit again. Do the layout step in the Elementor editor or with the `html-to-elementor` skill.

Without WP-CLI: open Elementor > Site Settings and type the values from `system.json` into Global Colors, Global Fonts, Typography and Buttons.
