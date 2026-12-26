import http from 'node:http';
import {spawn} from 'node:child_process';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

// The game's own little web server. No build step: the browser loads src/ as it is.
const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.argv[2]) || 4318;
const url = 'http://127.0.0.1:' + port + '/', show = () => { if (process.argv.includes('--open')) spawn('cmd', ['/c', 'start', '', url], {stdio: 'ignore', windowsHide: true}); };
const dev = process.argv.includes('--dev');   // --dev lets the sprite baker and the test page save files
const types = {'.flac': 'audio/flac', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'};

http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (dev && req.method === 'POST' && pathname.startsWith('/save/')) {
      const name = pathname.slice(6).replace(/[^a-z0-9_.-]/gi, '').slice(0, 60);
      const parts = []; let n = 0;
      for await (const c of req) { n += c.length; if (n > 40e6) throw new Error('too big'); parts.push(c); }
      const dir = path.join(root, name.startsWith('shot') ? '.wip' : 'assets');
      await mkdir(dir, {recursive: true});
      await writeFile(path.join(dir, name), Buffer.concat(parts));
      res.writeHead(200, {'Content-Type': 'text/plain'}).end('saved ' + n);
      return;
    }
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache'});
    res.end(data);
  } catch { res.writeHead(404).end('Not found'); }
}).on('error', e => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.log('Something is already using port ' + port + '. The game is probably open in another window.'); show();
}).listen(port, '127.0.0.1', () => { console.log('Down Goes Goliath is running: ' + url + '\nClose this window to stop it.'); show(); });
