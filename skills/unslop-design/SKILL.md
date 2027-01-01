---
name: unslop-design
description: Fix web design that looks AI-generated or unprofessional by rewriting it onto one real design system (type scale, global colour scheme, spacing, radius, shadows, WCAG contrast), then improving the layout and measuring before and after. Works on HTML pages, Tailwind and React projects, and WordPress Elementor (Global Colors and Global Fonts). Use this whenever someone says "unslop", "AI slop", "looks AI-made", "generic", "make this design better / more professional", "fix the typography / fonts / colours", "the spacing is off", wants a global colour scheme or design tokens, or complains that an earlier redesign changed nothing. Also use it before delivering a landing page you generated yourself. For rewriting prose, use a writing skill instead.
---

# Unslop Design

Most design clean-ups fail in one of two ways: they write advice and change little, or they swap one default look for another. So this skill changes the files, and a browser measures the page before and after.

There are two jobs. Scripts do the first: put every size, colour and space onto one system. You do the second: composition, which needs judgement. **Do both.** After only the first, the page is tidy but still has the same template shape.

Scripts are in `scripts/` next to this file. They need Node 22+ and Chrome, Edge or Chromium. Nothing is installed from npm.

## 1. Measure and look
```bash
node scripts/audit.mjs page.html            # or a URL such as http://localhost:3000
```
Open `audit/1440.png` and `audit/390.png` and look at them. The score only counts what can be measured; the picture shows what matters.

## 2. Choose the system
Two choices shape everything, so make them on purpose:

- **Brand colour.** Use the one from the logo, the existing site or the owner. If there is none, ask, and suggest two or three that fit the subject. Never settle for violet because it was already there.
- **Mood.** `trust`, `modern`, `editorial`, `friendly`, `technical`, `luxury`, `bold`. `node scripts/system.mjs` shows the fonts and what each suits. Pick from the business, not from taste. Any Google pair works: `--fonts "Heading/Body"`.

If the page already scores about 78 or more, or the owner likes its fonts, it has a system. Keep its fonts with `--fonts` and fix the findings instead of replacing everything.

## 3. Apply it

| Project | Do this |
|---|---|
| HTML with its own CSS | `node scripts/unslop.mjs page.html --brand "#0b6e4f" --mood modern` |
| Tailwind, React, Vue, Next | Read `references/frameworks.md` |
| WordPress Elementor | Read `references/elementor.md` |
| A new page you are about to write | `node scripts/system.mjs --brand "#0b6e4f" --mood modern`, then write the page with the variables in `design-system/tokens.css` |

`unslop.mjs` writes `page.unslop.html` beside the original, which it never changes. Dark themes, a cream or tinted paper colour and a deliberate second colour are kept. It repairs text that fails contrast and checks that the words are the same. Exit code 1 means one of those two checks failed, so read the output.

## 4. Improve the composition
Look at `unslop-report/after-1440.png`, then read `references/layout.md` and make the changes the page needs. Put them in one style block or file after the tokens, using only the variables. Usual wins, in order of effect:

1. Show the actual product, place or result in the first screen instead of a coloured band with centred text.
2. Break the row of three equal cards: one item leads, the others support it.
3. Left-align headings and paragraphs; centre only short closing sections.
4. Keep one filled button per group. Make the others outlined.
5. Use the brand colour in two or three places, not as the background of every section.

Keep the owner's words, prices, links and form fields. Do not invent testimonials, numbers, logos or photos to fill a layout. If a section needs a picture you do not have, say so.

## 5. Prove it
```bash
node scripts/audit.mjs page.unslop.html --out after --against audit/audit.json
```
Look at both pictures again, desktop and phone. The goal is no contrast failures, no phone overflow and a page you would show a client. A high score on a dull page is not finished, and chasing the last points can make a page worse: leave a finding if the design has a reason for it, and say why.

Tell the owner: score before and after, the brand colour and fonts chosen and why, what changed in the layout, anything you removed, and where the new file is. Replace the original only when they say so.

## What the score does not mean
It measures consistency, readability and common default looks with rules in `scripts/audit.mjs`. It cannot judge taste, photos or whether the page sells. Do not present it as an official rating.
