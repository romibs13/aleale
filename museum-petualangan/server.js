// Server lokal kecil untuk membuka Bekesah Sejarah tanpa memasang apa pun selain Node.js.
const http = require('http'), fs = require('fs'), path = require('path'), { exec } = require('child_process');
const AKAR = __dirname; let port = 8080;
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const s = http.createServer((q, r) => {
  let f; try { f = path.join(AKAR, decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { r.writeHead(400); return r.end(); }
  if (f !== AKAR && !f.startsWith(AKAR + path.sep)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end('Tidak ditemukan'); }
  const n = fs.statSync(f).size, h = { 'Content-Type': JENIS[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' }, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
  if (m && +m[1] < n) { const a = +m[1], b = Math.min(m[2] ? +m[2] : n - 1, n - 1); r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  r.writeHead(200, { ...h, 'Content-Length': n }); fs.createReadStream(f).pipe(r);
});
s.on('error', e => { if (e.code === 'EADDRINUSE' && port < 8100) s.listen(++port, '127.0.0.1'); else throw e; });
s.on('listening', () => { const u = `http://localhost:${port}/`; console.log(`Bekesah Sejarah berjalan di ${u}\nTutup jendela ini untuk berhenti.`); if (process.platform === 'win32' && !process.argv.includes('--diam')) exec(`start "" "${u}"`); });
s.listen(port, '127.0.0.1');
