/* Consolidated ads layer. Existing Monetag/CPAgrip endpoints live only in
   wcb-config.js (preserved from the current repo). Monetag is passive and
   frequency-capped, never mid-gameplay, and never rewarded for clicks/views.
   CPAgrip opens only when a user taps Bonus Offers. */
(function () {
  var cfg = window.WCB_CONFIG || {};
  var KEY = "wcb_ads_cap_v1";
  function state() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function allowed() {
    var now = Date.now(), s = state();
    s.times = (s.times || []).filter(function (t) { return now - t < 3600000; });
    if (s.times.length >= 6) return false;              // max 6 passive/hour
    if (s.last && now - s.last < 300000) return false;  // 5-minute cooldown
    s.times.push(now); s.last = now; s.n = (s.n || 0) + 1; save(s);
    return true;
  }
  function maybeShow(placement) {
    var scripts = cfg.monetagScripts || [];
    if (!scripts.length || !allowed()) return false;
    var s = state(), item = scripts[(s.n || 0) % scripts.length];
    var el = document.createElement("script");
    el.async = true; el.dataset.zone = item.zone; el.dataset.placement = placement || "menu";
    el.setAttribute("data-cfasync", "false"); el.src = item.src;
    document.head.appendChild(el);
    return true;
  }
  function openBonusOffers() {
    var offer = (cfg.adLinks || []).filter(function (x) { return x.kind === "cpagrip"; })[0];
    if (offer) window.open(offer.url, "_blank", "noopener");
    return !!offer;
  }
  function hidePreviewSigns() {
    document.querySelectorAll(".adslot,.ad-slot,.adBox,.adSlot").forEach(function (el) {
      if (/preview|placeholder|simulated/i.test(el.textContent || "")) el.style.display = "none";
    });
  }
  window.WCB_ADS = { maybeShow: maybeShow, openBonusOffers: openBonusOffers, hidePreviewSigns: hidePreviewSigns };
  /* Legacy hook used by older game code: passive only, no reward promise. */
  window.triggerAd = function (type, cb) { maybeShow(type || "result"); if (cb) setTimeout(cb, 300); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hidePreviewSigns);
  else hidePreviewSigns();
})();
