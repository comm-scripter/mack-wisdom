import { loadChapters, themeIndex } from "../../scripts/lib/chapters.mjs";

export default function () {
  const chapters = loadChapters();
  return {
    chapters,
    newestFirst: [...chapters].reverse(),
    themes: themeIndex(chapters),
    // Small payload for the "Random wisdom" button
    quotes: chapters.filter((c) => c.quote).map((c) => ({ q: c.quote, t: c.title, s: c.slug, n: c.number })),
  };
}
