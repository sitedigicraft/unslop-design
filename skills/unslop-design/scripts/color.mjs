// Colour maths: sRGB <-> OKLCH, WCAG contrast, CSS colour parsing. No packages.
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, gam = c => c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055;
export const toOklch = ([r, g, b]) => {
  const [R, G, B] = [r, g, b].map(v => lin(v / 255));
  const l = Math.cbrt(.4122214708 * R + .5363325363 * G + .0514459929 * B), m = Math.cbrt(.2119034982 * R + .6806995451 * G + .1073969566 * B), s = Math.cbrt(.0883024619 * R + .2817188376 * G + .6299787005 * B);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, bb = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return { l: L, c: Math.hypot(a, bb), h: (Math.atan2(bb, a) * 180 / Math.PI + 360) % 360 }; };
const raw = ({ l: L, c, h }) => { const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
// Out-of-gamut colours lose chroma, never hue or lightness.
export const toRgb = o => { let c = o.c; for (let i = 0; i < 60; i++) { const v = raw({ ...o, c }); if (v.every(x => x >= -.0005 && x <= 1.0005)) return v.map(x => Math.round(gam(Math.min(1, Math.max(0, x))) * 255)); c *= .95; } return raw({ ...o, c: 0 }).map(x => Math.round(gam(Math.min(1, Math.max(0, x))) * 255)); };
export const hex = rgb => "#" + rgb.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
const lum = rgb => { const [r, g, b] = rgb.map(v => lin(v / 255)); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const NAMES = { white: "#fff", black: "#000", red: "#f00", blue: "#00f", green: "#008000", purple: "#800080", violet: "#ee82ee", indigo: "#4b0082", gray: "#808080", grey: "#808080", orange: "#ffa500", pink: "#ffc0cb", yellow: "#ff0", navy: "#000080", teal: "#008080", silver: "#c0c0c0", whitesmoke: "#f5f5f5", gold: "#ffd700", crimson: "#dc143c", tomato: "#ff6347", coral: "#ff7f50", lavender: "#e6e6fa", slateblue: "#6a5acd", rebeccapurple: "#663399" };
/** CSS colour -> [r,g,b,a] or null */
export function parse(s) {
  s = s.trim().toLowerCase(); if (NAMES[s]) s = NAMES[s];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) { let x = m[1]; if (x.length < 5) x = [...x].map(c => c + c).join(""); if (x.length !== 6 && x.length !== 8) return null; const n = x.match(/../g).map(v => parseInt(v, 16)); return [n[0], n[1], n[2], n.length > 3 ? n[3] / 255 : 1]; }
  m = s.match(/^(rgb|hsl)a?\(([^)]+)\)$/); if (!m) return null;
  const p = m[2].split(/[\s,\/]+/).filter(Boolean), num = (v, k) => v.endsWith("%") ? parseFloat(v) / 100 * k : parseFloat(v), a = p[3] === undefined ? 1 : num(p[3], 1);
  if (p.slice(0, 3).some(v => isNaN(parseFloat(v)))) return null;
  if (m[1] === "rgb") return [num(p[0], 255), num(p[1], 255), num(p[2], 255), a];
  const H = parseFloat(p[0]), S = parseFloat(p[1]) / 100, L = parseFloat(p[2]) / 100, f = n => { const k = (n + H / 30) % 12; return 255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4), a]; }
export const COLOR_RE = /#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)|(?<![\w-])(?:white|black|red|blue|green|purple|violet|indigo|gr[ae]y|orange|pink|yellow|navy|teal|silver|whitesmoke|gold|crimson|tomato|coral|lavender|slateblue|rebeccapurple)(?![\w-])/gi;
/** The violet-to-pink-and-indigo band that generated pages fall back on */
export const isSlopHue = o => o.c > .09 && o.h > 268 && o.h < 335;
