export default {
  // Absolute URL of the published site (no trailing slash); used for share links and card previews
  url: process.env.SITE_URL ?? "https://comm-scripter.github.io/mack-wisdom",
  // Whole-book downloads per language (built by scripts/book.mjs)
  downloads: {
    en: { pdf: "/mack-wisdom.pdf", epub: "/mack-wisdom.epub" },
    es: { pdf: "/mack-wisdom-es.pdf", epub: "/mack-wisdom-es.epub" },
  },
  showDrafts: process.env.SHOW_DRAFTS === "1",
};
