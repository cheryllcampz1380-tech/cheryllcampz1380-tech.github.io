/* World Country Battle — offline shell.
   Same-origin GET only. Pi SDK, Supabase, Monetag and CPAgrip traffic is
   cross-origin and is never cached or intercepted. HTML/JS are network-first
   so live updates (games, ads, Pi rules) are never stuck in an old cache. */
var CACHE = "wcb-shell-v1";
var CORE = ["/", "/index.html", "/manifest.webmanifest", "/icons/icon.svg",
  "/icons/icon-maskable.svg", "/wcb-config.js", "/wcb-pi.js", "/wcb-ads.js",
  "/wcb-supabase.js", "/wcb-pwa.js", "/privacy.html", "/terms.html"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(CORE.map(function (u) {
      return c.add(u).catch(function () { /* one missing file must not block install */ });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) {
      return k === CACHE ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; /* Pi/ads/Supabase: untouched */
  if (url.pathname === "/validation-key.txt") return; /* Pi domain check: always live */
  var isPage = req.mode === "navigate" || /\.(html|js|webmanifest)$/.test(url.pathname);
  if (isPage) {
    /* network-first: fresh app when online, cached shell when offline */
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match("/index.html");
      });
    }));
    return;
  }
  /* static assets (icons/images): cache-first, fill cache on first use */
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    });
  }));
});
