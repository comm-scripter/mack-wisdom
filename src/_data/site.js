export default {
  title: "Words of Wisdom from Mattress Mack",
  shortTitle: "Mack's Letters",
  description:
    "An unofficial collection of Jim \"Mattress Mack\" McIngvale's \"From Mack\" letters: reflections on faith, forgiveness, community and the things money can't buy.",
  // Absolute URL of the published site (no trailing slash); used for share links and card previews
  url: process.env.SITE_URL ?? "https://comm-scripter.github.io/mack-wisdom",
  downloads: { pdf: "/mack-wisdom.pdf", epub: "/mack-wisdom.epub" },
  showDrafts: process.env.SHOW_DRAFTS === "1",
};
