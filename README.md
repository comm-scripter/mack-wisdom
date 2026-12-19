# Words of Wisdom from Mattress Mack

An online book of Jim "Mattress Mack" McIngvale's **"From Mack"** letters to Gallery Furniture customers. It's an unofficial fan collection: each emailed letter becomes a chapter.

The site has a table of contents with theme filters, full-text search, a "Random wisdom" button, a share button and a downloadable quote card for each chapter, and the whole book as a PDF and an EPUB. All of it is rebuilt automatically whenever a chapter is added.

## Adding a new letter (about 5 minutes)

1. **Save the email** as a `.eml` file into the `Letters/` folder.
   *Yahoo Mail:* open the email → `…` (More) → **Download message**. *Outlook:* drag the message into the folder, or File → Save As.
2. **Turn it into a draft chapter:**
   ```
   npm run ingest
   ```
   This downloads the letter images, reads the text with OCR and writes `chapters/<date>-<title>.md`. Emails that already have a chapter are skipped.
3. **Review the draft** in `chapters/`:
   - Compare the text with the original (`chapters/img/<title>.jpg`) and fix any OCR slips.
   - `quote:` is the email's preview line. Swap in a favorite line if you like. It's used for the quote card and the link preview.
   - `themes:` picks from or adds to the existing ones: Faith, Forgiveness, Second Chances, Community, Family, Character, Peace.
   - Set `draft: false`.
4. **Translate it** (optional, see [Languages](#languages)): copy the chapter to `chapters/es/` with the same file name and translate it. Until you do, the Spanish site shows the English text with a note.
5. **Preview** (optional): `npm run dev` and open the URL it prints (…/mack-wisdom/).
6. **Publish:** `git add -A && git commit -m "Add chapter: <title>" && git push`.
   GitHub Actions rebuilds the site, the cards, the PDF and the EPUB, then deploys.

## Chapter file format

```markdown
---
title: "The Importance of Forgiveness"
date: 2026-11-11
quote: "Forgiveness doesn't change what happened yesterday. But it can change what we carry into tomorrow."
themes: [Forgiveness, Faith, Peace]
original: img/the-importance-of-forgiveness.jpg
draft: false
---
Hello everyone,

Body paragraphs…

> *Indented pull quotes from the letter are blockquotes.*

— Mattress Mack
```

Chapters are numbered by date, so an older letter added later slots into the right place.

## Languages

The book is published in English (at the site root) and Spanish (under `/es/`). Every page has a language switch in the top bar, and each language has its own search index, quote cards, PDF and EPUB.

- **Chapter translations** go in `chapters/<lang>/`, with the same file name as the English chapter. They need only the translated text. Date, themes, slug and the original image always come from the English file:
  ```markdown
  ---
  title: "La importancia del perdón"
  quote: "El perdón no cambia lo que pasó ayer. Pero sí puede cambiar lo que cargamos hacia el mañana."
  draft: false
  ---
  Hola a todos:
  …
  ```
  Set `draft: true` to keep a translation off the site until it has been reviewed.
- **Interface text and theme names** are in `scripts/lib/i18n.mjs`. A new theme needs its Spanish name added under `es.themes`. Otherwise it shows in English.
- **Adding another language:** add an entry to `LANGS` in `scripts/lib/i18n.mjs`, add its downloads to `src/_data/site.js`, and put its translations in `chapters/<code>/`.

The Spanish translations are unofficial, and every Spanish chapter says so.

## Commands

| Command | What it does |
|---|---|
| `npm run ingest` | New emails in `Letters/` or `inbox/` → draft chapters (`-- --force` redoes existing ones) |
| `npm run dev` | Local preview with live reload. Set `SHOW_DRAFTS=1` to include drafts |
| `npm run build` | Full build into `_site/`: site, quote cards, PDF/EPUB, search index |

## Privacy

Raw emails (`Letters/`, `inbox/`, `*.eml`) are **git-ignored**, because they contain the recipient's address. The ingest script reads only the subject, the date and the preview line. It downloads only the letter images from the image CDN and never contacts Gallery Furniture's tracking-link host, whose URLs encode the recipient's address.

## Layout

```
chapters/            one Markdown file per letter (+ img/ originals, es/ translations)
scripts/ingest.mjs   email → draft chapter (mailparser + sharp + tesseract.js)
scripts/cards.mjs    quote cards (satori + resvg) → _site/cards/
scripts/book.mjs     whole-book PDF (Puppeteer) + EPUB → _site/
scripts/lib/         shared chapter loader + i18n strings
src/                 Eleventy templates, CSS, JS
.github/workflows/   build + deploy to GitHub Pages
```
