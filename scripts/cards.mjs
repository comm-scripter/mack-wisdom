#!/usr/bin/env node
// Render quote cards for every chapter into _site/cards/ (English) and
// _site/<lang>/cards/ (every other language):
//   cards/<slug>.png      1080x1080, for downloading and posting
//   cards/og/<slug>.png   1200x630, the link-preview image (og:image)
//   cards/og/cover.png    link preview for the home page
import fs from "node:fs";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { ROOT, loadChapters, formatDate } from "./lib/chapters.mjs";
import { LANG_CODES, strings } from "./lib/i18n.mjs";

const font = (pkg, file) => fs.readFileSync(path.join(ROOT, "node_modules/@fontsource", pkg, "files", file));
const fonts = [
  { name: "Lora", data: font("lora", "lora-latin-400-normal.woff"), weight: 400, style: "normal" },
  { name: "Lora", data: font("lora", "lora-latin-400-italic.woff"), weight: 400, style: "italic" },
  { name: "Lora", data: font("lora", "lora-latin-700-normal.woff"), weight: 700, style: "normal" },
  { name: "Inter", data: font("inter", "inter-latin-600-normal.woff"), weight: 600, style: "normal" },
];

const C = { paper: "#fbf8f2", navy: "#1c2b45", gold: "#a07a3f", muted: "#646a78" };
const h = (type, style, ...children) => ({ type, props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children } });

function quoteSize(text, w, hgt) {
  // Shrink the type as the quote gets longer so it always fits
  // Each character of italic Lora at line-height 1.35 covers roughly 0.68 * size^2
  const size = Math.sqrt((w * hgt) / (text.length * 0.68)) * 0.85;
  return Math.round(Math.max(28, Math.min(size, w > hgt ? 52 : 64)));
}

function card({ quote, title, number, date }, w, hgt, lang) {
  const t = strings(lang);
  const pad = w > hgt ? 70 : 90;
  const size = quoteSize(quote, w - pad * 2, hgt * 0.55);
  return h("div", { width: w, height: hgt, boxSizing: "border-box", background: C.paper, flexDirection: "column", padding: `${pad - 14}px ${pad}px ${pad}px`, borderTop: `14px solid ${C.navy}`, fontFamily: "Lora" },
    h("div", { fontFamily: "Inter", fontSize: 20, letterSpacing: 4, color: C.gold, textTransform: "uppercase" }, t.title),
    h("div", { flexGrow: 1, flexShrink: 1, minHeight: 0, width: "100%", alignItems: "center" },
      h("div", { width: "100%", fontSize: size, lineHeight: 1.35, fontStyle: "italic", color: C.navy }, `“${quote}”`)),
    h("div", { flexShrink: 0, flexDirection: "column", borderTop: `2px solid ${C.gold}`, paddingTop: 22 },
      h("div", { fontSize: 30, fontWeight: 700, color: C.navy }, "— Mattress Mack"),
      h("div", { fontFamily: "Inter", fontSize: 20, color: C.muted, marginTop: 8 },
        number ? `${t.chapter} ${number} · ${title} · ${formatDate(date, lang)}` : title)));
}

async function render(node, w, hgt, file) {
  const svg = await satori(node, { width: w, height: hgt, fonts });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: w } }).render().asPng();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}

let total = 0;
for (const lang of LANG_CODES) {
  const t = strings(lang);
  const out = path.join(ROOT, "_site", t.prefix, "cards");
  const chapters = loadChapters({ lang });
  for (const c of chapters) {
    const data = { quote: c.quote || c.title, title: c.title, number: c.number, date: c.date };
    await render(card(data, 1080, 1080, lang), 1080, 1080, path.join(out, `${c.slug}.png`));
    await render(card(data, 1200, 630, lang), 1200, 630, path.join(out, "og", `${c.slug}.png`));
  }
  const cover = chapters.length ? chapters[chapters.length - 1] : null;
  await render(
    card({ quote: cover?.quote || t.coverFallback, title: t.lettersFromHouston(chapters.length), number: null }, 1200, 630, lang),
    1200, 630, path.join(out, "og", "cover.png"));
  total += chapters.length * 2 + 1;
}
console.log(`cards: ${total} images written (${LANG_CODES.join(", ")})`);
