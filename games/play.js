// Crates and games for Zeropocket. Everything lies in one sheet over the picture; Zero himself stays the one from the page and is only lent to a game.
let z, T, root, body, on = null, sounds = null, was = null;
const $ = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e };
export const wait = s => new Promise(r => setTimeout(r, s * 1000)), soft = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) }, mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const CSS = `#game{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;touch-action:none;color:#eaf4f2}#game button{transition:transform .12s,opacity .2s}#game button:active{transform:scale(.95)}#game button:disabled{opacity:.35;pointer-events:none}
#game .bar{position:relative;z-index:3;display:grid;grid-template-columns:48px minmax(0,1fr) 48px;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 16px 6px;flex:none}#game .bar h1{margin:0;text-align:center;font-size:20px;font-weight:650}#game .round{background:#0b1518b0}#game .off path+path{display:none}
#game .in{position:relative;flex:1;min-height:0}#game.menu,#game.list{background:#071013f6}
#game .tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:10px 16px calc(20px + env(safe-area-inset-bottom));max-width:640px;margin:0 auto;max-height:100%;overflow-y:auto;touch-action:pan-y;scrollbar-width:none}#game .tile{border-radius:22px;overflow:hidden;background:#ffffff0d;text-align:center;font-size:17px;font-weight:600;padding-bottom:13px}#game .tile i{display:block;aspect-ratio:1/1.08;background-size:cover;background-position:50% 50%;margin-bottom:12px}#game .list .tile i{aspect-ratio:330/284}
#game .pill{height:52px;min-width:92px;padding:0 24px;border-radius:26px;background:#10202ce6;border:1px solid #ffffff26;font-size:17px;font-weight:650;white-space:nowrap}#game .pill.go{background:#eaf4f2;color:#0b1518;border-color:#eaf4f2}
#game .foot{position:absolute;z-index:3;left:0;right:0;bottom:calc(22px + env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:0 14px}#game .say{position:absolute;left:0;right:0;text-align:center;font-size:34px;font-weight:750;letter-spacing:-.01em;text-shadow:0 2px 18px #000c;pointer-events:none;opacity:0;transform:translateY(10px) scale(.94);transition:opacity .25s,transform .35s cubic-bezier(.2,1.6,.4,1)}#game .say.on{opacity:1;transform:none}#game .say small{display:block;font-size:17px;font-weight:600;letter-spacing:0;margin-top:3px}
#game canvas.bits{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
@media(orientation:landscape){#game .tiles{grid-template-columns:repeat(4,1fr);max-width:900px}#game .tile i{aspect-ratio:1}#game:not(.crates) .foot{left:auto;right:calc(10px + env(safe-area-inset-right));width:270px}#game.bowling .foot{width:auto}#game .score{max-width:520px}}#game.blackjack h1,#game.wahoo h1{visibility:hidden}`;

/** the sounds are one file: a list in front, then one little sound after the other */
const ear = { ctx: null, on: true, data: null, bufs: new Map(), list: null,
  async load() { if (!ear.data) ear.data = fetch(new URL('sounds.bin', import.meta.url)).then(r => r.arrayBuffer()).then(b => { const n = new DataView(b).getUint32(0, true); ear.list = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); ear.at = 4 + n; return b }); return ear.data },
  wake() { try { if (!ear.ctx) ear.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ear.ctx.state !== 'running') ear.ctx.resume() } catch { } },
  async get(name) { let b = ear.bufs.get(name); if (b) return b; const d = await ear.load(), q = ear.list[name]; if (!q || !ear.ctx) return null; b = await new Promise((y, n) => ear.ctx.decodeAudioData(d.slice(ear.at + q[0], ear.at + q[0] + q[1]), y, n)); ear.bufs.set(name, b); return b },
  async ready(...names) { ear.wake(); await Promise.all(names.map(n => ear.get(n).catch(() => null))) },
  play(name, loud = 1, pace = 1) { if (!ear.on || !ear.ctx) return null; const b = ear.bufs.get(name); if (!b) { ear.get(name).then(b => b && ear.play(name, loud, pace)).catch(() => { }); return null } const s = ear.ctx.createBufferSource(), g = ear.ctx.createGain(); s.buffer = b; s.playbackRate.value = pace; g.gain.value = loud; s.connect(g).connect(ear.ctx.destination); s.start(); s.out = g; return s } };
export const hush = (s, t = .15) => { if (!s) return; try { s.out.gain.linearRampToValueAtTime(0, ear.ctx.currentTime + t); s.stop(ear.ctx.currentTime + t + .02) } catch { } };
export const sound = (n, l, p) => ear.play(n, l, p), ready = (...n) => ear.ready(...n);

const GAMES = [['crates', 'Crates', 'glitch.webp'], ['blackjack', 'Blackjack', 'tile-blackjack.webp'], ['bowling', 'Bowling', 'tile-bowling.webp'], ['wahoo', 'Wahoo', 'tile-wahoo.webp']];
export const url = n => new URL(n, import.meta.url).href;

/** what a game gets to work with */
export const ui = {
  $, get in() { return body }, get w() { return root.clientWidth }, get h() { return root.clientHeight },
  pill(text, go, main) { const b = $('button', 'pill' + (main ? ' go' : ''), text); b.onclick = () => { ear.wake(); go() }; return b },
  foot(...b) { let f = body.querySelector('.foot'); if (!f) body.append(f = $('div', 'foot')); f.replaceChildren(...b); return f },
  say(text, small, secs = 1.8, top = '30%') { let s = body.querySelector('.say'); if (!s) body.append(s = $('div', 'say')); s.style.top = top; s.textContent = text; if (small) s.append($('small', '', small)); void s.offsetWidth; s.classList.toggle('on', !!text); clearTimeout(ui.t); if (text && secs < 99) ui.t = setTimeout(() => s.classList.remove('on'), secs * 1000) },
  title(t) { root.querySelector('h1').textContent = t },
  pick(n) { const t = new T.TextureLoader().load(url(n)); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t },
  /** little colored papers */
  confetti(n, colors, y = .42) { if (z.calm || !n) return; const c = $('canvas', 'bits'), g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), W = ui.w, H = ui.h; c.width = W * k; c.height = H * k; body.append(c); c.style.top = -body.offsetTop + 'px'; c.style.height = H + 'px'; g.scale(k, k);
    const all = Array.from({ length: n }, () => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 240 + Math.random() * 520; return { x: W / 2, y: H * y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, s: 4 + Math.random() * 6, w: 4 + Math.random() * 9, c: colors[Math.random() * colors.length | 0] } }); let last = performance.now(), t = 0;
    const go = now => { const dt = Math.min(.04, (now - last) / 1000); last = now; t += dt; g.clearRect(0, 0, W, H); g.globalAlpha = clamp((3.4 - t) * 1.6, 0, 1); for (const p of all) { p.vy += 620 * dt; p.vx *= 1 - 1.3 * dt; p.vy *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.r * 1.7)); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s * .3, p.s, p.s * .6); g.restore() } if (t < 3.5 && c.isConnected) requestAnimationFrame(go); else c.remove() }; requestAnimationFrame(go) },
  /** lends Zero to a game: whatever belongs to his room is hidden, and every picture is the game's */
  scene(step, back) { const o = { spot: z.spot, sunAt: z.sun.position.clone(), sunTo: z.sun.target.position.clone(), cam: { ...['left', 'right', 'top', 'bottom', 'near', 'far'].reduce((a, k) => (a[k] = z.sun.shadow.camera[k], a), {}) }, bias: [z.sun.shadow.bias, z.sun.shadow.normalBias, z.sun.shadow.radius], group: new T.Group(), cam3: new T.PerspectiveCamera(40, 1, .05, 120), front: z.S.front, hover: z.S.hover };
    was = o; z.scene.add(o.group); o.cam3.size = () => { const a = ui.w / ui.h; if (o.cam3.aspect !== a) { o.cam3.aspect = a; o.cam3.updateProjectionMatrix() } }; z.S.act = null; z.S.hover = false; z.S.spinV = 0; z.S.flip = 0; if (back) z.placeAt(back);
    z.game = dt => { z.S.quiet = 0; z.S.next = 9; z.pool.visible = z.floor.visible = z.stage.visible = z.dust.visible = false; o.cam3.size(); step(dt); for (const r of z.rings) r.visible = false; z.gl.render(z.scene, o.cam3) }; return o },
  shadow(x, zz, half, up, at, soft_ = 3) { const s = z.sun, c = s.shadow.camera; s.position.copy(at); s.target.position.set(x, 0, zz); Object.assign(c, { left: -half, right: half, top: half, bottom: -half, near: .1, far: up }); c.updateProjectionMatrix(); s.shadow.radius = soft_ },
  free() { const o = was; if (!o) return; was = null; z.game = null; z.scene.remove(o.group); o.group.traverse(m => { m.geometry && m.geometry.dispose(); for (const q of [m.material].flat()) if (q) { q.map && !q.map.keep && q.map.dispose(); q.dispose() } }); z.sun.position.copy(o.sunAt); z.sun.target.position.copy(o.sunTo); Object.assign(z.sun.shadow.camera, o.cam); z.sun.shadow.camera.updateProjectionMatrix();[z.sun.shadow.bias, z.sun.shadow.normalBias, z.sun.shadow.radius] = o.bias; z.S.hover = o.hover; z.S.front = o.front; z.S.stay = 0; z.S.next = 3; z.placeAt(o.spot); z.fit() },
  menu, leave: () => on && on.leave && on.leave()
};

function page(cls, title) { root.className = cls; ui.title(title); body.replaceChildren(); clearTimeout(ui.t) }
function stop() { const o = on; on = null; if (o && o.end) o.end(); ui.free() }
function menu() { stop(); page('menu', 'Play'); const t = $('div', 'tiles'); for (const [id, name, pic] of GAMES) { const b = $('button', 'tile'), i = $('i'); i.style.backgroundImage = `url(${url(pic)})`; b.append(i, name); b.onclick = () => { ear.wake(); start(id, name) }; t.append(b) } body.append(t) }
async function start(id, name) { stop(); page(id, name); const mine = on = {}; try { const m = await import(`./${id}.js`); if (on !== mine) return; on = await m.default(z, ui) || {}; } catch (e) { console.error(e); if (on === mine) menu() } }
function close() { stop(); root.remove(); document.body.classList.remove('playing'); z.S.quiet = 0; document.getElementById('play').focus({ preventScroll: true }) }
function back() { if (root.classList.contains('menu')) { close(); return } if (on && on.back && on.back()) return; menu() }

export function open(zero) { z = zero; T = z.T; if (!document.getElementById('games-css')) { const s = $('style', '', CSS); s.id = 'games-css'; document.head.append(s) }
  root = $('div'); root.id = 'game'; const bar = $('div', 'bar'), l = $('button', 'round'), r = $('button', 'round'); l.setAttribute('aria-label', 'Back'); l.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.500 6.500"/></svg>'; l.onclick = back;
  r.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4.500 9.500v5h3.300l4.700 4v-13l-4.700 4z"/><path d="M16 9a4.200 4.200 0 0 1 0 6M18.600 6.500a7.700 7.700 0 0 1 0 11"/></svg>'; const show = () => { r.classList.toggle('off', !ear.on); r.setAttribute('aria-label', 'Sound'); r.setAttribute('aria-pressed', ear.on) }; ear.on = z.keep.get('zero.sound') !== 'off'; r.onclick = () => { ear.on = !ear.on; z.keep.set('zero.sound', ear.on ? 'on' : 'off'); ear.wake(); show() }; show();
  body = $('div', 'in'); bar.append(l, $('h1'), r); root.append(bar, body); document.body.append(root); document.body.classList.add('playing'); ear.load().catch(() => { ear.data = null }); menu(); ui.now = () => on; ui.ear = ear; window.zero.ui = ui }
addEventListener('keydown', e => { if (e.key === 'Escape' && root && root.isConnected) back() });
