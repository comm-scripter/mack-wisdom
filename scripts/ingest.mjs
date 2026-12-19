#!/usr/bin/env node
// Turn saved "From Mack" emails (.eml or .html) into draft chapters.
//
//   npm run ingest               # every new email in Letters/ and inbox/
//   npm run ingest -- --force    # re-create chapters that already exist
//   npm run ingest -- path/to/one.eml
//
// Privacy: only the subject, the date and the preview line are read from the
// email. Addresses, headers and tracking links are never copied, and the
// tracking host (link.galleryfurniture.com) is never contacted: it encodes the
// recipient's address in its URLs.
import fs from "node:fs";
import path from "node:path";
import { simpleParser } from "mailparser";
import sharp from "sharp";
import { createWorker } from "tesseract.js";
import { ROOT, CHAPTERS_DIR, slugify } from "./lib/chapters.mjs";

const INBOXES = ["Letters", "inbox"].map((d) => path.join(ROOT, d));
const IMG_DIR = path.join(CHAPTERS_DIR, "img");
const BLOCKED_HOSTS = [/(^|\.)link\.galleryfurniture\.com$/i];
const SKIP_ALT = /store location|locations|facebook|twitter|instagram|youtube|tiktok|gallery furniture$/i;
const INVISIBLE = /[\u200b-\u200f\u034f\u00ad\u009d\u2060\ufeff]/g;
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.]+/g;

const args = process.argv.slice(2);
const force = args.includes("--force");
const explicit = args.filter((a) => !a.startsWith("--"));

function cleanSubject(s = "") {
  return s.replace(INVISIBLE, "").replace(/^\s*(fw|fwd|re):\s*/i, "").replace(/^\s*from mack:\s*/i, "").trim().replace(/(?<!\.)\.$/, ""); // drop a lone trailing period
}

function localDate(d) {
  // Gallery Furniture is in Houston: date the chapter by Central time.
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return parts; // YYYY-MM-DD
}

function decodeEntities(s) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&#8217;/g, "’").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
}

function imgTags(html) {
  return [...html.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => {
    const attr = (n) => (tag.match(new RegExp(`\\b${n}\\s*=\\s*"([^"]*)"`, "i")) || tag.match(new RegExp(`\\b${n}\\s*=\\s*'([^']*)'`, "i")) || [])[1] || "";
    return { src: decodeEntities(attr("src")), alt: decodeEntities(attr("alt")).replace(INVISIBLE, "").trim() };
  });
}

/** Pick the letter images: the numbered "slice-NN" images, else those whose alt is the title. */
function letterImages(imgs, title) {
  const usable = imgs.filter((i) => i.src && !SKIP_ALT.test(i.alt));
  const slices = usable.filter((i) => /slice-?\d+\.(jpe?g|png|gif)/i.test(i.src));
  if (slices.length) return slices;
  const t = title.toLowerCase();
  return usable.filter((i) => i.alt.toLowerCase() === t);
}

async function fetchImage(src, baseDir, cidMap) {
  if (src.startsWith("cid:")) {
    const att = cidMap.get(src.slice(4).replace(/[<>]/g, ""));
    if (!att) throw new Error(`missing inline image ${src}`);
    return att;
  }
  if (src.startsWith("data:")) return Buffer.from(src.split(",")[1], "base64");
  if (/^https?:/i.test(src)) {
    const url = new URL(src);
    if (BLOCKED_HOSTS.some((re) => re.test(url.hostname))) throw new Error(`refusing tracking host ${url.hostname}`);
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (letter archive)" } });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url.pathname}`);
    return Buffer.from(await res.arrayBuffer());
  }
  // Local file from a browser "Save page as": resolve relative to the .html
  return fs.readFileSync(path.resolve(baseDir, decodeURIComponent(src)));
}

/** Stack the slices into one tall image at a common width. */
async function stitch(buffers, width = 1200) {
  const parts = [];
  for (const b of buffers) {
    const img = sharp(b).flatten({ background: "#ffffff" }).resize({ width });
    const { data, info } = await img.png().toBuffer({ resolveWithObject: true });
    parts.push({ data, height: info.height });
  }
  const height = parts.reduce((h, p) => h + p.height, 0);
  let top = 0;
  const composite = parts.map((p) => { const c = { input: p.data, top, left: 0 }; top += p.height; return c; });
  return sharp({ create: { width, height, channels: 3, background: "#ffffff" } }).composite(composite).png().toBuffer();
}

const MONTH_LINE = /^(JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\s+\d{4}$/i;
const percentile = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? 0; };
const OCR_FIXES = [[/\bvou\b/g, "you"], [/\bVou\b/g, "You"], [/\btbe\b/g, "the"], [/\bI'II\b/g, "I'll"], [/\bAl the\b/g, "At the"], [/\[(?=[a-z])/g, "f"]];
const tidy = (s) => OCR_FIXES.reduce((t, [re, to]) => t.replace(re, to), s).replace(EMAIL_RE, "").replace(/[|]/g, "I").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s{2,}/g, " ").trim();

/**
 * Rebuild Markdown paragraphs from OCR line geometry.
 * The letters use a fixed layout: masthead, a month line, body text at the
 * left margin, indented italic pull quotes, then a signature. Paragraph breaks
 * show up as a larger baseline-to-baseline step or a line ending short.
 */
function toMarkdown(ocr) {
  let lines = ocr.blocks
    .flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
    .map((l) => ({ text: tidy(l.text), x0: l.bbox.x0, x1: l.bbox.x1, y: l.bbox.y0, conf: l.confidence }))
    .filter((l) => l.conf >= 55 && /[A-Za-z]{3,}/.test(l.text)); // drops signature scribbles

  // Drop the masthead (everything up to the "NOVEMBER 2026" line, else up to the greeting)
  let start = lines.findIndex((l) => MONTH_LINE.test(l.text));
  if (start >= 0) start += 1;
  else start = Math.max(0, lines.findIndex((l) => /^(h ?ello|dear|hi)\b/i.test(l.text)));
  lines = lines.slice(start);
  if (!lines.length) return "";
  // Drop-cap: "H ello everyone," -> "Hello everyone,"
  lines[0].text = lines[0].text.replace(/^([A-Z]) ([a-z])/, "$1$2");

  // Sign-off: the printed name under the signature
  const sigIdx = lines.findIndex((l) => /^[-—–\s]*MATTRESS MACK\s*$/i.test(l.text));
  let signOff = false;
  if (sigIdx >= 0) { lines = lines.slice(0, sigIdx); signOff = true; }

  const margin = percentile(lines.map((l) => l.x0), 0.25);
  const right = percentile(lines.map((l) => l.x1), 0.9);
  const steps = lines.slice(1).map((l, i) => l.y - lines[i].y).filter((s) => s > 0);
  const pitch = percentile(steps, 0.2) || 50;

  const blocks = [];
  let cur = null;
  lines.forEach((l, i) => {
    const prev = lines[i - 1];
    const quote = l.x0 > margin + 25;
    const step = prev ? l.y - prev.y : Infinity;
    // A short line ends a paragraph, unless it is a wrapped subhead (no closing punctuation, next line lowercase)
    const prevEndedShort = prev && prev.x1 < right * 0.88 && !(/[^.!?:"')]$/.test(prev.text) && /^[a-z]/.test(l.text));
    // Mid-sentence wrap (no closing punctuation, next line lowercase): always the same block
    const continues = prev && /[^.!?:"')]$/.test(prev.text) && /^[a-z]/.test(l.text);
    const newBlock = !cur || (!continues && (cur.quote !== quote || (quote ? step > pitch * 1.9 : step > pitch * 1.12 || prevEndedShort)));
    if (newBlock) { cur = { quote, lines: [] }; blocks.push(cur); }
    cur.lines.push(l.text);
  });

  const out = blocks.map((b) => {
    const text = b.lines.join("\n").replace(/-\n(?=[a-z])/g, "").replace(/\n/g, " ");
    return b.quote ? `> *${text}*` : text;
  });
  if (signOff) out.push("— Mattress Mack");
  return out.join("\n\n");
}

function yamlString(s) {
  return JSON.stringify(s); // JSON strings are valid YAML
}

async function parseInput(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".eml") {
    const mail = await simpleParser(fs.readFileSync(file));
    const cidMap = new Map((mail.attachments || []).filter((a) => a.cid).map((a) => [a.cid, a.content]));
    const preview = (mail.text || "").replace(INVISIBLE, "").split(/\n/).map((l) => l.trim()).find((l) => l && !/view this email/i.test(l)) || "";
    return { title: cleanSubject(mail.subject), date: mail.date ? localDate(mail.date) : null, html: mail.html || "", preview, cidMap };
  }
  if (ext === ".html" || ext === ".htm") {
    const html = fs.readFileSync(file, "utf8");
    const subj = (html.match(/Subject:\s*(?:<[^>]+>\s*)*([^<\n]+)/i) || html.match(/<title>([^<]+)<\/title>/i) || [])[1] || path.basename(file, ext);
    const sent = (html.match(/Sent:\s*(?:<[^>]+>\s*)*([^<\n]+)/i) || [])[1];
    const d = sent ? new Date(sent.replace(/^\w+,\s*/, "")) : fs.statSync(file).mtime;
    return { title: cleanSubject(decodeEntities(subj)), date: localDate(isNaN(d) ? fs.statSync(file).mtime : d), html, preview: "", cidMap: new Map() };
  }
  return null;
}

async function main() {
  const files = explicit.length
    ? explicit.map((f) => path.resolve(f))
    : INBOXES.filter((d) => fs.existsSync(d)).flatMap((d) => fs.readdirSync(d).filter((f) => /\.(eml|html?)$/i.test(f)).map((f) => path.join(d, f)));
  if (!files.length) return console.log("No .eml or .html files found in Letters/ or inbox/.");

  fs.mkdirSync(IMG_DIR, { recursive: true });
  const existing = fs.readdirSync(CHAPTERS_DIR).filter((f) => f.endsWith(".md"));
  let worker;
  let created = 0;

  for (const file of files) {
    const name = path.basename(file);
    const parsed = await parseInput(file);
    if (!parsed) continue;
    const { title, date, html, preview, cidMap } = parsed;
    const slug = slugify(title);
    const outName = `${date}-${slug}.md`;
    const already = existing.find((f) => f.replace(/^\d{4}-\d{2}-\d{2}-/, "") === `${slug}.md`);
    if (already && !force) { console.log(`skip   ${name}  (chapters/${already} exists; --force to redo)`); continue; }

    const imgs = letterImages(imgTags(html), title);
    if (!imgs.length) { console.warn(`WARN   ${name}: no letter images found; skipping`); continue; }
    process.stdout.write(`ingest ${name}: ${imgs.length} image(s) `);

    const buffers = [];
    for (const i of imgs) { buffers.push(await fetchImage(i.src, path.dirname(file), cidMap)); process.stdout.write("."); }
    const tall = await stitch(buffers, 1800); // ~1.5x upscale gives Tesseract a better x-height
    const originalRel = `img/${slug}.jpg`;
    await sharp(tall).resize({ width: 800 }).jpeg({ quality: 78, mozjpeg: true }).toFile(path.join(CHAPTERS_DIR, originalRel));

    worker ??= await createWorker("eng");
    const { data } = await worker.recognize(tall, {}, { blocks: true });
    const body = toMarkdown(data);

    if (already && already !== outName) fs.rmSync(path.join(CHAPTERS_DIR, already));
    const front = [
      "---",
      `title: ${yamlString(title)}`,
      `date: ${date}`,
      `quote: ${yamlString(preview.replace(EMAIL_RE, ""))}`,
      "themes: []",
      `original: ${originalRel}`,
      "draft: true   # review the OCR text below, add themes, then set to false",
      "---",
      "",
    ].join("\n");
    fs.writeFileSync(path.join(CHAPTERS_DIR, outName), front + body + "\n");
    console.log(` -> chapters/${outName} (${body.split(/\s+/).length} words, OCR confidence ${Math.round(data.confidence)}%)`);
    created++;
  }
  if (worker) await worker.terminate();
  console.log(`\n${created} chapter(s) written. Review each draft, then set draft: false.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
