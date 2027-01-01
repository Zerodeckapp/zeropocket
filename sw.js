// Keeps everything of his on the phone, so he opens without internet. The page itself is asked for anew each time it's there; what's in "skins" and "items" only when VERSION changes. The lists and the small pictures (SHELL) come anew whenever this file changes: raise BUILD for that.
const BUILD = 4, PLACES = ['sky', 'lake', 'forest', 'beach', 'wreck', 'cave', 'nebula', 'hideout', 'palace', 'cliff', 'arcade', 'lounge', 'tavern'];
const VERSION = 'zeropocket-1', THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', SHELL = ['./', 'skins.json', 'pics.webp', 'bits.webp', 'zero.webmanifest', 'icon-180.png', 'icon-192.png', 'items.json', 'items.webp', 'extra.bin', ...PLACES.flatMap(p => ['tall', 'wide', 'small'].map(s => `places/${p}-${s}.webp`)), THREE];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL))) });
// the skins and his clothes come after that, one by one, so that they're all there later
async function rest() {
  const c = await caches.open(VERSION), list = await (await c.match('skins.json')).json(); for (const s of list) { if (s.id === 'zero') continue; for (const f of ['front.webp', s.rear && 'rear.webp', 'face.webp', s.light && 'light.webp', s.parts && 'parts.json']) { if (!f) continue; const u = `skins/${s.id}-${f}`; try { if (!await c.match(u)) await c.add(u) } catch { return } } }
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
