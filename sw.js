const CACHE_NAME = "cadence-studio-v12";
const APP_SHELL = ["./", "./index.html", "./styles.css", "./app.js", "./manifest.json", "./assets/bot-avatar.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function serveAudioWithRangeSupport(request) {
  const cleanUrl = request.url.split("?")[0];
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(cleanUrl);

  if (!cached) {
    // Let browser stream/range natively first, and warm full file in background for offline use
    eventWaitWarmup(cache, cleanUrl);
    return fetch(request);
  }

  const rangeHeader = request.headers.get("range");
  if (!rangeHeader) {
    return cached;
  }

  const buf = await cached.arrayBuffer();
  const total = buf.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
  if (!match) {
    return cached;
  }
  const start = Math.min(Number(match[1]), Math.max(0, total - 1));
  const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  const chunk = buf.slice(start, end + 1);

  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": "audio/mpeg",
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Content-Length": String(chunk.byteLength)
    }
  });
}

const warmingUrls = new Set();
function eventWaitWarmup(cache, cleanUrl) {
  if (warmingUrls.has(cleanUrl)) return;
  warmingUrls.add(cleanUrl);
  fetch(cleanUrl)
    .then((resp) => {
      if (resp.ok && resp.status === 200) {
        return cache.put(cleanUrl, resp.clone());
      }
    })
    .catch(() => {})
    .finally(() => warmingUrls.delete(cleanUrl));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1. Offline-ready MP3 audio with iOS Safari 206 Partial Content Range support
  if (url.pathname.endsWith(".mp3")) {
    event.respondWith(serveAudioWithRangeSupport(req));
    return;
  }

  // 2. Network-First for manifest index.json & core app shell so 07:00 AM new issues never hit stale cache
  const isFreshCritical =
    url.pathname.endsWith("/content/index.json") ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith("/index.html") ||
    url.pathname.endsWith("/app.js") ||
    url.pathname.endsWith("/styles.css");

  if (isFreshCritical) {
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((resp) => {
          if (resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req.url.split("?")[0], copy));
          }
          return resp;
        })
        .catch(async () => {
          const cached = await caches.match(req.url.split("?")[0]);
          return cached || caches.match("./index.html");
        })
    );
    return;
  }

  // 3. Stale-While-Revalidate for daily content JSONs & visual assets
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cleanKey = req.url.split("?")[0];
      const cached = await cache.match(cleanKey);
      const netPromise = fetch(req)
        .then((resp) => {
          if (resp.ok && resp.status === 200) {
            cache.put(cleanKey, resp.clone());
          }
          return resp;
        })
        .catch(() => cached);
      return cached || netPromise;
    })
  );
});
