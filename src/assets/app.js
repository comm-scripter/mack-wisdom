// Small progressive enhancements: random wisdom, theme filter, share button.
(function () {
  // Interface text for the page's language comes from <body data-*>
  const ui = document.body.dataset;

  // Random wisdom
  const data = document.getElementById("wisdom-data");
  const btn = document.getElementById("wisdom-btn");
  if (data && btn) {
    const quotes = JSON.parse(data.textContent);
    const card = document.getElementById("wisdom-card");
    const quote = document.getElementById("wisdom-quote");
    const link = document.getElementById("wisdom-link");
    let last = -1;
    btn.addEventListener("click", () => {
      if (quotes.length < 2 && last !== -1) return;
      let i;
      do { i = Math.floor(Math.random() * quotes.length); } while (quotes.length > 1 && i === last);
      last = i;
      card.classList.add("fading");
      setTimeout(() => {
        quote.textContent = `“${quotes[i].q}”`;
        link.textContent = quotes[i].t;
        // Keep the link's own path prefix (site base + language), swap only the slug
        link.href = link.getAttribute("href").replace(/chapters\/[^/]+\/?$/, `chapters/${quotes[i].s}/`);
        card.classList.remove("fading");
      }, 220);
    });
  }

  // Theme filter on the contents list
  const chips = document.querySelectorAll(".chips .chip[data-theme]");
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      const theme = chip.dataset.theme;
      chips.forEach((c) => c.classList.toggle("is-active", c === chip));
      document.querySelectorAll(".toc li[data-themes]").forEach((li) => {
        li.hidden = !!theme && !li.dataset.themes.split(" ").includes(theme);
      });
    })
  );

  // Share: native share sheet on phones, copy link elsewhere
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }
  document.querySelectorAll("[data-share]").forEach((b) =>
    b.addEventListener("click", async () => {
      const shareData = { title: b.dataset.title, text: b.dataset.text, url: location.href };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (_) { /* cancelled */ }
        return;
      }
      try { await navigator.clipboard.writeText(location.href); toast(ui.copied || "Link copied"); }
      catch (_) { prompt(ui.copyPrompt || "Copy this link:", location.href); }
    })
  );
})();
