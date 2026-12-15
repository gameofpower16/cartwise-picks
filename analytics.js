// Anonymous visit and "Buy on Amazon" click counters (Abacus free counter API, no account).
// Sends only a counter key: no cookies, no IDs, no personal data. Never blocks or delays navigation.
// Keys (namespace below):  pv-total, pv-src-<source>, pv-camp-<campaign>,
//                          ck-total, ck-prod-<slug>, ck-src-<source>, ck-camp-<campaign>,
//                          ck-prod-<slug>-src-<source>
// <source> = utm_source, else the referrer domain (dots -> "-"), else "direct".
// <campaign> = utm_campaign, else "none".
(function () {
  "use strict";
  var NS = "gameofpower16-cartwise-picks";
  var BASE = "https://abacus.jasoncameron.dev/hit/" + NS + "/";
  var STORE = "cw_attr_v1";

  function clean(v, max) {
    v = String(v == null ? "" : v).toLowerCase().replace(/\./g, "-")
      .replace(/[^a-z0-9_-]+/g, "-").replace(/-{2,}/g, "-").replace(/^[-_]+|[-_]+$/g, "");
    if (max && v.length > max) v = v.slice(0, max).replace(/[-_]+$/g, "");
    return v;
  }
  function ping(key) {
    try {
      if (!/^[A-Za-z0-9_.-]{3,64}$/.test(key)) return;
      var url = BASE + encodeURIComponent(key);
      if (window.fetch) {
        fetch(url, { method: "GET", mode: "cors", keepalive: true, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" }).catch(function () {});
      } else {
        var img = new Image(); img.referrerPolicy = "no-referrer"; img.src = url;
      }
    } catch (e) { /* never break the page */ }
  }

  function referrerSource() {
    try {
      if (!document.referrer) return "direct";
      var h = new URL(document.referrer).hostname.toLowerCase().replace(/^www\./, "");
      if (!h || h === location.hostname.toLowerCase()) return "direct";
      return clean(h, 40) || "direct";
    } catch (e) { return "direct"; }
  }

  // Attribution for this visit: UTM on the landing URL wins and is kept in sessionStorage,
  // so it survives scrolling, anchor jumps and reloads within the tab session.
  function attribution() {
    var q = new URLSearchParams(location.search);
    var src = clean(q.get("utm_source"), 40);
    var camp = clean(q.get("utm_campaign"), 40);
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(STORE) || "null"); } catch (e) {}
    var attr;
    if (src || camp) {
      attr = { source: src || referrerSource(), campaign: camp || "none" };
    } else if (saved && saved.source) {
      attr = saved;
    } else {
      attr = { source: referrerSource(), campaign: "none" };
    }
    try { sessionStorage.setItem(STORE, JSON.stringify(attr)); } catch (e) {}
    return attr;
  }

  var attr = attribution();
  window.CW_ATTR = attr; // handy for debugging

  // Page view (once per load of the store page).
  ping("pv-total");
  ping("pv-src-" + attr.source);
  if (attr.campaign !== "none") ping("pv-camp-" + attr.campaign);

  // Buy clicks: capture phase, read-only, no preventDefault.
  function onClick(ev) {
    try {
      if (ev.type === "auxclick" && ev.button !== 1) return;
      var t = ev.target;
      var a = t && t.closest ? t.closest("a.buy") : null;
      if (!a) return;
      var card = a.closest(".card");
      var slug = clean(card && card.id, 40) || "unknown";
      var cur = attr;
      try { var s = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (s && s.source) cur = s; } catch (e) {}
      ping("ck-total");
      ping("ck-prod-" + slug);
      ping("ck-src-" + cur.source);
      if (cur.campaign !== "none") ping("ck-camp-" + cur.campaign);
      // Combination key, kept within Abacus's 64-char key limit.
      var combo = "ck-prod-" + slug + "-src-" + cur.source;
      if (combo.length > 64) combo = combo.slice(0, 64).replace(/[-_]+$/g, "");
      ping(combo);
    } catch (e) { /* ignore */ }
  }
  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
})();
