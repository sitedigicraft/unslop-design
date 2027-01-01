#!/usr/bin/env node
// Build one design system: type scale, colour roles, spacing, radius, shadow.
// node system.mjs --brand "#0f5c5c" [--accent "#f4c27a"] [--mood trust] [--fonts "Heading/Body"] [--urdu] [--out design-system]
import { mkdirSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
import { toOklch, toRgb, hex, contrast, parse } from "./color.mjs";
// heading font, body font, desktop type ratio, radius (px), heading weight, tracking
export const MOODS = {
  trust:     ["Source Serif 4", "Source Sans 3", 1.25, [4, 8, 12], 600, -.015, "clinics, law, finance, schools"],
  modern:    ["Hanken Grotesk", "Hanken Grotesk", 1.25, [6, 10, 16], 700, -.025, "software, agencies, services"],
  editorial: ["Newsreader", "Public Sans", 1.333, [0, 2, 4], 500, -.02, "magazines, portfolios, studios"],
  friendly:  ["Bricolage Grotesque", "Figtree", 1.25, [8, 14, 22], 700, -.02, "food, kids, local shops, apps"],
  technical: ["IBM Plex Sans", "IBM Plex Sans", 1.2, [2, 4, 6], 600, -.015, "developer tools, data, industry"],
  luxury:    ["Cormorant Garamond", "Jost", 1.333, [0, 0, 2], 500, -.01, "jewellery, hotels, fashion, property"],
  bold:      ["Archivo", "Archivo", 1.333, [2, 4, 8], 800, -.03, "sport, events, food delivery, streetwear"],
};
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950], LIGHT = [.978, .95, .9, .835, .74, .645, .555, .47, .39, .31, .215];
const ramp = (h, c, curve = true) => Object.fromEntries(STEPS.map((s, i) => [s, hex(toRgb({ l: LIGHT[i], c: c * (curve ? [.12, .24, .45, .68, .9, 1, 1, .95, .82, .68, .5][i] : 1), h }))]));
const rgb = h => parse(h).slice(0, 3);
/** Move lightness until the pair reaches the ratio */
const until = (o, bg, min, dir) => { let x = { ...o }; for (let i = 0; i < 90 && contrast(toRgb(x), rgb(bg)) < min; i++) x = { ...x, l: Math.min(.99, Math.max(.05, x.l + dir * .01)) }; return hex(toRgb(x)); };

export function build({ brand, accent, mood = "modern", fonts, urdu, paper, theme = "light" }) {
  const M = MOODS[mood]; if (!M) throw new Error(`Unknown mood "${mood}". Use one of: ${Object.keys(MOODS).join(", ")}`);
  const B = parse(brand || ""); if (!B) throw new Error("Give a brand colour, for example --brand \"#0f5c5c\"");
  const [hf, bf] = fonts ? [fonts.split("/")[0].trim(), (fonts.split("/")[1] || fonts.split("/")[0]).trim()] : M, b = toOklch(B), grey = b.c < .03;
  const br = ramp(b.h, Math.max(b.c, grey ? 0 : .07)), n = ramp(paper ? paper.h : b.h, paper ? Math.min(.022, paper.c) : grey ? 0 : .012, false), bhex = hex(B);
  const on = c => contrast(rgb("#ffffff"), rgb(c)) >= 4.5 ? "#ffffff" : contrast(rgb(n[950]), rgb(c)) >= 4.5 ? n[950] : null;
  const primary = on(bhex) ? bhex : until(b, "#ffffff", 4.5, -1), ac = accent ? hex(parse(accent)) : br[300], P = toOklch(rgb(primary));
  const light = { bg: n[50], surface: "#ffffff", "surface-2": n[100], text: n[950], "text-muted": n[700], border: n[200], "border-strong": until(toOklch(rgb(n[500])), n[50], 3, -1),
    primary, "primary-hover": hex(toRgb({ ...P, l: P.l > .45 ? P.l - .07 : P.l + .08 })), "on-primary": on(primary), "primary-soft": br[100], "on-primary-soft": until(toOklch(rgb(br[800])), br[100], 7, -1), link: until(b, n[50], 4.5, -1), accent: ac, "on-accent": on(ac) || n[950],
    inverse: br[950], "on-inverse": n[50], success: "#1a7441", warning: "#8f5a00", danger: "#b3261e" };
  if (on(light["primary-hover"]) !== light["on-primary"]) light["primary-hover"] = hex(toRgb({ ...P, l: light["on-primary"] === "#ffffff" ? P.l - .07 : P.l + .06 }));
  const dp = until({ ...b, l: Math.max(b.l, .72) }, n[950], 6, 1);
  const dark = { bg: hex(toRgb({ l: .165, c: grey ? 0 : .012, h: b.h })), surface: n[950], "surface-2": hex(toRgb({ l: .27, c: grey ? 0 : .014, h: b.h })), text: n[100], "text-muted": n[400], border: hex(toRgb({ l: .33, c: .012 * !grey, h: b.h })), "border-strong": n[500],
    primary: dp, "primary-hover": hex(toRgb({ ...toOklch(rgb(dp)), l: Math.min(.95, toOklch(rgb(dp)).l + .06) })), "on-primary": n[950], "primary-soft": br[900], "on-primary-soft": br[100], link: dp, accent: ac, "on-accent": on(ac) || n[950],
    inverse: n[100], "on-inverse": n[950], success: "#6fce94", warning: "#e9b44c", danger: "#ff9a91" };
  const pairs = t => [["text", "bg", 7], ["text", "surface", 7], ["text-muted", "bg", 4.5], ["text-muted", "surface", 4.5], ["text-muted", "surface-2", 4.5], ["on-primary", "primary", 4.5], ["on-primary", "primary-hover", 4.5], ["on-primary-soft", "primary-soft", 4.5], ["link", "bg", 4.5], ["on-accent", "accent", 4.5], ["on-inverse", "inverse", 7], ["border-strong", "bg", 3], ["danger", "surface", 4.5], ["success", "surface", 4.5], ["warning", "surface", 4.5]].map(([f, g, min]) => ({ pair: `${f} on ${g}`, ratio: +contrast(rgb(t[f]), rgb(t[g])).toFixed(2), min }));
  // Type: 1.2 on phones, the mood's ratio on desktop, fluid between 390 and 1440 px.
  const px = (lo, hi) => { const s = (hi - lo) / (1440 - 390), i = lo - s * 390; return lo === hi ? `${+(lo / 16).toFixed(4)}rem` : `clamp(${+(lo / 16).toFixed(4)}rem, ${+(i / 16).toFixed(4)}rem + ${+(s * 100).toFixed(3)}vw, ${+(hi / 16).toFixed(4)}rem)`; };
  const R = M[2], type = [["xs", 13, 13, 1.45, 0], ["sm", 14.5, 15, 1.5, 0], ["base", 16, 17, 1.6, 0], ["lg", 18, 17 * R ** .6, 1.5, 0]];
  [["xl", 1], ["2xl", 2], ["3xl", 3], ["4xl", 4], ["5xl", 5]].forEach(([k, e]) => type.push([k, Math.round(16 * 1.2 ** e * 2) / 2, Math.round(17 * R ** e * 2) / 2, [1.35, 1.25, 1.18, 1.1, 1.05][e - 1], +(M[5] * [.4, .6, .8, 1, 1.15][e - 1]).toFixed(4)]));
  return { mood, theme, brand: bhex, heading: hf, body: bf, weight: M[4], brandRamp: br, neutral: n, light, dark, checks: { light: pairs(light), dark: pairs(dark) }, urdu: !!urdu,
    type: type.map(([name, lo, hi, lh, ls]) => ({ name, mobile: lo, desktop: +hi.toFixed(1), size: px(lo, +hi.toFixed(1)), lh, ls })),
    space: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128], radius: { sm: M[3][0], md: M[3][1], lg: M[3][2], full: 999 } }; }

export const fontsUrl = s => "https://fonts.googleapis.com/css2?" + [...new Set([s.heading, s.body])].map(f => `family=${f.replace(/ /g, "+")}:wght@${[...new Set([400, 600, ...(f === s.heading ? [s.weight] : [])])].sort().join(";")}`).join("&") + (s.urdu ? "&family=Noto+Nastaliq+Urdu:wght@400;700" : "") + "&display=swap";
const serif = f => /serif|news|garamond|lora|merri|playfair|fraunces|spectral|georgia/i.test(f) && !/sans/i.test(f) ? "Georgia, serif" : "system-ui, sans-serif";
const block = (sel, o) => `${sel} {\n${Object.entries(o).map(([k, v]) => `  --${k}: ${v};`).join("\n")}\n}\n`;
export function css(s, { base = true } = {}) {
  const t = { "font-heading": `"${s.heading}", ${serif(s.heading)}`, "font-body": `"${s.body}", ${serif(s.body)}`, "weight-heading": s.weight, "weight-strong": 600 };
  s.type.forEach(x => { t[`text-${x.name}`] = x.size; t[`lh-${x.name}`] = x.lh; t[`ls-${x.name}`] = x.ls ? x.ls + "em" : "0"; });
  s.space.forEach(v => t[`space-${v}`] = v / 16 + "rem"); t["space-section"] = "clamp(3.5rem, 2.2rem + 5.2vw, 7rem)"; t.container = "72rem"; t.measure = "66ch";
  Object.entries(s.radius).forEach(([k, v]) => t[`radius-${k}`] = v + "px");
  const ink = parse(s.neutral[950]).slice(0, 3).join(" "); t["shadow-1"] = `0 1px 2px rgb(${ink} / .08)`; t["shadow-2"] = `0 2px 4px rgb(${ink} / .06), 0 12px 28px rgb(${ink} / .1)`;
  Object.entries(s.brandRamp).forEach(([k, v]) => t[`brand-${k}`] = v); Object.entries(s.neutral).forEach(([k, v]) => t[`neutral-${k}`] = v);
  const H = ["4xl", "3xl", "2xl", "xl", "lg", "base"];
  return `/* Design tokens. Change a value here and the whole site follows. Mood: ${s.mood}, brand: ${s.brand} */\n` + block(":root", { ...t, ...(s.theme === "dark" ? s.dark : s.light) }) + (s.theme === "dark" ? "" : `/* Dark theme: add data-theme="dark" to <html> */\n` + block('[data-theme="dark"]', s.dark)) + (base ? `
/* Base rules have zero specificity, so any rule of your own wins. */
:where(body) { font-family: var(--font-body); font-size: var(--text-base); line-height: var(--lh-base); color: var(--text); background: var(--bg); -webkit-font-smoothing: antialiased; }
:where(h1, h2, h3, h4, h5, h6) { font-family: var(--font-heading); font-weight: var(--weight-heading); text-wrap: balance; }
${H.map((k, i) => `:where(h${i + 1}) { font-size: var(--text-${k}); line-height: var(--lh-${k}); letter-spacing: var(--ls-${k}); }`).join("\n")}
:where(button, input, select, textarea) { font: inherit; }
:where(p, li) { text-wrap: pretty; }
:where(article, .prose) :where(p, ul, ol) { max-width: var(--measure); }
:where(a, button, input, select, textarea, summary):focus-visible { outline: 3px solid var(--link); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
${s.urdu ? ':where([lang="ur"], .urdu) { font-family: "Noto Nastaliq Urdu", serif; line-height: 2.1; letter-spacing: 0; direction: rtl; }\n' : ""}` : ""); }
/** Tailwind v4 theme. Remaps the default purple, blue and grey ramps too, so existing classes change colour. */
export function tailwind(s) {
  const fam = ["indigo", "violet", "purple", "fuchsia", "pink", "blue", "sky", "cyan"], g = ["slate", "gray", "zinc", "neutral", "stone"], o = ["@theme {", `  --font-sans: "${s.body}", ${serif(s.body)};`, `  --font-heading: "${s.heading}", ${serif(s.heading)};`];
  for (const k of STEPS) { o.push(`  --color-brand-${k}: ${s.brandRamp[k]};`); fam.forEach(f => o.push(`  --color-${f}-${k}: ${s.brandRamp[k]};`)); g.forEach(f => o.push(`  --color-${f}-${k}: ${s.neutral[k]};`)); }
  s.type.forEach(t => o.push(`  --text-${t.name}: ${t.size};`, `  --text-${t.name}--line-height: ${t.lh};`)); ["6xl", "7xl", "8xl", "9xl"].forEach(k => o.push(`  --text-${k}: ${s.type.at(-1).size};`, `  --text-${k}--line-height: 1.05;`));
  Object.entries({ sm: "sm", md: "sm", lg: "md", xl: "md", "2xl": "lg", "3xl": "lg" }).forEach(([k, v]) => o.push(`  --radius-${k}: ${s.radius[v]}px;`)); return o.join("\n") + "\n}\n@layer base { h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); text-wrap: balance; } }\n"; }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = k => { const i = a.indexOf("--" + k); return i < 0 ? undefined : a[i + 1]; };
  if (!a.length || a.includes("--help")) { console.log("node system.mjs --brand \"#0f5c5c\" [--accent \"#f4c27a\"] [--mood name] [--fonts \"Heading/Body\"] [--urdu] [--dark] [--out design-system]\n\nMoods:"); for (const [k, v] of Object.entries(MOODS)) console.log(`  ${k.padEnd(10)} ${v[0]} + ${v[1]}  (${v[6]})`); process.exit(0); }
  try { const s = build({ brand: opt("brand"), accent: opt("accent"), mood: opt("mood"), fonts: opt("fonts"), urdu: a.includes("--urdu"), theme: a.includes("--dark") ? "dark" : "light" }), out = opt("out") || "design-system"; mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "tokens.css"), css(s)); writeFileSync(join(out, "system.json"), JSON.stringify({ ...s, fontsUrl: fontsUrl(s) }, null, 1)); writeFileSync(join(out, "tailwind-theme.css"), tailwind(s));
    const bad = [...s.checks.light, ...s.checks.dark].filter(c => c.ratio < c.min);
    console.log(`${s.heading} + ${s.body}, brand ${s.brand}, primary ${s.light.primary}\nSizes (phone > desktop): ${s.type.map(t => `${t.name} ${t.mobile}>${t.desktop}`).join(", ")}\nContrast: ${s.checks.light.length + s.checks.dark.length - bad.length} of ${s.checks.light.length + s.checks.dark.length} pairs pass WCAG AA`); bad.forEach(c => console.log(`  ! ${c.pair}: ${c.ratio}, needs ${c.min}`)); console.log(`Written: ${out}/tokens.css, tailwind-theme.css, system.json`); process.exit(bad.length ? 1 : 0);
  } catch (e) { console.error(e.message); process.exit(2); } }
