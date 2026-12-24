export default {
  // Absolute URL of the published site (no trailing slash); used for share links and card previews
  url: process.env.SITE_URL ?? "https://comm-scripter.github.io/mack-wisdom",
  // Visitor counts (dashboard: https://mack-wisdom.goatcounter.com). Empty string turns them off
  goatcounter: "https://mack-wisdom.goatcounter.com/count",
  // Whole-book downloads per language (built by scripts/book.mjs)
  downloads: {
    en: { pdf: "/mack-wisdom.pdf", epub: "/mack-wisdom.epub" },
    es: { pdf: "/mack-wisdom-es.pdf", epub: "/mack-wisdom-es.epub" },
  },
  showDrafts: process.env.SHOW_DRAFTS === "1",
};
