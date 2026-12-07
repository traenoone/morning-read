const CACHE_NAME = "cadence-studio-v19";
const APP_SHELL = ["./", "./index.html", "./styles.css", "./app.js", "./manifest.json", "./content/tracks.json", "./assets/bot-avatar.png"];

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

// Keep an in-flight network media session consistent (never switch mid-stream
// from CDN 206 with ETag to a synthetic cache 206 without ETag, which stalls iOS/WebKit at ~8s)
const networkStreamUntil = new Map();

async function serveAudioWithRangeSupport(request) {
  const cleanUrl = request.url.split("?")[0];
  const now = Date.now();
  const pinnedUntil = networkStreamUntil.get(cleanUrl) || 0;
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(cleanUrl);

  // If this URL is currently streaming from network (or not cached yet), stay on network consistently
  if (!cached || (now < pinnedUntil && request.headers.has("range"))) {
    networkStreamUntil.set(cleanUrl, now + 45000);
    if (!cached) {
      eventWaitWarmup(cache, cleanUrl);
    }
    try {
      return await fetch(request);
    } catch (err) {
      if (!cached) throw err;
      // Offline fallback to cached copy below
    }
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
  const start = Number(match[1]);
  if (!Number.isFinite(start) || start >= total) {
    return new Response(null, {
      status: 416,
      statusText: "Range Not Satisfiable",
      headers: { "Content-Range": `bytes */${total}` }
    });
  }
  const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  const chunk = buf.slice(start, end + 1);

  const headers = {
    "Content-Type": cached.headers.get("content-type") || "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Content-Range": `bytes ${start}-${end}/${total}`,
    "Content-Length": String(chunk.byteLength)
  };
  const etag = cached.headers.get("etag");
  const lastMod = cached.headers.get("last-modified");
  if (etag) headers["ETag"] = etag;
  if (lastMod) headers["Last-Modified"] = lastMod;

  return new Response(chunk, {
    status: 206,
    statusText: "Partial Content",
    headers
  });
}

const MAX_CACHED_AUDIO = 12;
const warmingUrls = new Set();

async function trimAudioCache(cache) {
  try {
    const keys = await cache.keys();
    const audioKeys = keys.filter((req) => new URL(req.url).pathname.endsWith(".mp3"));
    if (audioKeys.length > MAX_CACHED_AUDIO) {
      const overflow = audioKeys.length - MAX_CACHED_AUDIO;
      await Promise.all(audioKeys.slice(0, overflow).map((req) => cache.delete(req)));
    }
  } catch (_) {}
}

function eventWaitWarmup(cache, cleanUrl) {
  if (warmingUrls.has(cleanUrl)) return;
  warmingUrls.add(cleanUrl);
  fetch(cleanUrl)
    .then((resp) => {
      if (resp.ok && resp.status === 200) {
        return cache.put(cleanUrl, resp.clone()).then(() => trimAudioCache(cache));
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
