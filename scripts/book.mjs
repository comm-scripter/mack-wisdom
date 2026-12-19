#!/usr/bin/env node
// Build the downloadable whole-book files from the built site, per language:
//   _site/mack-wisdom[-<lang>].pdf   printed from /[<lang>/]book/ with headless Chrome
//   _site/mack-wisdom[-<lang>].epub  for Kindle / Apple Books / e-readers
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import puppeteer from "puppeteer";
import epubPkg from "epub-gen-memory";
const epub = epubPkg.default ?? epubPkg; // CommonJS default-export interop
import { ROOT, loadChapters, formatDate } from "./lib/chapters.mjs";
import { DEFAULT_LANG, LANG_CODES, strings } from "./lib/i18n.mjs";

const SITE = path.join(ROOT, "_site");
const PREFIX = process.env.PATH_PREFIX ?? "/mack-wisdom/";
const baseName = (lang) => (lang === DEFAULT_LANG ? "mack-wisdom" : `mack-wisdom-${lang}`);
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

async function buildPdf(lang) {
  const server = await serve();
  const { port } = server.address();
  const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  try {
    const page = await browser.newPage();
    const book = `${strings(lang).prefix}/book/`.slice(1); // "book/" or "es/book/"
    await page.goto(`http://127.0.0.1:${port}${PREFIX}${book}`, { waitUntil: "networkidle0" });
    await page.evaluateHandle("document.fonts.ready");
    await page.pdf({
      path: path.join(SITE, `${baseName(lang)}.pdf`),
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

async function buildEpub(chapters, lang) {
  const t = strings(lang);
  const content = chapters.map((c) => ({
    title: `${c.number}. ${c.title}`,
    content:
      `<p style="text-align:center;color:#a07a3f;font-size:.8em;letter-spacing:.15em">${t.chapter.toUpperCase()} ${c.number} · ${formatDate(c.date, lang).toUpperCase()}</p>` +
      (c.quote ? `<p style="text-align:center;font-style:italic;color:#a07a3f">“${c.quote.replace(/</g, "&lt;")}”</p><hr/>` : "") +
      c.html,
  }));
  const buf = await epub(
    {
      title: t.title,
      author: "Jim “Mattress Mack” McIngvale",
      publisher: t.epubPublisher,
      description: t.epubDescription,
      lang,
      tocTitle: t.contents,
      css: "body{font-family:Georgia,serif;line-height:1.6} blockquote{margin:1.2em 0;padding-left:1em;border-left:3px solid #a07a3f;font-style:italic} h1{color:#1c2b45}",
      verbose: false,
    },
    content
  );
  fs.writeFileSync(path.join(SITE, `${baseName(lang)}.epub`), buf);
}

if (!fs.existsSync(path.join(SITE, "book", "index.html"))) throw new Error("Run eleventy first: _site/book/ is missing");
const kb = (f) => Math.round(fs.statSync(path.join(SITE, f)).size / 1024);
for (const lang of LANG_CODES) {
  const chapters = loadChapters({ lang });
  await buildEpub(chapters, lang);
  await buildPdf(lang);
  const n = baseName(lang);
  console.log(`book (${lang}): ${n}.pdf (${kb(`${n}.pdf`)} KB), ${n}.epub (${kb(`${n}.epub`)} KB), ${chapters.length} chapters`);
}
