// Minimal Chrome DevTools client. No npm packages: needs Node 22+ and a local Chrome, Edge or Chromium.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CANDIDATES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const toUrl = s => /^(https?|file):/i.test(s) ? s : pathToFileURL(resolve(s)).href;

export async function launch() {
  if (typeof WebSocket === "undefined") throw new Error("Node 22 or newer is required (this is " + process.version + ").");
  const bin = CANDIDATES.find(p => p && existsSync(p));
  if (!bin) throw new Error("No Chrome, Edge or Chromium found. Set CHROME_PATH to the browser binary.");
  const profile = mkdtempSync(join(tmpdir(), "unslop-"));
  const proc = spawn(bin, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars",
    "--no-first-run", "--disable-gpu", "--mute-audio", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((ok, no) => {
    let buf = ""; const timer = setTimeout(() => no(new Error("Chrome did not start within 20 s")), 20000);
    proc.stderr.on("data", d => { buf += d; const m = buf.match(/127\.0\.0\.1:(\d+)/); if (m) { clearTimeout(timer); ok(+m[1]); } });
    proc.on("exit", c => no(new Error("Chrome exited early (" + c + ")")));
  });
  const close = async () => { proc.removeAllListeners("exit"); const gone = new Promise(r => proc.on("exit", r)); proc.kill(); await Promise.race([gone, sleep(3000)]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 3 }); } catch {} };
  const newPage = async () => {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0; const pending = new Map(), handlers = {}, errors = [];
    ws.onmessage = e => { const m = JSON.parse(e.data);
      if (m.id) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); }
      else (handlers[m.method] || []).forEach(f => f(m.params)); };
    const send = (method, params = {}) => new Promise((ok, no) => { pending.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
    const on = (ev, f) => (handlers[ev] ||= []).push(f);
    await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable"); await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    on("Runtime.exceptionThrown", p => errors.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split("\n")[0]));
    const evaluate = async (fn, ...args) => {
      const expression = typeof fn === "string" ? fn : `(${fn})(${args.map(a => JSON.stringify(a)).join(",")})`;
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value; };
    const viewport = async (width, height) => { await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }); await sleep(250); };
    const goto = async src => {
      const loaded = new Promise(r => on("Page.loadEventFired", r));
      const nav = await send("Page.navigate", { url: toUrl(src) }); if (nav.errorText) throw new Error(`Cannot open ${src}: ${nav.errorText}`);
      await Promise.race([loaded, sleep(20000)]); await settle(); };
    // Walk the page once so lazy images load and scroll-reveal sections become visible, then stop motion.
    const settle = () => evaluate(async () => {
      await document.fonts.ready;
      for (let y = 0; y < document.documentElement.scrollHeight && y < 40000; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)); }
      scrollTo(0, 0);
      await Promise.race([Promise.all([...document.images].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 5000))]);
      await new Promise(r => setTimeout(r, 350));
      for (const i of document.images) i.loading = "eager"; // lazy images would be blank in the measurements
      await Promise.race([Promise.all([...document.images].map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 8000))]);
      // Scroll-reveal scripts may still hide sections. Show anything in normal flow that holds text or images.
      for (const e of document.querySelectorAll("body *")) { const s = getComputedStyle(e); if (+s.opacity > .05 || /absolute|fixed/.test(s.position) || e.getAttribute("aria-hidden") === "true" || !e.offsetHeight || !(e.textContent.trim() || e.querySelector("img") || e.tagName === "IMG")) continue; e.style.setProperty("opacity", "1", "important"); e.style.setProperty("transform", "none", "important"); }
      document.getAnimations().forEach(a => { try { a.finish(); } catch { a.cancel(); } });
      const s = document.createElement("style"); s.dataset.h2e = "1"; s.textContent = "*,*::before,*::after{transition:none!important;caret-color:transparent!important}"; document.head.append(s);
    });
    const screenshot = async () => {
      const h = await evaluate(() => Math.ceil(document.documentElement.scrollHeight)); const { cssLayoutViewport: v } = await send("Page.getLayoutMetrics");
      return Buffer.from((await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: v.clientWidth, height: Math.min(h, 16000), scale: 1 } })).data, "base64"); };
    return { send, on, evaluate, viewport, goto, settle, screenshot, errors, close: () => ws.close() };
  };
  return { newPage, close };
}
