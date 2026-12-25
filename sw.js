// Keeps the whole game on the phone, so it opens at once and works without a connection.
// tools/stamp.mjs writes the two lines below. A new list means a new version: the phone fetches only the files that changed, all of them
// before any is used, so it never runs half of one version and half of another.
const VERSION = 12;
const FILES = {"assets/app-180.png":"e0e26a211c","assets/app-192.png":"eb84613a78","assets/app-512.png":"18109737e0","assets/faces.webp":"e932f0829c","assets/fists.webp":"aed9368969","assets/foes.json":"984d1b8066","assets/foes.webp":"5a8c12ae9e","assets/ghostfist.webp":"1a7d82db65","assets/hero.webp":"d8fd8656ab","assets/icons.webp":"e292e7d08f","assets/logo.webp":"9d049a65fd","assets/meshes.bin":"2396b6bbb2","assets/meshes.json":"d7cf2484d7","assets/night-gear.webp":"6c129eeea3","assets/nightveil-face.webp":"41ab9e8f36","assets/nightveil-hero.webp":"8929bde420","assets/nightveil-icons.webp":"601b4fb36e","assets/nightveil-logo.webp":"015604262c","assets/nightveil-skin.webp":"466366348c","assets/nightveil.json":"9b7dddfec4","assets/nightveil.webp":"9da1db2931","assets/skin.json":"32acb09123","assets/skin.webp":"1fc3450b37","assets/talus-buildup.webp":"4bd9fc4ec6","assets/talus-encore.webp":"3e60663652","assets/talus-face.webp":"cdf8cd1f18","assets/talus.json":"c4d5d3940f","assets/talus.webp":"ee20c5962d","index.html":"47e73048bc","manifest.webmanifest":"ab20f8fc63","src/data/abilities.js":"66147c4da9","src/data/augments.js":"74693c3c57","src/data/foes.js":"fbf3ec21f0","src/data/heroes.js":"99c153720f","src/data/keywords.js":"bce027d1f1","src/data/nightveil.js":"663703519e","src/data/unleashed.js":"6fb127cda6","src/data/waves.js":"b6cb526dfe","src/sim/boss.js":"f54f2b7d5c","src/sim/combat.js":"520541d7aa","src/sim/grid.js":"e015dee373","src/sim/kit.js":"d2f7d0a4f8","src/sim/log.js":"d707b73db5","src/sim/night.js":"86dcbf79fa","src/sim/offers.js":"1576cd8d8f","src/sim/rng.js":"7cd5a2acaf","src/sim/spawner.js":"a32efe8968","src/sim/world.js":"0c89098821","src/ui/audio.js":"d3a1159391","src/ui/cards.js":"67de37dfe4","src/ui/hud.js":"21f9e16753","src/ui/main.js":"96710a42b7","src/ui/phone.js":"9981847c7e","src/ui/style.css":"47bdcf8c23","src/ui/tip.js":"f1de3e96d7","src/ui/words.js":"1f64a6b993","src/view/atlas.js":"0edcfc8c4f","src/view/fx.js":"56271ac291","src/view/fxnight.js":"78cbce2170","src/view/gl.js":"bce6cb0d96","src/view/gl3.js":"6d4949202d","src/view/hero3d.js":"28b3fe4e6b","src/view/night3d.js":"82f3ea5057","src/view/scene.js":"fe435c7782","src/view/scene3d.js":"03f517ea16","src/view/stage.js":"a26acb9a25","version.json":"c6b8b021b9"};
const NAME = 'talus-' + VERSION, ROOT = new URL('./', self.location).href, key = f => ROOT + f + '?h=' + FILES[f];
async function fill() {
  const c = await caches.open(NAME), old = await Promise.all((await caches.keys()).filter(k => k.startsWith('talus-') && k !== NAME).map(k => caches.open(k))), todo = Object.keys(FILES);
  await Promise.all(Array.from({length: 6}, async () => { for (let f; (f = todo.pop());) {
    if (await c.match(key(f))) continue; let r; for (const o of old) if ((r = await o.match(key(f)))) break;
    if (!r) { r = await fetch(key(f), {cache: 'reload'}); if (!r.ok) throw new Error(f + ' ' + r.status); } await c.put(key(f), r);
  } }));
}
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('talus-') && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(ROOT)) return; const f = decodeURIComponent(u.href.slice(ROOT.length).split(/[?#]/)[0]) || 'index.html'; if (!(f in FILES)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(key(f))).then(r => r || fetch(e.request)));
});
