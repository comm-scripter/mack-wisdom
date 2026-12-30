#!/usr/bin/env node
// Social media campaign ads for the book, in every language, with a QR code
// to that language's home page. Writes ads/<lang>/<concept>-<format>.png:
//   formats  square 1080x1080 (feed posts), story 1080x1920 (Stories/Reels/TikTok),
//            wide 1200x628 (link posts: Facebook, LinkedIn, X)
//   concepts book (the site itself), quote-<slug> (one letter's best line)
import fs from "node:fs";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import QRCode from "qrcode";
import { ROOT, loadChapters } from "./lib/chapters.mjs";
import { LANG_CODES, strings } from "./lib/i18n.mjs";

const SITE_URL = process.env.SITE_URL ?? "https://comm-scripter.github.io/mack-wisdom";
const OUT = path.join(ROOT, "ads");
// Letters whose quotes headline the quote ads
const QUOTE_SLUGS = ["the-importance-of-forgiveness", "the-things-money-cant-buy", "why-i-choose-to-believe-in-second-chances", "celebrating-the-true-meaning-of-christmas", "the-miracle-of-bethlehem"];
// Lines to use in an ad instead of the chapter's own `quote:`
const AD_QUOTES = {
  "celebrating-the-true-meaning-of-christmas": {
    en: "My Christmas wish is that every family finds peace, every heart finds hope and every child knows the joy of being deeply loved.",
    es: "Mi deseo de Navidad es que cada familia encuentre paz, que cada corazón encuentre esperanza y que cada niño conozca la alegría de ser profundamente amado.",
  },
};

// Names for the ads in GoatCounter's Campaigns list (see qrSource). Printed QR
// codes can't be changed, so don't rename one that is already in use
const CAMPAIGNS = {
  "the-importance-of-forgiveness": "forgiveness",
  "the-things-money-cant-buy": "money-cant-buy",
  "why-i-choose-to-believe-in-second-chances": "second-chances",
  "celebrating-the-true-meaning-of-christmas": "christmas",
  "the-miracle-of-bethlehem": "bethlehem",
};

// Stories: Instagram/TikTok overlay their own UI on roughly the top and bottom 250px
const STORY_SAFE = 250;

const FORMATS = {
  square: { w: 1080, h: 1080 },
  story: { w: 1080, h: 1920 },
  wide: { w: 1200, h: 628 },
};

const AD_TEXT = {
  en: {
    eyebrow: "A free online book",
    pitch: "Letters on faith, forgiveness, second chances and community. Read them online, or download the whole book free as a PDF or ebook.",
    scan: "Scan to read",
    quoteCta: "Read the whole letter, and more, free online.",
    disclaimer: "Unofficial fan collection. Not affiliated with Gallery Furniture.",
  },
  es: {
    eyebrow: "Un libro gratuito en línea",
    pitch: "Cartas sobre la fe, el perdón, las segundas oportunidades y la comunidad. Léelas en línea o descarga el libro completo gratis en PDF o libro electrónico.",
    scan: "Escanea para leer",
    quoteCta: "Lee la carta completa, y muchas más, gratis en línea.",
    disclaimer: "Colección no oficial de admiradores. Sin afiliación con Gallery Furniture.",
  },
};

const C = { paper: "#fbf8f2", navy: "#1c2b45", navyDeep: "#14203a", gold: "#a07a3f", goldLight: "#d6b47a", muted: "#646a78", mist: "#c9d4ea", white: "#ffffff" };
const font = (pkg, file) => fs.readFileSync(path.join(ROOT, "node_modules/@fontsource", pkg, "files", file));
const fonts = [
  { name: "Lora", data: font("lora", "lora-latin-400-normal.woff"), weight: 400, style: "normal" },
  { name: "Lora", data: font("lora", "lora-latin-400-italic.woff"), weight: 400, style: "italic" },
  { name: "Lora", data: font("lora", "lora-latin-700-normal.woff"), weight: 700, style: "normal" },
  { name: "Inter", data: font("inter", "inter-latin-400-normal.woff"), weight: 400, style: "normal" },
  { name: "Inter", data: font("inter", "inter-latin-600-normal.woff"), weight: 600, style: "normal" },
];

const h = (type, style, ...children) => ({ type, props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children } });
const img = (src, size) => ({ type: "img", props: { src, width: size, height: size, style: { width: size, height: size } } });

const siteUrl = (lang) => `${SITE_URL}${strings(lang).prefix}/`;
const shownUrl = (lang) => siteUrl(lang).replace(/^https?:\/\//, "").replace(/\/$/, "");

// QR code tagged with the ad (utm_campaign) and its size (utm_source), so
// GoatCounter shows which ad a visitor scanned. It's vector art (SVG), so it
// stays crisp at any size it's drawn
async function qrSource(lang, campaign, fmt) {
  const url = `${siteUrl(lang)}?utm_campaign=${campaign}&utm_source=qr-${fmt}`;
  const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1, color: { dark: C.navy, light: C.white } });
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  return () => src;
}

// QR on a white card, with "scan to read" and the address beside or below it
function qrBlock(qr, lang, s, { stacked = false } = {}) {
  const a = AD_TEXT[lang];
  const size = Math.round(stacked ? 200 * s : 230 * s);
  return h("div", { flexDirection: stacked ? "column" : "row", alignItems: "center", gap: 28 * s, background: C.white, borderRadius: 22 * s, padding: 22 * s },
    img(qr(size), size),
    h("div", { flexDirection: "column", alignItems: stacked ? "center" : "flex-start", paddingRight: stacked ? 0 : 14 * s },
      h("div", { fontFamily: "Inter", fontWeight: 600, fontSize: 34 * s, color: C.navy }, a.scan),
      h("div", { fontFamily: "Inter", fontSize: (stacked ? 16 : 22) * s, color: C.muted, marginTop: 8 * s, whiteSpace: "nowrap" }, shownUrl(lang))));
}

function disclaimer(lang, s, color) {
  return h("div", { fontFamily: "Inter", fontSize: Math.max(15, 17 * s), color, marginTop: 26 * s }, AD_TEXT[lang].disclaimer);
}

// Concept 1: the book itself, on navy
function bookAd(lang, { w, h: hgt }, qr) {
  const t = strings(lang), a = AD_TEXT[lang];
  const wide = w > hgt, story = hgt > w * 1.5;
  const s = wide ? 0.62 : 1;
  const pad = (wide ? 56 : story ? 96 : 80);
  const title = h("div", { flexDirection: "column" },
    h("div", { fontFamily: "Lora", fontWeight: 700, fontSize: (story ? 104 : 92) * s, lineHeight: 1.05, color: C.paper }, t.titleLines[0]),
    h("div", { fontFamily: "Lora", fontStyle: "italic", fontSize: (story ? 96 : 84) * s, lineHeight: 1.15, color: C.goldLight }, t.titleLines[1]));
  const eyebrow = h("div", { fontFamily: "Inter", fontWeight: 600, fontSize: 26 * s, letterSpacing: 5 * s, textTransform: "uppercase", color: C.goldLight, marginBottom: 30 * s }, a.eyebrow);
  const pitch = h("div", { fontFamily: "Inter", fontSize: (story ? 40 : 34) * s, lineHeight: 1.45, color: C.mist, marginTop: 34 * s }, a.pitch);
  const frame = { width: w, height: hgt, boxSizing: "border-box", background: C.navy, padding: pad, borderTop: `${16 * (wide ? 0.7 : 1)}px solid ${C.gold}` };

  if (wide) {
    return h("div", { ...frame, flexDirection: "row", alignItems: "center", gap: 48 },
      h("div", { flexDirection: "column", flexGrow: 1, flexShrink: 1 }, eyebrow, title, pitch, disclaimer(lang, s, C.mist)),
      h("div", { flexShrink: 0 }, qrBlock(qr, lang, 1, { stacked: true })));
  }
  if (story) frame.padding = `${STORY_SAFE}px ${pad}px`;
  return h("div", { ...frame, flexDirection: "column", justifyContent: story ? "center" : "space-between", gap: story ? 110 : 0 },
    h("div", { flexDirection: "column" }, eyebrow, title, pitch),
    h("div", { flexDirection: "column", alignItems: story ? "center" : "flex-start" },
      qrBlock(qr, lang, story ? 1.15 : 1, { stacked: story }),
      disclaimer(lang, story ? 1.15 : 1, C.mist)));
}

// Concept 2: one quote from a letter, on paper
function quoteSize(text, w, hgt, max) {
  // Italic Lora at line-height 1.35 covers roughly 0.68 * size^2 per character
  return Math.round(Math.max(30, Math.min(Math.sqrt((w * hgt) / (text.length * 0.68)) * 0.85, max)));
}

function quoteAd(lang, { w, h: hgt }, qr, chapter) {
  const t = strings(lang), a = AD_TEXT[lang];
  const wide = w > hgt, story = hgt > w * 1.5;
  const pad = wide ? 56 : story ? 96 : 80;
  const s = wide ? 0.62 : 1;
  const qText = `“${chapter.quote}”`;
  const quoteBox = wide ? [w * 0.6, hgt * 0.5] : story ? [w - pad * 2, hgt * 0.26] : [w - pad * 2, hgt * (qText.length > 140 ? 0.27 : 0.3)]; // long quotes: leave room for the QR band
  const size = quoteSize(qText, ...quoteBox, wide ? 46 : story ? 80 : 66);

  const eyebrow = h("div", { fontFamily: "Inter", fontWeight: 600, fontSize: 24 * s, letterSpacing: 5 * s, textTransform: "uppercase", color: C.gold }, t.title);
  const quote = h("div", { flexDirection: "column", marginTop: 44 * s, marginBottom: 20 * s },
    h("div", { fontFamily: "Lora", fontStyle: "italic", fontSize: size, lineHeight: 1.35, color: C.navy }, qText),
    h("div", { fontFamily: "Lora", fontWeight: 700, fontSize: 40 * s, color: C.navy, marginTop: 30 * s }, "— Mattress Mack"),
    h("div", { fontFamily: "Inter", fontSize: 24 * s, color: C.muted, marginTop: 10 * s }, `${t.chapter} ${chapter.number} · ${chapter.title}`));
  const cta = h("div", { fontFamily: "Lora", fontWeight: 700, fontSize: (story ? 46 : 40) * s, lineHeight: 1.25, color: C.paper }, a.quoteCta);
  const frame = { width: w, height: hgt, boxSizing: "border-box", background: C.paper, flexDirection: "column", borderTop: `${wide ? 12 : 16}px solid ${C.navy}` };

  if (wide) {
    return h("div", { ...frame, flexDirection: "row" },
      h("div", { flexDirection: "column", justifyContent: "space-between", flexGrow: 1, flexShrink: 1, padding: pad, paddingRight: 36 }, eyebrow, quote, h("div", { fontFamily: "Inter", fontSize: 15, color: C.muted }, a.disclaimer)),
      h("div", { flexDirection: "column", justifyContent: "center", alignItems: "center", flexShrink: 0, width: 400, background: C.navy, padding: 28, gap: 24 },
        h("div", { fontFamily: "Lora", fontWeight: 700, fontSize: 26, lineHeight: 1.3, color: C.paper, textAlign: "center" }, a.quoteCta),
        qrBlock(qr, lang, 0.95, { stacked: true })));
  }
  const band = h("div", { flexDirection: story ? "column" : "row", alignItems: "center", justifyContent: "space-between", gap: 40, background: C.navy, padding: `${story ? 70 : 50}px ${pad}px ${story ? STORY_SAFE : 40}px` },
    h("div", { flexDirection: "column", flexShrink: 1, alignItems: story ? "center" : "flex-start", textAlign: story ? "center" : "left" }, cta,
      h("div", { fontFamily: "Inter", fontSize: 17, color: C.mist, marginTop: 18 }, a.disclaimer)),
    h("div", { flexShrink: 0 }, qrBlock(qr, lang, story ? 1.15 : 0.95, { stacked: true })));
  return h("div", frame,
    h("div", { flexDirection: "column", justifyContent: "space-between", flexGrow: 1, padding: `${story ? STORY_SAFE - 16 : pad - 10}px ${pad}px ${story ? 60 : pad}px` }, eyebrow, quote, h("div", {})),
    band);
}

async function render(node, w, hgt, file) {
  const svg = await satori(node, { width: w, height: hgt, fonts });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: w } }).render().asPng();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}

const written = [];
for (const lang of LANG_CODES) {
  const chapters = loadChapters({ lang });
  for (const [fmt, dims] of Object.entries(FORMATS)) {
    const file = path.join(OUT, lang, `book-${fmt}.png`);
    await render(bookAd(lang, dims, await qrSource(lang, "book", fmt)), dims.w, dims.h, file);
    written.push(file);
    for (const slug of QUOTE_SLUGS) {
      const c = chapters.find((x) => x.slug === slug);
      if (!c) continue;
      const f = path.join(OUT, lang, `quote-${slug}-${fmt}.png`);
      await render(quoteAd(lang, dims, await qrSource(lang, CAMPAIGNS[slug] ?? slug, fmt), { ...c, quote: AD_QUOTES[slug]?.[lang] ?? c.quote }), dims.w, dims.h, f);
      written.push(f);
    }
  }
}
console.log(`ads: ${written.length} images written to ads/ (${LANG_CODES.join(", ")})`);
