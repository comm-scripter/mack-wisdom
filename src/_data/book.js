import { loadChapters, themeIndex } from "../../scripts/lib/chapters.mjs";
import { LANG_CODES } from "../../scripts/lib/i18n.mjs";

// One edition of the book per language, plus flat lists that the paginated
// templates (chapter.njk, themes.njk, …) turn into one page per language.
export default function () {
  const editions = {};
  for (const lang of LANG_CODES) {
    const chapters = loadChapters({ lang });
    editions[lang] = {
      lang,
      chapters,
      newestFirst: [...chapters].reverse(),
      themes: themeIndex(chapters, lang),
      // Small payload for the "Random wisdom" button
      quotes: chapters.filter((c) => c.quote).map((c) => ({ q: c.quote, t: c.title, s: c.slug, n: c.number })),
    };
  }
  const all = Object.values(editions);
  return {
    ...editions,
    editions: all,
    chapterPages: all.flatMap((e) => e.chapters.map((chapter) => ({ lang: e.lang, chapter }))),
    themePages: all.flatMap((e) => e.themes.map((theme) => ({ lang: e.lang, theme }))),
  };
}
