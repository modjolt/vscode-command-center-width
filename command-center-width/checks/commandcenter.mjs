// Starts the built VS Code's own web server with a throwaway profile and opens a folder in headless Chrome, in a
// window 1600 pixels wide, with a long window title of fixed length (no machine-specific path in it). The check measures the command launcher in the title bar
// (the Command Center) and whether the window title inside it fits or is cut with an ellipsis.
//
//   node commandcenter.mjs stock   no setting: the launcher is 600 pixels wide, as before  (guard)
//   node commandcenter.mjs wide    "window.commandCenterWidth": 860: it is 860 pixels wide and the long title fits
//                                  (proof)
//   node commandcenter.mjs narrow  "window.commandCenterWidth": 300: it is 300 pixels wide  (proof)
//   node commandcenter.mjs live    the setting changed while the window is open, to 820 and back to 0: the width
//                                  follows each time  (proof)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const mode = process.argv[2];
if (!["stock", "wide", "narrow", "live"].includes(mode)) {
  console.error("usage: node commandcenter.mjs stock|wide|narrow|live");
  process.exit(2);
}
const app = process.cwd();
const main = path.join(app, "out/server-main.js");
if (!fs.existsSync(main)) {
  console.error("no built VS Code in " + app + " (run the build first)");
  process.exit(2);
}
const browser = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((c) => c && fs.existsSync(c));
if (!browser) {
  console.error("no Chrome/Chromium found; set CHROME");
  process.exit(2);
}

// inside the app's own ignored build folder: a short path, which the server needs for its sockets
fs.mkdirSync(path.join(app, ".build"), { recursive: true });
const dir = fs.mkdtempSync(path.join(app, ".build", "cc-"));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "cc-chrome-"));
const settings = path.join(dir, "data/data/Machine/settings.json");
// the folder and the shared settings beside it: in the temporary folder, outside the app
const root = fs.mkdtempSync(path.join(os.tmpdir(), "cc-ws-"));
const work = path.join(root, "work");
fs.mkdirSync(path.dirname(settings), { recursive: true });
fs.mkdirSync(work);
const json = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2)); };
const base = {
  "workbench.startupEditor": "none", "telemetry.telemetryLevel": "off", "extensions.autoCheckUpdates": false,
  "workbench.secondarySideBar.defaultVisibility": "hidden", "chat.disableAIFeatures": true, "git.enabled": false,
  "security.workspace.trust.enabled": false, "window.title": "cc ${activeEditorShort} - ~/projects/client-portal/services/billing/src/invoices/templates/monthly/2026-12/final/approved/customer-copies",
};
const MODE_SETTINGS = {
  stock: {},
  wide: { "window.commandCenterWidth": 860 },
  narrow: { "window.commandCenterWidth": 300 },
  live: {},
};
json(settings, { ...base, ...MODE_SETTINGS[mode] });
fs.writeFileSync(path.join(work, "readme.txt"), "hello\n");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let log = "";
const start = (command, args, env = {}) => {
  const child = spawn(command, args, { cwd: app, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  return child;
};
const server = start(process.execPath, [main, "--host", "127.0.0.1", "--port", "0", "--without-connection-token", "--accept-server-license-terms", "--disable-workspace-trust",
  "--server-data-dir", path.join(dir, "data"), "--telemetry-level", "off"], { NODE_ENV: "development", VSCODE_DEV: "1" });
// --no-sandbox: a browser cannot start its own sandbox inside the operating-system sandbox this check runs in
const chrome = start(browser, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking", "--disable-sync",
  "--window-size=1600,860", "--user-data-dir=" + profile, "--remote-debugging-port=0", "about:blank"]);
const end = async (code) => {
  for (const child of [chrome, server]) { try { child.kill("SIGKILL"); } catch {} }
  await sleep(1500);
  for (const d of [dir, profile, root]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 }); } catch {} }
  process.exit(code);
};
const fail = (message) => { console.error("FAIL: " + message); return end(1); };
const until = async (what, seconds, f) => {
  for (let i = 0; i < seconds * 4; i++) { const v = await f().catch(() => null); if (v) return v; await sleep(250); }
  console.error(log.slice(-1500));
  await fail(what);
};

const web = await until("the VS Code server did not start", 60, async () => /Extension host agent listening on (\d+)/.exec(log)?.[1]);
const port = await until("the browser did not start", 60, async () => /DevTools listening on ws:\/\/[^:]+:(\d+)/.exec(log)?.[1]);
const page = await until("no browser page", 30, async () => (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"));
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d.result ?? {}); waiting.delete(d.id); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
const file = "vscode-remote://127.0.0.1:" + web + path.join(work, "readme.txt");
await send("Page.enable");
await send("Page.navigate", { url: `http://127.0.0.1:${web}/?folder=${encodeURIComponent(work)}&payload=${encodeURIComponent(JSON.stringify([["openFile", file]]))}` });
await send("DOM.enable");
await send("CSS.enable");
const box = (selector) => js(`(() => { const e = ${selector}; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()`);
const mouse = async (type, x, y, button = "left", clickCount = 1) => send("Input.dispatchMouseEvent", { type, x, y, button, buttons: type === "mouseReleased" ? 0 : (button === "middle" ? 4 : 1), clickCount });
const click = async (b, { button = "left", count = 1 } = {}) => {
  const x = b.x + b.w / 2, y = b.y + b.h / 2;
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  for (let c = 1; c <= count; c++) { await mouse("mousePressed", x, y, button, c); await mouse("mouseReleased", x, y, button, c); }
};

const title = () => js("document.title");
// the launcher's width, and whether its label (the window title) fits without an ellipsis
const measure = () => js(`(() => {
  const c = document.querySelector(".part.titlebar .command-center .action-item.command-center-center");
  const l = c && c.querySelector(".search-label");
  if (!c || !l || !c.getBoundingClientRect().width) return null;
  // the label is centred in the launcher, which clips it: it fits when neither its text overflows nor its box
  // reaches past the launcher's edges
  const lr = l.getBoundingClientRect(), cr = c.getBoundingClientRect();
  const fits = l.scrollWidth <= l.clientWidth + 1 && lr.left >= cr.left - 1 && lr.right <= cr.right + 1;
  return { width: Math.round(cr.width), fits, title: l.textContent };
})()`);
const near = (w, want) => Math.abs(w - want) <= 3;
const widthIs = (what, want, seconds = 15) => until(what, seconds, async () => { const m = await measure(); return m && near(m.width, want) ? m : null; });

await until("the window did not open", 90, async () => (await title())?.includes("readme.txt"));
await sleep(2000);
const first = await until("the command launcher did not show in the title bar", 20, measure);

if (mode === "stock") {
  if (!near(first.width, 600)) await fail("without the setting the launcher should be 600 pixels wide: " + JSON.stringify(first));
  console.log(`OK stock: without the setting the launcher is ${first.width} pixels wide; the long title fits: ${first.fits}`);
  await end(0);
}
if (mode === "wide") {
  if (!near(first.width, 860)) await fail("with 860 the launcher should be 860 pixels wide: " + JSON.stringify(first));
  if (!first.fits) await fail("with 860 the long window title should fit: " + JSON.stringify(first));
  console.log(`OK wide: with 860 the launcher is ${first.width} pixels wide and the long title fits`);
  await end(0);
}
if (mode === "narrow") {
  if (!near(first.width, 300)) await fail("with 300 the launcher should be 300 pixels wide: " + JSON.stringify(first));
  console.log(`OK narrow: with 300 the launcher is ${first.width} pixels wide`);
  await end(0);
}
if (!near(first.width, 600)) await fail("before the setting the launcher should be 600 pixels wide: " + JSON.stringify(first));
json(settings, { ...base, "window.commandCenterWidth": 820 });
const wide = await widthIs("set to 820 while open, the launcher did not become 820 pixels wide", 820);
json(settings, { ...base, "window.commandCenterWidth": 0 });
const back = await widthIs("set back to 0, the launcher did not return to 600 pixels", 600);
console.log(`OK live: 600, then ${wide.width} after setting 820 while open, then ${back.width} after setting 0`);
await end(0);
