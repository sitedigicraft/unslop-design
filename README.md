# Unslop Design: fix AI-looking web design with Claude

A free Claude skill that takes a generic, AI-made page and gives it a real design system: one type scale, a global colour scheme, consistent spacing and readable contrast. It works on HTML, Tailwind, React and **WordPress Elementor**, and it measures the page before and after.

![The same page before and after: a purple gradient template, and a clean green design that shows the product](media/before-after.jpg)

Left: a typical generated landing page, score 6 of 100. Right: after both steps, score 99. The copy is the same, apart from two small section labels that were removed and a sample rota that was added. Open [before.html](examples/saas/before.html) and [after.html](examples/saas/after.html) to compare.

**Step-by-step guide:** [How to fix a website that looks AI-made](https://sitedigicraft.com/blog/fix-ai-slop-web-design)

## Install

In Claude Code:
```
/plugin marketplace add sitedigicraft/unslop-design
/plugin install unslop-design@sitedigicraft-unslop-design
```
Then ask: *"Unslop this page, our brand colour is #0b6e4f"* or *"This Elementor page looks AI-made, give it proper typography and global colours."*

You need Node 22+ and Chrome, Edge or Chromium. Elementor pages also need WP-CLI. There are no npm packages.

## What it does

| | |
|---|---|
| **Typography** | Nine sizes on one ratio, fluid from phone to desktop, with line height and tracking for each. Seven font moods, or your own pair |
| **Global colours** | Built from your brand colour: text, surfaces, borders, buttons, links, status colours, light and dark. 30 pairs checked against WCAG AA |
| **Spacing** | Padding, margins, gaps, radii and shadows on one scale |
| **Default looks** | Removes violet gradients, gradient text, glows, emoji icons, side stripes, hover jumps and endless animation |
| **Layout** | Claude then fixes the composition: a real first screen, one lead item, clear buttons |
| **Proof** | Scores the page, lists what is left, saves screenshots and checks that your words did not change |

It keeps what already works: dark themes, a cream background, a second brand colour.

## Measured results

These are our own test pages, and the score uses this skill's own rules (see `audit.mjs`). It is a checklist, not an industry rating.

| Page | Before | Script only | Contrast failures |
|---|---|---|---|
| SaaS template in HTML | 6 | 91 (99 after the layout step) | 19 to 0 |
| The same template built in Elementor 4.4.6 | 6 | 87 | 21 to 0 |
| Dark developer page | 64 | 98 | 5 to 0 |
| Tailwind 4 page | 71 | 96 | 2 left to fix by hand |
| A page that was already decent | 80 | 99 | 1 to 0 |

![An Elementor page before and after, now using Global Colors and Global Fonts](media/elementor-before-after.jpg)

## Limits

- The script fixes consistency. Good composition still needs Claude's second step and your eye.
- It cannot supply photos, and it does not invent reviews or numbers.
- Tailwind class lists built in code (`cn`, `cva`, template strings) are counted, not changed.
- Elementor globals affect the whole site. Use the dry run, keep the backup, and try it on staging first.
- Stylesheets on other domains are not rewritten.

## Questions

**What is AI slop in web design?** The look you get when nobody chose anything: violet gradients, three equal cards, emoji icons, ten almost-equal font sizes.

**Will it change my text?** The script does not. It compares the words before and after and stops with a warning if they differ.

**Can I undo it?** Your HTML file is never changed; a new file is written next to it. Elementor pages and settings are backed up, and one command restores them.

**Does it write better copy?** No, this skill is for design only.

## More from us

[HTML to Elementor](https://github.com/sitedigicraft/html-to-elementor) · [WordPress hacked site cleanup](https://github.com/sitedigicraft/wordpress-hacked-site-cleanup) · [Urdu and Hindi video maker](https://github.com/sitedigicraft/urdu-hindi-video-maker)

Made by [SiteDigiCraft](https://sitedigicraft.com). MIT licence. Not affiliated with Anthropic, Elementor, WordPress or Tailwind.
