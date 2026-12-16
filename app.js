(function () {
  var cfg = window.STORE_CONFIG || {};
  var TAG = cfg.AFFILIATE_TAG || "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]; }); }
  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }
  function buyUrl(p) { return p.url + "?tag=" + encodeURIComponent(TAG); }

  document.getElementById("brand-name").textContent = cfg.BRAND || "Store";
  document.title = (cfg.BRAND || "Store") + ": top sellers on Amazon, organized";
  if (cfg.DISCLOSURE) {
    document.getElementById("disclosure-text").textContent = cfg.DISCLOSURE;
    document.getElementById("disclosure-footer").textContent = cfg.DISCLOSURE;
  }
  if (!TAG || TAG === "AFFILIATE_TAG") {
    document.getElementById("preview-banner").hidden = false;
    console.warn("AFFILIATE_TAG is still the placeholder. Set it in config.js.");
  }

  // Stable anchor id for a product card: explicit slug, else derived from the name.
  var usedSlugs = {};
  function slugify(s) {
    return String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function productSlug(p) {
    var base = slugify(p.slug) || slugify(p.name).split("-").slice(0, 4).join("-") || slugify(p.asin);
    if (!base) return "";
    var s = base, i = 2;
    while (usedSlugs[s] || document.getElementById(s)) { s = base + "-" + i; i++; }
    usedSlugs[s] = true;
    return s;
  }

  // Deep links: /#slug scrolls to the product card (cards are rendered after load).
  function scrollToHash() {
    var h = location.hash.slice(1);
    if (!h) return;
    try { h = decodeURIComponent(h); } catch (e) {}
    var el = document.getElementById(h);
    if (!el) return;
    if (el.hidden) el.hidden = false;
    if (el.parentNode && el.parentNode.parentNode && el.parentNode.parentNode.hidden && el.parentNode.parentNode.classList.contains("cat")) el.parentNode.parentNode.hidden = false;
    el.scrollIntoView({ block: "start" });
    document.querySelectorAll(".card.anchor-target").forEach(function (c) { c.classList.remove("anchor-target"); });
    if (el.classList.contains("card")) {
      el.classList.add("anchor-target");
      clearTimeout(scrollToHash.t);
      scrollToHash.t = setTimeout(function () { el.classList.remove("anchor-target"); }, 2500);
    }
  }
  window.addEventListener("hashchange", scrollToHash);

  // Amazon only allows prices and customer ratings that come from its own API and stay current,
  // so cards show no copied price, rating or "bought" figures. The button sends people to Amazon for those.
  function rankLabel(r) {
    r = Number(r);
    if (!r) return "";
    return r <= 10 ? "Amazon top 10" : "Amazon top " + (Math.ceil(r / 10) * 10);
  }

  function card(p, catName) {
    var slug = productSlug(p);
    var badge = rankLabel(p.rank);
    return '<article class="card"' + (slug ? ' id="' + esc(slug) + '"' : '') + ' data-name="' + esc((p.name + " " + catName).toLowerCase()) + '">' +
      '<div class="thumb" aria-hidden="true"><span class="emoji">' + esc(p.emoji || "📦") + '</span>' + (badge ? '<span class="rank">' + esc(badge) + '</span>' : '') + '</div>' +
      '<h3 class="name">' + esc(p.name) + '</h3>' +
      (p.why ? '<p class="why">' + esc(p.why) + '</p>' : '') +
      '<a class="buy" href="' + esc(buyUrl(p)) + '" target="_blank" rel="sponsored nofollow noopener">See price on Amazon</a>' +
      '</article>';
  }

  fetch("products.json").then(function (r) { return r.json(); }).then(function (data) {
    document.getElementById("as-of").textContent = "Best-seller lists last checked " + fmtDate(data.asOf) + ".";
    var nav = document.getElementById("cat-nav");
    var host = document.getElementById("sections");
    data.categories.forEach(function (c) {
      var a = document.createElement("a");
      a.href = "#" + c.slug; a.className = "chip"; a.textContent = c.emoji + " " + c.name;
      nav.appendChild(a);
      var s = document.createElement("section");
      s.id = c.slug; s.className = "cat";
      s.innerHTML = '<h2>' + esc(c.emoji) + ' ' + esc(c.name) + '</h2>' +
        (c.intro ? '<p class="cat-intro">' + esc(c.intro) + '</p>' : '') +
        '<p class="cat-note">Paid links: ' + esc(cfg.DISCLOSURE || "As an Amazon Associate I earn from qualifying purchases.") + '</p><div class="grid">' +
        c.products.map(function (p) { return card(p, c.name); }).join("") + '</div>';
      host.appendChild(s);
    });
    document.getElementById("search").addEventListener("input", function (e) {
      var q = e.target.value.trim().toLowerCase(), any = false;
      document.querySelectorAll(".cat").forEach(function (sec) {
        var shown = 0;
        sec.querySelectorAll(".card").forEach(function (card) {
          var ok = !q || card.getAttribute("data-name").indexOf(q) !== -1;
          card.hidden = !ok; if (ok) shown++;
        });
        sec.hidden = shown === 0; if (shown) any = true;
      });
      document.getElementById("empty").hidden = any;
    });
    scrollToHash();
  }).catch(function (err) {
    document.getElementById("sections").innerHTML = '<p class="empty">Could not load products.json. Serve this folder over http (for example "python3 -m http.server") instead of opening the file directly.</p>';
    console.error(err);
  });
})();
