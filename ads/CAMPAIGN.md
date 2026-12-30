# Social media campaign: Words of Wisdom from Mattress Mack

Image ads in English (`en/`) and Spanish (`es/`). Each one carries a QR code to that language's edition:

- English: https://comm-scripter.github.io/mack-wisdom/
- Spanish: https://comm-scripter.github.io/mack-wisdom/es/

Regenerate with `npm run ads`, for example after a new letter or to use a different quote. The quote ads are chosen in `QUOTE_SLUGS` in `scripts/ads.mjs`; `AD_QUOTES` there swaps in a different line from the letter.

## Which ads bring people in

Each QR code is tagged, and the results show in the **Campaigns** list at https://mack-wisdom.goatcounter.com:

- **Campaign** is the ad: `book`, `forgiveness`, `money-cant-buy`, `second-chances`, `christmas` or `bethlehem`.
- **Source** is the size: `qr-square`, `qr-story` or `qr-wide`.
- **Language** shows in the page visited: `/mack-wisdom/` or `/mack-wisdom/es/`.

The links in the captions below are not tagged. They count as ordinary visits.

## Which file goes where

| File suffix | Size | Use for |
|---|---|---|
| `-square.png` | 1080×1080 | Instagram and Facebook feed posts |
| `-story.png` | 1080×1920 | Instagram/Facebook Stories, Reels covers, TikTok, WhatsApp Status. Content stays clear of the platforms' top and bottom overlays |
| `-wide.png` | 1200×628 | Facebook link posts, LinkedIn, X |

| Ad | What it shows |
|---|---|
| `book-*` | The book itself: title, what it is, that it's free |
| `quote-the-importance-of-forgiveness-*` | "Forgiveness doesn't change what happened yesterday…" |
| `quote-the-things-money-cant-buy-*` | "Some of the most valuable things we'll ever have can't be bought at all." |
| `quote-why-i-choose-to-believe-in-second-chances-*` | "Grace doesn't tell us that our mistakes don't matter…" |
| `quote-celebrating-the-true-meaning-of-christmas-*` | "My Christmas wish is that every family finds peace…" (seasonal) |
| `quote-the-miracle-of-bethlehem-*` | "In those humble surroundings, the world received the greatest gift…" (seasonal) |

Every ad says it's an unofficial fan collection, not affiliated with Gallery Furniture. Keep that line, and the same disclosure in captions, so nobody takes the ads for Gallery Furniture's own.

## Captions

Put the link in the post where the platform allows it. On Instagram, use "link in bio" or a Story link sticker.

### Launch: `book-*`

**EN**
> A free online book of Jim "Mattress Mack" McIngvale's "From Mack" letters: on faith, forgiveness, second chances and community. Read them online, or download the whole book as a PDF or ebook. 📖
> https://comm-scripter.github.io/mack-wisdom/
> Unofficial fan collection, shared with gratitude.
> #Houston #MattressMack #WordsOfWisdom #Faith #Inspiration

**ES**
> Un libro gratuito en línea con las cartas "From Mack" de Jim "Mattress Mack" McIngvale: sobre la fe, el perdón, las segundas oportunidades y la comunidad. Léelas en línea o descarga el libro completo en PDF o libro electrónico. 📖
> https://comm-scripter.github.io/mack-wisdom/es/
> Colección no oficial de admiradores, compartida con gratitud.
> #Houston #MattressMack #PalabrasDeSabiduría #Fe #Inspiración

### Forgiveness: `quote-the-importance-of-forgiveness-*`

**EN**
> "Forgiveness doesn't change what happened yesterday. But it can change what we carry into tomorrow." — Mattress Mack
> Read the whole letter, "The Importance of Forgiveness," free online: https://comm-scripter.github.io/mack-wisdom/chapters/the-importance-of-forgiveness/
> #Forgiveness #Faith #Houston #MattressMack

**ES**
> "El perdón no cambia lo que pasó ayer. Pero sí puede cambiar lo que cargamos hacia el mañana". — Mattress Mack
> Lee la carta completa, "La importancia del perdón", gratis en línea: https://comm-scripter.github.io/mack-wisdom/es/chapters/the-importance-of-forgiveness/
> #Perdón #Fe #Houston #MattressMack

### What money can't buy: `quote-the-things-money-cant-buy-*`

**EN**
> "Some of the most valuable things we'll ever have can't be bought at all." — Mattress Mack
> Trust, a good name, peace of mind, the people who love you. Read "The Things Money Can't Buy": https://comm-scripter.github.io/mack-wisdom/chapters/the-things-money-cant-buy/
> #Family #Character #Houston #MattressMack

**ES**
> "Algunas de las cosas más valiosas que llegaremos a tener no se pueden comprar". — Mattress Mack
> La confianza, el buen nombre, la paz interior, las personas que te aman. Lee "Las cosas que el dinero no puede comprar": https://comm-scripter.github.io/mack-wisdom/es/chapters/the-things-money-cant-buy/
> #Familia #Carácter #Houston #MattressMack

### Second chances: `quote-why-i-choose-to-believe-in-second-chances-*`

**EN**
> "Grace doesn't tell us that our mistakes don't matter. Grace tells us they don't have to have the final word." — Mattress Mack
> Read "Why I Believe in Second Chances": https://comm-scripter.github.io/mack-wisdom/chapters/why-i-choose-to-believe-in-second-chances/
> #SecondChances #Grace #Faith #Houston

**ES**
> "La gracia no nos dice que nuestros errores no importan. La gracia nos dice que no tienen por qué tener la última palabra". — Mattress Mack
> Lee "Por qué creo en las segundas oportunidades": https://comm-scripter.github.io/mack-wisdom/es/chapters/why-i-choose-to-believe-in-second-chances/
> #SegundasOportunidades #Gracia #Fe #Houston

### Christmas: `quote-celebrating-the-true-meaning-of-christmas-*`

**EN**
> "My Christmas wish is that every family finds peace, every heart finds hope and every child knows the joy of being deeply loved." — Mattress Mack
> Read the whole letter, "Celebrating the True Meaning of Christmas," free online: https://comm-scripter.github.io/mack-wisdom/chapters/celebrating-the-true-meaning-of-christmas/
> Unofficial fan collection, shared with gratitude.
> #MerryChristmas #Faith #Hope #Houston #MattressMack

**ES**
> "Mi deseo de Navidad es que cada familia encuentre paz, que cada corazón encuentre esperanza y que cada niño conozca la alegría de ser profundamente amado". — Mattress Mack
> Lee la carta completa, "Celebrar el verdadero significado de la Navidad", gratis en línea: https://comm-scripter.github.io/mack-wisdom/es/chapters/celebrating-the-true-meaning-of-christmas/
> Colección no oficial de admiradores, compartida con gratitud.
> #FelizNavidad #Fe #Esperanza #Houston #MattressMack

### The miracle of Bethlehem: `quote-the-miracle-of-bethlehem-*`

**EN**
> "In those humble surroundings, the world received the greatest gift in human history." — Mattress Mack
> Read his Christmas Day letter, "The Miracle of Bethlehem," free online: https://comm-scripter.github.io/mack-wisdom/chapters/the-miracle-of-bethlehem/
> Unofficial fan collection, shared with gratitude.
> #MerryChristmas #Bethlehem #Faith #Houston #MattressMack

**ES**
> "En aquel entorno humilde, el mundo recibió el regalo más grande de la historia de la humanidad". — Mattress Mack
> Lee su carta del día de Navidad, "El milagro de Belén", gratis en línea: https://comm-scripter.github.io/mack-wisdom/es/chapters/the-miracle-of-bethlehem/
> Colección no oficial de admiradores, compartida con gratitud.
> #FelizNavidad #Belén #Fe #Houston #MattressMack

## Suggested rollout (two weeks)

Post the English and Spanish versions on the same day, either as separate posts or as both images in one carousel.

| Day | Feed (square or wide) | Story |
|---|---|---|
| 1 | `book` | `book` |
| 4 | `quote-the-importance-of-forgiveness` | the same quote |
| 7 | `quote-the-things-money-cant-buy` | `book` |
| 11 | `quote-why-i-choose-to-believe-in-second-chances` | the same quote |
| 14 | `book` (reminder, "now N letters") | `book` |
