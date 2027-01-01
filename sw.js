// Keeps everything of his on the phone, so he opens without internet. The page itself is asked for anew each time it's there; what's in "skins" and "items" only when VERSION changes. The lists, the small pictures and the games (SHELL) come anew whenever this file changes: raise BUILD for that.
const BUILD = 6, PLACES = ['sky', 'lake', 'forest', 'beach', 'wreck', 'cave', 'nebula', 'hideout', 'palace', 'cliff', 'arcade', 'lounge', 'tavern'];
const GAMES = ['play.js', 'crates.js', 'blackjack.js', 'bowling.js', 'pins.js', 'wahoo.js', 'crates.json', 'dice.json', 'tile-blackjack.webp', 'tile-bowling.webp', 'tile-wahoo.webp', 'floor.webp', 'deck.webp', 'approach.webp', 'wall.webp', 'board.webp', 'planks.webp', 'felt.webp', 'cloth.webp', 'cards.webp', 'glitch.webp', 'prehistoric.webp', 'versus-a.webp', 'versus-b.webp', 'shipwreck.webp', 'deepsea.webp'].map(f => 'games/' + f), FILMS = ['sounds.bin', 'glitch.mp4', 'prehistoric.mp4', 'versus-a.mp4', 'versus-b.mp4', 'shipwreck.mp4', 'deepsea.mp4'].map(f => 'games/' + f);
const VERSION = 'zeropocket-1', THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', SHELL = ['./', 'skins.json', 'pics.webp', 'bits.webp', 'zero.webmanifest', 'icon-180.png', 'icon-192.png', 'items.json', 'items.webp', 'extra.bin', ...GAMES, ...PLACES.flatMap(p => ['tall', 'wide', 'small'].map(s => `places/${p}-${s}.webp`)), THREE];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => u === THREE ? u : new Request(u, { cache: 'reload' }))))) });
// the skins and his clothes come after that, one by one, so that they're all there later
async function rest() {
  const c = await caches.open(VERSION), list = await (await c.match('skins.json')).json(); for (const u of FILMS) try { if (!await c.match(u)) await c.add(u) } catch { return } for (const s of list) { if (s.id === 'zero') continue; for (const f of ['front.webp', s.rear && 'rear.webp', 'face.webp', s.light && 'light.webp', s.parts && 'parts.json']) { if (!f) continue; const u = `skins/${s.id}-${f}`; try { if (!await c.match(u)) await c.add(u) } catch { return } } }
  for (const i of await (await c.match('items.json')).json()) for (const u of new Set([...i.when.map(w => `items/${i.id}${w.file ? '-' + w.file : ''}.bin`), ...(['swmap', 'swposters'].includes(i.id) ? [`items/${i.id}-pic.webp`] : [])])) try { if (!await c.match(u)) await c.add(u) } catch { return }
}
addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k); await clients.claim() })()));
addEventListener('message', e => e.waitUntil(rest()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin && u.href !== THREE) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), page = e.request.mode === 'navigate';
    if (page) try { const r = await fetch(e.request); if (r.ok) c.put('./', r.clone()); return r } catch { return await c.match('./') || Response.error() }
    const was = await c.match(e.request, { ignoreVary: true }); if (was) return was; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r
  })())
});
