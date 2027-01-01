// Runs inside the page. Reads what the browser actually painted, so Tailwind, React and plain CSS are all measured the same way.
() => {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > .05; };
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), cache = {};
  const rgba = c => { if (cache[c]) return cache[c]; cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return cache[c] = [d[0], d[1], d[2], d[3] / 255]; };
  const over = (t, b) => [0, 1, 2].map(i => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
  const COL = /rgba?\([^)]+\)|oklch\([^)]+\)|oklab\([^)]+\)|color\([^)]+\)/g;
  // Every background a text can sit on. A gradient gives one candidate per stop; a photo gives none.
  const behind = e => { const stack = []; let photo = false;
    for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n), g = s.backgroundImage, clip = (s.backgroundClip || s.webkitBackgroundClip) === "text";
      if (!clip && /url\(/.test(g)) { photo = true; break; }
      if (!clip && /gradient/.test(g)) { const c = (g.match(COL) || []).map(rgba); stack.push(c.length ? c : [[0, 0, 0, 0]]); if (c.length && c.every(x => x[3] > .98)) break; }
      const b = rgba(s.backgroundColor); if (b[3] > 0) { stack.push([b]); if (b[3] > .98) break; } }
    if (photo) return null; let out = [[255, 255, 255, 1]]; for (const layer of stack.reverse()) out = layer.flatMap(l => out.map(b => over(l, b))).slice(0, 12); return out; };
  const path = e => { const one = n => n.tagName.toLowerCase() + [...n.classList].filter(c => /^[\w-]+$/.test(c)).slice(0, 2).map(c => "." + c).join(""); const p = []; for (let n = e; n && n !== document.documentElement && p.length < 3; n = n.parentElement) { if (n.id && /^[A-Za-z][\w-]*$/.test(n.id)) { p.unshift("#" + n.id); break; } p.unshift(one(n)); } return p.join(" > "); };
  const own = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(" ").trim();
  const icon = s => /material|awesome|icon|glyph|dashicon/i.test(s), EMO = /\p{Extended_Pictographic}/u, all = [...document.body.querySelectorAll("*")].filter(e => !e.closest("svg,script,style,noscript,template") && vis(e));
  const text = [], boxes = [], pads = {}, emoji = [], motion = [], W = innerWidth;
  for (const e of all) { const s = getComputedStyle(e), r = e.getBoundingClientRect(), t = own(e), tag = e.tagName.toLowerCase();
    if (t && !icon(s.fontFamily)) {
      const clip = (s.backgroundClip === "text" || s.webkitBackgroundClip === "text") && rgba(s.webkitTextFillColor)[3] < .2 || s.backgroundClip === "text" && rgba(s.color)[3] < .2, only = t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\s]/gu, "") === "";
      if (EMO.test(t) && !/^[©®™]/.test(t)) emoji.push({ text: t.slice(0, 20), only, at: path(e) });
      if (!only) text.push({ t: t.slice(0, 60), n: t.length, tag, at: path(e), size: +parseFloat(s.fontSize).toFixed(1), fam: s.fontFamily.split(",")[0].replace(/["']/g, "").trim(), w: s.fontWeight, lh: parseFloat(s.lineHeight) / parseFloat(s.fontSize) || 0, color: rgba(s.color), bg: clip ? null : behind(e), clip, upper: s.textTransform === "uppercase", ls: parseFloat(s.letterSpacing) || 0, align: s.textAlign, lines: Math.round(r.height / (parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.3)), width: r.width, inl: s.display === "inline", disabled: !!e.closest("[disabled],[aria-disabled=true]"), inlineStyle: !!e.style.color });
    }
    const b = rgba(s.backgroundColor), rad = [s.borderTopLeftRadius, s.borderBottomRightRadius].map(parseFloat), bw = ["Top", "Right", "Bottom", "Left"].map(k => s[`border${k}Style`] === "none" ? 0 : parseFloat(s[`border${k}Width`])), grad = /gradient/.test(s.backgroundImage) && !/url\(/.test(s.backgroundImage);
    const box = { tag, at: path(e), w: r.width, h: r.height };
    if (e.matches("a,button,input[type=submit],[role=button]") && b[3] > .9 && !/url|gradient/.test(s.backgroundImage) && r.height > 24) { const u = e.parentElement && behind(e.parentElement); if (u) box.under = u; }
    if (b[3] > .05 || grad || s.boxShadow !== "none" || bw.some(x => x)) { box.bg = b; box.area = r.width * r.height;
      if (grad) box.grad = (s.backgroundImage.match(COL) || []).map(rgba); if (Math.max(...rad) > 0) box.radius = s.borderTopLeftRadius.includes("%") ? "%" : Math.min(Math.max(...rad), 999); if (s.boxShadow !== "none") box.shadow = s.boxShadow; if (bw.some(x => x)) { box.border = bw; box.bc = rgba(s[bw[3] > bw[0] ? "borderLeftColor" : "borderTopColor"]); } boxes.push(box); }
    if (!["html", "body"].includes(tag)) for (const k of ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "marginTop", "marginBottom", "rowGap", "columnGap"]) { const v = parseFloat(s[k]); if (v > 2 && !(k.startsWith("margin") && /^(p|h\d|ul|ol|li|figure|blockquote)$/.test(tag) && !v)) pads[+v.toFixed(1)] = (pads[+v.toFixed(1)] || 0) + 1; }
    if (s.animationName !== "none" && /infinite/.test(s.animationIterationCount) && !/spin|load|rotate/i.test(s.animationName)) motion.push({ at: path(e), name: s.animationName }); }
  let lift = 0; const rules = l => { for (const r of l) { if (r.cssRules && r.type !== 1) rules(r.cssRules); else if (/:hover/.test(r.selectorText || "") && /translateY\(-|translate\([^,]+,\s*-|scale\(1\.|scale3d/.test(r.style.transform + r.style.scale + r.style.translate)) lift++; } };
  for (const s of document.styleSheets) { try { rules(s.cssRules); } catch {} }
  const heads = all.filter(e => /^H[1-6]$/.test(e.tagName)).map(e => ({ l: +e.tagName[1], t: e.textContent.trim().slice(0, 50) }));
  const taps = all.filter(e => e.matches("a,button,input,select,textarea,[role=button]") && getComputedStyle(e).display !== "inline" && !["hidden", "checkbox", "radio"].includes(e.type)).map(e => { const r = e.getBoundingClientRect(); return { at: path(e), w: r.width, h: r.height }; }).filter(t => t.h < 24 || t.w < 24);
  return { width: W, overflow: document.documentElement.scrollWidth - W, text, boxes, pads, emoji, motion, lift, heads, taps, title: document.title, words: document.body.innerText.trim().replace(/\s+/g, " ") };
}
