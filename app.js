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

  function card(p, catName) {
    var meta = [];
    if (p.rating) meta.push('<span class="rating">★ ' + esc(p.rating) + '</span>' + (p.ratingCount ? ' <span class="muted">(' + esc(p.ratingCount) + ' ratings)</span>' : ''));
    var bought = p.bought ? '<div class="bought">' + esc(p.bought) + '</div>' : '';
    var price = p.price ? '<div class="price">' + esc(p.price) + ' <span class="muted">as of ' + esc(fmtDate(p.priceSeen)) + '</span></div>' : '';
    return '<article class="card" data-name="' + esc((p.name + " " + catName).toLowerCase()) + '">' +
      '<div class="thumb" aria-hidden="true"><span class="emoji">' + esc(p.emoji || "📦") + '</span><span class="rank">#' + esc(p.rank) + ' in ' + esc(catName) + '</span></div>' +
      '<h3 class="name">' + esc(p.name) + '</h3>' +
      '<div class="meta">' + meta.join("") + '</div>' + bought + price +
      '<a class="buy" href="' + esc(buyUrl(p)) + '" target="_blank" rel="sponsored nofollow noopener noreferrer">Buy on Amazon</a>' +
      '</article>';
  }

  fetch("products.json").then(function (r) { return r.json(); }).then(function (data) {
    document.getElementById("as-of").textContent = "Data read on " + fmtDate(data.asOf) + ".";
    var nav = document.getElementById("cat-nav");
    var host = document.getElementById("sections");
    data.categories.forEach(function (c) {
      var a = document.createElement("a");
      a.href = "#" + c.slug; a.className = "chip"; a.textContent = c.emoji + " " + c.name;
      nav.appendChild(a);
      var s = document.createElement("section");
      s.id = c.slug; s.className = "cat";
      s.innerHTML = '<h2>' + esc(c.emoji) + ' ' + esc(c.name) + '</h2><div class="grid">' +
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
  }).catch(function (err) {
    document.getElementById("sections").innerHTML = '<p class="empty">Could not load products.json. Serve this folder over http (for example "python3 -m http.server") instead of opening the file directly.</p>';
    console.error(err);
  });
})();
