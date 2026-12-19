import { HtmlBasePlugin } from "@11ty/eleventy";
import { formatDate } from "./scripts/lib/chapters.mjs";

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Original letter images and site assets
  eleventyConfig.addPassthroughCopy({ "chapters/img": "img" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource/lora/files/lora-latin-400-normal.woff2": "assets/fonts/lora-400.woff2",
    "node_modules/@fontsource/lora/files/lora-latin-400-italic.woff2": "assets/fonts/lora-400i.woff2",
    "node_modules/@fontsource/lora/files/lora-latin-700-normal.woff2": "assets/fonts/lora-700.woff2",
    "node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2": "assets/fonts/inter-400.woff2",
    "node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2": "assets/fonts/inter-600.woff2",
  });

  // Rebuild when a chapter changes (chapters live outside src/)
  eleventyConfig.addWatchTarget("chapters/");

  eleventyConfig.addFilter("longDate", formatDate);
  eleventyConfig.addFilter("json", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));
  eleventyConfig.addFilter("year", (iso) => String(iso).slice(0, 4));

  return {
    dir: { input: "src", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX ?? "/mack-wisdom/",
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
