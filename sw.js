/* The shell is cached so the app opens without a connection and shows the last
   state it had, rather than a browser error. Data still comes from Firestore;
   when that read fails the page keeps what it last drew. */
var CACHE = "nish-shell-v63";
var SHELL = [
  "./", "index.html", "app.css?v=79", "app.js?v=73", "relay.js?v=4",
  "relay-config.js?v=2", "config.js?v=36", "milestones.js?v=7",
  "inter-latin-400-normal.woff2", "inter-latin-500-normal.woff2", "inter-latin-600-normal.woff2",
  "icon-192.png", "icon-512.png", "manifest.webmanifest"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;         /* Firestore and fonts stay live */
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(function () { return caches.match("index.html"); }));
    return;
  }
  /* the network answers first, so a new build is never masked by an old cache;
     the cache is what is left when the network is not there */
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () { return caches.match(req); }));
});
