// Shared chapter loader: used by the Eleventy data file, the quote-card
// renderer and the PDF/EPUB builder so they all see the same book.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import { DEFAULT_LANG, formatDate, themeName } from "./i18n.mjs";

export { formatDate };

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const CHAPTERS_DIR = path.join(ROOT, "chapters");

const md = new MarkdownIt({ html: false, typographer: true });

export function slugify(s) {
  return String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function firstSentence(text) {
  const plain = text.replace(/[#>*_`]/g, "").replace(/\s+/g, " ").trim();
  const m = plain.match(/^(.{20,220}?[.!?])(\s|$)/);
  return m ? m[1] : plain.slice(0, 180);
}

// Curly apostrophes and quotes for front-matter text (markdown-it handles the body)
const smart = (s) => String(s).replace(/(\w)'(\w)/g, "$1’$2").replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”").replace(/(^|[\s(])'/g, "$1‘").replace(/'/g, "’");

function toDateString(d) {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

// A translation in chapters/<lang>/<same file name>.md replaces the title, quote
// and body; date, slug, themes and the original image always come from English.
function readTranslation(file, lang, includeDrafts) {
  if (lang === DEFAULT_LANG) return null;
  const p = path.join(CHAPTERS_DIR, lang, file);
  if (!fs.existsSync(p)) return null;
  const { data, content } = matter(fs.readFileSync(p, "utf8"));
  if (data.draft && !includeDrafts) return null;
  return { data, body: content.trim() };
}

/**
 * Load every chapter, oldest first, numbered 1..n, in the given language.
 * Chapters with no translation yet keep their English text (translated: false).
 * Drafts are skipped unless includeDrafts (or SHOW_DRAFTS=1) is set.
 */
export function loadChapters({ lang = DEFAULT_LANG, includeDrafts = process.env.SHOW_DRAFTS === "1" } = {}) {
  if (!fs.existsSync(CHAPTERS_DIR)) return [];
  const files = fs.readdirSync(CHAPTERS_DIR).filter((f) => f.endsWith(".md"));
  const chapters = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(CHAPTERS_DIR, file), "utf8");
      const { data, content } = matter(raw);
      const slug = data.slug || slugify(data.title || file.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, ""));
      const tr = readTranslation(file, lang, includeDrafts);
      const title = (tr && tr.data.title) || data.title || slug;
      const body = tr ? tr.body : content.trim();
      const quote = tr ? tr.data.quote : data.quote;
      return {
        file,
        slug,
        lang,
        translated: lang === DEFAULT_LANG || Boolean(tr),
        title: smart(title),
        date: toDateString(data.date || file.slice(0, 10)),
        themes: (data.themes || [])
          .map((t) => String(t).trim())
          .filter(Boolean)
          .map((t) => ({ slug: slugify(t), name: themeName(t, lang) })),
        quote: smart((quote || "").trim() || (body ? firstSentence(body) : "")),
        draft: Boolean(data.draft),
        original: data.original || "",
        markdown: body,
        html: md.render(body),
        words: body.split(/\s+/).filter(Boolean).length,
      };
    })
    .filter((c) => includeDrafts || !c.draft)
    .sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));

  chapters.forEach((c, i) => {
    c.number = i + 1;
    c.prev = i > 0 ? { slug: chapters[i - 1].slug, title: chapters[i - 1].title } : null;
    c.next = i < chapters.length - 1 ? { slug: chapters[i + 1].slug, title: chapters[i + 1].title } : null;
    c.readingMinutes = Math.max(1, Math.round(c.words / 200));
  });
  return chapters;
}

// Theme slugs come from the English names, so /themes/faith/ and /es/themes/faith/
// are the same theme in two languages.
export function themeIndex(chapters, lang = DEFAULT_LANG) {
  const map = new Map();
  for (const c of chapters) {
    for (const t of c.themes) {
      if (!map.has(t.slug)) map.set(t.slug, { slug: t.slug, name: t.name, chapters: [] });
      map.get(t.slug).chapters.push(c);
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, lang));
}
