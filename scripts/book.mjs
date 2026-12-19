#!/usr/bin/env node
// Build the downloadable whole-book files from the built site:
//   _site/mack-wisdom.pdf   printed from /book/ with headless Chrome
//   _site/mack-wisdom.epub  for Kindle / Apple Books / e-readers
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import puppeteer from "puppeteer";
import epubPkg from "epub-gen-memory";
const epub = epubPkg.default ?? epubPkg; // CommonJS default-export interop
import { ROOT, loadChapters, formatDate } from "./lib/chapters.mjs";

const SITE = path.join(ROOT, "_site");
const PREFIX = process.env.PATH_PREFIX ?? "/mack-wisdom/";
const TITLE = "Words of Wisdom from Mattress Mack";
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };

// Serve _site under the same path prefix the live site uses, so every link resolves
function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (!p.startsWith(PREFIX)) { res.writeHead(404).end(); return; }
    p = path.join(SITE, p.slice(PREFIX.length));
    if (!p.startsWith(SITE)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
    if (!fs.existsSync(p)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

async function buildPdf() {
  const server = await serve();
  const { port } = server.address();
  const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}${PREFIX}book/`, { waitUntil: "networkidle0" });
    await page.evaluateHandle("document.fonts.ready");
    await page.pdf({
      path: path.join(SITE, "mack-wisdom.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
      outline: true,
      tagged: true,
    });
  } finally {
    await browser.close();
    server.close();
  }
}

async function buildEpub(chapters) {
  const content = chapters.map((c) => ({
    title: `${c.number}. ${c.title}`,
    content:
      `<p style="text-align:center;color:#a07a3f;font-size:.8em;letter-spacing:.15em">CHAPTER ${c.number} · ${formatDate(c.date).toUpperCase()}</p>` +
      (c.quote ? `<p style="text-align:center;font-style:italic;color:#a07a3f">“${c.quote.replace(/</g, "&lt;")}”</p><hr/>` : "") +
      c.html,
  }));
  const buf = await epub(
    {
      title: TITLE,
      author: "Jim “Mattress Mack” McIngvale",
      publisher: "Unofficial fan collection",
      description: "An unofficial collection of “From Mack” letters to Gallery Furniture customers.",
      lang: "en",
      tocTitle: "Contents",
      css: "body{font-family:Georgia,serif;line-height:1.6} blockquote{margin:1.2em 0;padding-left:1em;border-left:3px solid #a07a3f;font-style:italic} h1{color:#1c2b45}",
      verbose: false,
    },
    content
  );
  fs.writeFileSync(path.join(SITE, "mack-wisdom.epub"), buf);
}

const chapters = loadChapters();
if (!fs.existsSync(path.join(SITE, "book", "index.html"))) throw new Error("Run eleventy first: _site/book/ is missing");
await buildEpub(chapters);
await buildPdf();
const kb = (f) => Math.round(fs.statSync(path.join(SITE, f)).size / 1024);
console.log(`book: mack-wisdom.pdf (${kb("mack-wisdom.pdf")} KB), mack-wisdom.epub (${kb("mack-wisdom.epub")} KB), ${chapters.length} chapters`);
