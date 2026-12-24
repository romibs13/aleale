const V = 'museum-ketapang-v157';
const VO = 'museum-ketapang-vo-v1';
const SHELL = ['./', 'matan-content.js', 'matan-gallery.js', 'heritage-data.js', 'flying-book-prop.js', 'umkm-pavilion.js', 'umkm-katalog-data.js', 'umkm-katalog.js', 'umkm-katalog.css', 'statistik.js', 'heritage-challenge.css', 'heritage-challenge.js', 'pawan-game.css', 'pawan-game.js', 'sumpit-game.js', 'sumpit-game.html', 'museum-petualangan/main/pawan-game.html', 'museum-petualangan/main/aleale-game.html', 'museum-petualangan/main/pawan/main.js', 'museum-petualangan/main/pawan/sungai.js', 'museum-petualangan/main/pawan/awak.js', 'museum-petualangan/main/pawan/bunyi.js', 'museum-petualangan/main/aleale/main.js', 'museum-petualangan/main/aleale/pantai.js', 'museum-petualangan/main/aleale/benda.js', 'museum-petualangan/main/aleale/bunyi.js', 'museum-petualangan/main/sumpit/alat.js', 'museum-petualangan/main/terbang/alam.js', 'museum-petualangan/main/terbang/uci.js', 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js', 'gamelan-game.css', 'gamelan-game.js', 'batik-game.js', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js', 'model/bakul_anyaman.glb', 'model/batik_rak.glb'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => { })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
    e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== VO).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});

async function handleVoiceOver(req) {
    const cache = await caches.open(VO);
    const cacheKey = new Request(req.url, { method: 'GET' });
    const range = req.headers.get('range');
    let res = await cache.match(cacheKey);

    if (!res) {
        if (range) return fetch(req);
        res = await fetch(req);
        if (res && res.status === 200) cache.put(cacheKey, res.clone()).catch(() => { });
        return res;
    }

    if (!range) return res;
    const buf = await res.arrayBuffer();
    const total = buf.byteLength;
    const m = /bytes=(\d+)-(\d*)/.exec(range);
    if (!m) return res;
    const start = Number(m[1]);
    const end = m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
    if (start >= total || start > end) {
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
    }
    return new Response(buf.slice(start, end + 1), {
        status: 206,
        statusText: 'Partial Content',
        headers: {
            'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(end - start + 1)
        }
    });
}

self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    const u = new URL(e.request.url);
    if (u.origin !== location.origin && u.hostname !== 'cdnjs.cloudflare.com' && u.hostname !== 'cdn.jsdelivr.net' && u.hostname !== 'unpkg.com') return;

    /* Cache on-demand khusus klip voice-over suara/*.mp3 (termasuk dukungan Range request <audio>) */
    if (u.origin === location.origin && u.pathname.includes('/suara/') && u.pathname.endsWith('.mp3')) {
        e.respondWith(handleVoiceOver(e.request).catch(() => fetch(e.request)));
        return;
    }
    if (u.pathname.endsWith('.mp3')) return;

    /* Katalog UMKM & modul Museum Petualangan: selalu ambil versi terbaru, pakai cache hanya saat offline */
    if (u.origin === location.origin && (/\/(umkm-(katalog(-data)?|pavilion)|statistik)\.(js|css|json)$/.test(u.pathname) || (u.pathname.includes('/museum-petualangan/') && /\.(js|css|json)$/.test(u.pathname)))) {
        e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
            if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)) }
            return r;
        }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || Response.error())));
        return;
    }

    if (e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/')) {
        e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
            if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)) }
            return r;
        }).catch(() => caches.match(e.request).then(h => h || caches.match('index.html'))));
        return;
    }

    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
        if (r && r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)) }
        return r;
    }).catch(() => caches.match('index.html'))));
});
