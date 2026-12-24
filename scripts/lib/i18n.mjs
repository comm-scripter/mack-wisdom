// Interface text and theme names for every language the book is published in.
// English is the source language: its pages live at the site root, every other
// language under /<code>/ (e.g. /es/chapters/<slug>/). Chapter translations live
// in chapters/<code>/ with the same file name as the English chapter.

export const DEFAULT_LANG = "en";

export const LANGS = {
  en: {
    code: "en",
    name: "English",
    dateLocale: "en-US",
    prefix: "",
    title: "Words of Wisdom from Mattress Mack",
    titleLines: ["Words of Wisdom", "from Mattress Mack"],
    shortTitle: "Mack's Letters",
    description:
      "An unofficial collection of Jim \"Mattress Mack\" McIngvale's \"From Mack\" letters: reflections on faith, forgiveness, community and the things money can't buy.",
    skip: "Skip to content",
    nav: { chapters: "Chapters", themes: "Themes", search: "Search", download: "Download" },
    footer:
      "An unofficial fan collection of Jim “Mattress Mack” McIngvale’s “From Mack” letters to Gallery Furniture customers, shared with gratitude. Words belong to their author. Not affiliated with or endorsed by <a href=\"https://www.galleryfurniture.com/\" rel=\"noopener\">Gallery Furniture</a>.",
    privacyNote: "Visits are counted anonymously with <a href=\"https://www.goatcounter.com/\" rel=\"noopener\">GoatCounter</a>: no cookies, no ad tracking.",
    eyebrow: "Letters from Houston",
    lede: "Every so often Jim “Mattress Mack” McIngvale writes a letter to his customers: about faith, second chances, community and doing right by people. This is a growing book of those letters, one chapter at a time.",
    chapterCount: (n) => `${n} chapter${n === 1 ? "" : "s"}`,
    letterCount: (n) => `${n} letter${n === 1 ? "" : "s"}`,
    newest: "newest",
    randomWisdom: "Random wisdom",
    newestChapter: "Newest chapter",
    chapter: "Chapter",
    minRead: (n) => `${n} min read`,
    contents: "Contents",
    filterByTheme: "Filter by theme",
    all: "All",
    draft: "draft",
    noChapters: "No chapters yet. Add a letter with <code>npm run ingest</code>.",
    searchEvery: "Search every letter",
    searchPlaceholder: "e.g. grace, Houston, family",
    searchButton: "Search",
    takeWithYou: "Take the book with you",
    downloadPdf: "Download PDF",
    downloadEpub: "Download EPUB (e-reader)",
    rebuiltHint: "Rebuilt automatically each time a new chapter is added.",
    share: "Share this chapter",
    downloadCard: "Download quote card",
    cardFile: "quote",
    viewOriginal: "View the original letter",
    originalAlt: (t) => `The original emailed letter: ${t}`,
    previous: "← Previous",
    next: "Next →",
    theEnd: "The end, for now",
    backToContents: "Back to contents",
    chapterDescription: (q, n) => `“${q}”: Chapter ${n} of Words of Wisdom from Mattress Mack.`,
    searchTitle: "Search",
    searchHeading: "Search the letters",
    searchNoJs: "Search needs JavaScript.",
    themesTitle: "Themes",
    themesLede: "The same ideas come up again and again in Mack’s letters. Pick one to read every chapter that touches it.",
    themeTitle: (name) => `Theme: ${name}`,
    allThemes: "All themes",
    linkCopied: "Link copied",
    copyLink: "Copy this link:",
    bookNote: "An unofficial fan collection of Jim “Mattress Mack” McIngvale’s “From Mack” letters to Gallery Furniture customers. Words belong to their author.",
    epubDescription: "An unofficial collection of “From Mack” letters to Gallery Furniture customers.",
    epubPublisher: "Unofficial fan collection",
    coverFallback: "A growing book of letters on faith, forgiveness and community.",
    lettersFromHouston: (n) => `${n} letter${n === 1 ? "" : "s"} from Houston`,
    translationNote: "",
    untranslatedNote: "",
    themes: {},
  },

  es: {
    code: "es",
    name: "Español",
    dateLocale: "es-MX",
    prefix: "/es",
    title: "Palabras de sabiduría de Mattress Mack",
    titleLines: ["Palabras de sabiduría", "de Mattress Mack"],
    shortTitle: "Cartas de Mack",
    description:
      "Una colección no oficial de las cartas “From Mack” de Jim “Mattress Mack” McIngvale: reflexiones sobre la fe, el perdón, la comunidad y las cosas que el dinero no puede comprar.",
    skip: "Saltar al contenido",
    nav: { chapters: "Capítulos", themes: "Temas", search: "Buscar", download: "Descargar" },
    footer:
      "Una colección no oficial, hecha por admiradores, de las cartas “From Mack” de Jim “Mattress Mack” McIngvale a los clientes de Gallery Furniture, compartida con gratitud. Las palabras pertenecen a su autor; las traducciones al español no son oficiales. Sin afiliación ni respaldo de <a href=\"https://www.galleryfurniture.com/\" rel=\"noopener\">Gallery Furniture</a>.",
    privacyNote: "Las visitas se cuentan de forma anónima con <a href=\"https://www.goatcounter.com/\" rel=\"noopener\">GoatCounter</a>: sin cookies ni rastreo publicitario.",
    eyebrow: "Cartas desde Houston",
    lede: "De vez en cuando, Jim “Mattress Mack” McIngvale les escribe una carta a sus clientes: sobre la fe, las segundas oportunidades, la comunidad y cómo tratar bien a la gente. Este es un libro que sigue creciendo con esas cartas, un capítulo a la vez.",
    chapterCount: (n) => `${n} capítulo${n === 1 ? "" : "s"}`,
    letterCount: (n) => `${n} carta${n === 1 ? "" : "s"}`,
    newest: "la más reciente",
    randomWisdom: "Sabiduría al azar",
    newestChapter: "Capítulo más reciente",
    chapter: "Capítulo",
    minRead: (n) => `${n} min de lectura`,
    contents: "Índice",
    filterByTheme: "Filtrar por tema",
    all: "Todos",
    draft: "borrador",
    noChapters: "Todavía no hay capítulos.",
    searchEvery: "Busca en todas las cartas",
    searchPlaceholder: "p. ej. gracia, Houston, familia",
    searchButton: "Buscar",
    takeWithYou: "Llévate el libro",
    downloadPdf: "Descargar PDF",
    downloadEpub: "Descargar EPUB (lector electrónico)",
    rebuiltHint: "Se actualiza automáticamente cada vez que se agrega un capítulo.",
    share: "Compartir este capítulo",
    downloadCard: "Descargar tarjeta con la cita",
    cardFile: "cita",
    viewOriginal: "Ver la carta original (en inglés)",
    originalAlt: (t) => `La carta original enviada por correo: ${t}`,
    previous: "← Anterior",
    next: "Siguiente →",
    theEnd: "Fin, por ahora",
    backToContents: "Volver al índice",
    chapterDescription: (q, n) => `“${q}”: Capítulo ${n} de Palabras de sabiduría de Mattress Mack.`,
    searchTitle: "Buscar",
    searchHeading: "Busca en las cartas",
    searchNoJs: "La búsqueda necesita JavaScript.",
    themesTitle: "Temas",
    themesLede: "Las mismas ideas aparecen una y otra vez en las cartas de Mack. Elige una para leer todos los capítulos que la tocan.",
    themeTitle: (name) => `Tema: ${name}`,
    allThemes: "Todos los temas",
    linkCopied: "Enlace copiado",
    copyLink: "Copia este enlace:",
    bookNote: "Una colección no oficial, hecha por admiradores, de las cartas “From Mack” de Jim “Mattress Mack” McIngvale a los clientes de Gallery Furniture. Las palabras pertenecen a su autor; traducción al español no oficial.",
    epubDescription: "Una colección no oficial de las cartas “From Mack” a los clientes de Gallery Furniture, traducidas al español.",
    epubPublisher: "Colección no oficial de admiradores",
    coverFallback: "Un libro de cartas que sigue creciendo, sobre la fe, el perdón y la comunidad.",
    lettersFromHouston: (n) => `${n} carta${n === 1 ? "" : "s"} desde Houston`,
    translationNote: "Traducción no oficial al español de una carta escrita originalmente en inglés.",
    untranslatedNote: "Esta carta todavía no se ha traducido al español. Aquí está el texto original en inglés.",
    // English theme name (as written in chapter front matter) → Spanish
    themes: {
      Character: "Carácter",
      Community: "Comunidad",
      Faith: "Fe",
      Family: "Familia",
      Forgiveness: "Perdón",
      Peace: "Paz",
      "Second Chances": "Segundas oportunidades",
    },
  },
};

export const LANG_CODES = Object.keys(LANGS);

export function strings(lang = DEFAULT_LANG) {
  const s = LANGS[lang];
  if (!s) throw new Error(`Unknown language: ${lang}`);
  return s;
}

/** Site path for a language: localePath("/themes/", "es") → "/es/themes/" */
export function localePath(p, lang = DEFAULT_LANG) {
  return strings(lang).prefix + p;
}

/** Theme name in a language; falls back to the English name if untranslated. */
export function themeName(name, lang = DEFAULT_LANG) {
  return strings(lang).themes[name] || name;
}

export function formatDate(iso, lang = DEFAULT_LANG) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(strings(lang).dateLocale, {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  });
}
