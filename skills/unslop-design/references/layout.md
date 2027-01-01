# Layout: the part a script cannot do

Work from the page's own content. Write one sentence first: who reads this page, and what must they see in five seconds? Each change should serve that sentence.

## First screen
- Put something real beside or under the headline: the product in use, a price list, the place, a sample result. It can be built in HTML from the page's own facts, like the rota in `examples/saas/after.html` in the repository. Label invented sample data as an example.
- Headline two or three lines, about 20 to 28 characters each. Supporting text under 60 characters wide.
- One filled button. A second action is outlined or a plain link.
- Skip the pill label above the headline unless it carries news.

## Sections
- Give neighbours different shapes: a wide lead item with two smaller ones, a table, a list with dividers, a full-width picture. Two sections in a row with the same grid read as a template.
- Use a list or table when items are facts to compare. Use cards only when each item is a separate thing to open or buy.
- Numbers: align them left, put a rule above, use `font-variant-numeric: tabular-nums`. Leave them out if they say nothing.
- Space shows grouping: less space inside a group than between groups. `--space-section` goes between sections.
- Backgrounds: page, surface, one brand or dark section. More than that turns into stripes.

## Type
- One size step between levels is too little. Skip a step between heading and body.
- Body text stays at `--text-base`. `--text-sm` is for labels and captions.
- Two weights per font are enough. Do not use bold to fix a weak size.
- Urdu, Arabic and Hindi need more line height (Nastaliq about 2), no letter spacing and no uppercase. Pass `--urdu` for a Nastaliq font.

## Colour
- Neutrals do most of the work. The brand colour marks actions and one important area.
- Status colours are only for status.
- Never put the only meaning in colour: add a word or an icon.

## Phone
- Check 390 px after every layout change. Grids go to one column, the lead item keeps its emphasis, buttons are at least 44 px high.
- If the page hides its menu on phones, add a working one. Hidden links are lost links.

## Motion
One short entrance or state change is enough. Nothing loops, nothing jumps on hover. Respect `prefers-reduced-motion` (the tokens file already does).

## Before you finish
Cover the logo. Could this be any company's page? If yes, the first screen is still too general.
