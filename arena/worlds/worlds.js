/* ================= Children of the Storm: the Storm Map (23-12) =================
   After Chapter 1 the player stands on the Storm Planet, zooms out and sees the other worlds hanging in the storm.
   One continuous camera, four stops: ground of the Storm Planet > the storm > a world close up > its land.
   The storm is a real tilted disc: a WebGL shader draws clouds, eye and shock wave with the same camera as the
   2D canvas that draws planets, heroes, lightning and particles on top.
   Designed with ChatGPT, Gemini and Grok. Data in worlds_data.js.
   Use: COTS_WORLDS.open({onClose, onArena(world), onChapter1}) ; COTS_WORLDS.heal(id) after a finished chapter.
   Saved in localStorage 'cots-worlds': {intro:1, last:id, healed:{id:1}} */
(function () {
'use strict';
var D = window.COTS_WORLD_DATA, KEY = 'cots-worlds', BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
var TAU = Math.PI * 2, HIT = 0.9;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function mix(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function rnd(a, b) { return a + Math.random() * (b - a); }
function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
var ST = load(); ST.healed = ST.healed || {};
function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
function rgba(h, a) { var c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ---------- places: 3 near worlds, 6 in the second ring, then new rings by themselves ---------- */
var RINGS = [[3, 4.25, 90], [6, 6.9, 47], [9, 9.4, 80], [12, 11.8, 95]];
var W = D.worlds.map(function (w, i) {
  var k = i, r = 0; while (r < RINGS.length - 1 && k >= RINGS[r][0]) { k -= RINGS[r][0]; r++; }
  var R = RINGS[r], a = (R[2] + k * 360 / R[0]) * Math.PI / 180;
  return { d: w, i: i, r: w.r || R[1] * (1 + 0.05 * Math.sin(i * 2.4)), a: w.a != null ? w.a : a, y: 0.42 + 0.32 * Math.sin(i * 1.9) + 0.017 * R[1] * R[1], rad: w.rad || 0.86,
    lit: 0, pop: 0, bob: i * 1.7, ps: [], sx: 0, sy: 0, sr: 0, z: 1, seed: i * 37 + 5 };
});
var SP = { rad: 2.3, y: 0.2, yaw: 0, pitch: 0, sx: 0, sy: 0, sr: 0, z: 1 };

/* what Orvan says about a world you have helped */
function helped(id) { var q = window.COTS_STORIES_DATA && COTS_STORIES_DATA.worlds[id]; return q && q.orvan || ''; }
/* ---------- pictures ---------- */
var IM = {};
function pic(k, src) { if (IM[k]) return IM[k]; var im = new Image(), u = null; im.onload = function () { im.ok = true; }; IM[k] = im;
  if (window.fetch && !/^data:/.test(src)) fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { im.src = u = URL.createObjectURL(b); }).catch(function () { im.src = src; }); else im.src = src; return im; }
function img(k, src) { if (IM[k]) return IM[k]; var im = new Image(); im.onload = function () { im.ok = true; }; im.src = src; IM[k] = im; return im; }
function heroSrc(id) { try { if (window.HERO_FULL && HERO_FULL[id]) return HERO_FULL[id]; } catch (e) {} try { if (typeof HERO_FULL !== 'undefined' && HERO_FULL[id]) return HERO_FULL[id]; } catch (e) {} return BASE + 'h2_' + id + '.webp'; }
/* 25-12: a world is a globe with three pictures (m_ landmark, g_ map, d_ height, light and water). Only a device without 3D gets the painted balls p_ */
function loadArt() { pic('storm', BASE + 'p_storm.webp'); var three = gl && gl.globes; if (three) { pic('clouds', BASE + 'clouds.webp'); pic('puff', BASE + 'puff.webp'); } else paintings(); W.forEach(function (w) { if (three) ['m', 'g', 'd'].forEach(function (k) { pic(k + w.d.id, BASE + k + '_' + w.d.id + '.webp'); }); img('h' + w.d.id, heroSrc(w.d.id)); }); }
function paintings() { SP.gl = false; W.forEach(function (w) { w.gl = false; pic('p' + w.d.id, BASE + 'p_' + w.d.id + '.webp'); }); }
/* one globe goes to the graphics card per frame, so the map never stands still */
var UP = 0;
function globe(w) { var id = w.d.id, b = w.d.body || [0.5, 0.53, 0.34]; if (!gl.globes || w.flat) return skin(id, IM['p' + id], b, 512); if (gl.has(id)) return true; var a = ['m' + id, 'g' + id, 'd' + id, 'clouds'].map(function (k) { return IM[k]; }); if (UP || !a.every(function (i) { return i && i.ok; })) return false; UP = 1;
  try { if (gl.globe(id, a[0], b, 512, a[1], a[2], a[3])) return true; } catch (e) {} w.flat = 1; pic('p' + id, BASE + 'p_' + id + '.webp'); return false; }
var GLOW = {};
function glow(col) { if (GLOW[col]) return GLOW[col]; var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, rgba(col, 1)); g.addColorStop(0.35, rgba(col, 0.42)); g.addColorStop(1, rgba(col, 0)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); c._glow = col; return GLOW[col] = c; }
/* a soft painted cloud, used in front of the planets so that they really hang IN the storm */
var PUFF = null;
function puff() { if (PUFF) return PUFF; var c = document.createElement('canvas'); c.width = 256; c.height = 128; var x = c.getContext('2d'), i;
  for (i = 0; i < 26; i++) { var px = 40 + Math.random() * 176, py = 62 + (Math.random() - 0.5) * 44, r = 16 + Math.random() * 26, g = x.createRadialGradient(px, py - r * 0.3, 0, px, py, r);
    g.addColorStop(0, i % 4 ? 'rgba(150,96,255,.34)' : 'rgba(120,214,255,.34)'); g.addColorStop(1, 'rgba(70,30,170,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); } return PUFF = c; }
/* crystal shard sprite for the Shattering */
function shard(x, px, py, s, rot, col) { x.save(); x.translate(px, py); x.rotate(rot); x.beginPath(); x.moveTo(0, -s * 1.5); x.lineTo(s * 0.62, -s * 0.2); x.lineTo(0, s * 1.2); x.lineTo(-s * 0.62, -s * 0.2); x.closePath(); x.fillStyle = col; x.fill();
  x.beginPath(); x.moveTo(0, -s * 1.5); x.lineTo(s * 0.12, 0); x.lineTo(0, s * 1.2); x.lineTo(-s * 0.62, -s * 0.2); x.closePath(); x.fillStyle = 'rgba(255,255,255,.55)'; x.fill(); if (s > 2.4) { x.lineWidth = Math.max(1, s * 0.16); x.strokeStyle = '#1b0f4a'; x.beginPath(); x.moveTo(0, -s * 1.5); x.lineTo(s * 0.62, -s * 0.2); x.lineTo(0, s * 1.2); x.lineTo(-s * 0.62, -s * 0.2); x.closePath(); x.stroke(); } x.restore(); }

/* ---------- screen ---------- */
var css = [
/* what lies behind the map is not drawn while the map is open */
'html.wmOpen body>*:not(#ovWorlds){visibility:hidden!important}html.wmOpen body>*:not(#ovWorlds) *{visibility:hidden!important;animation-play-state:paused!important}',
'#ovWorlds{position:fixed;inset:0;z-index:2147483000;display:none;overflow:hidden;background:#050318;color:#fff;font:800 15px/1.4 Nunito,system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}',
'#ovWorlds.show{display:block}#ovWorlds *{box-sizing:border-box}',
'#ovWorlds canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
'#ovWorlds button{font:inherit;color:#fff;cursor:pointer;border:0;background:none;padding:0;margin:0;min-width:0;min-height:0;box-shadow:none;letter-spacing:0;-webkit-tap-highlight-color:transparent}',
'#ovWorlds button:focus-visible{outline:3px solid #fff;outline-offset:3px}',
'#ovWorlds .rb{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));width:46px;height:46px;border-radius:50%!important;display:grid;place-items:center;background:rgba(18,12,58,.78);border:2px solid #6b5ad8;box-shadow:0 2px 0 #0b0726;z-index:6}',
'#ovWorlds .rb svg{width:22px;height:22px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
'#wmBack{left:12px}#wmHome{right:12px}#ovWorlds.cine .rb{opacity:0;pointer-events:none}#ovWorlds .rb{transition:opacity .5s}',
'#wmHint{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:4;width:max-content;max-width:86vw;text-align:center;text-shadow:0 2px 0 #0b0726,0 0 14px #050318;opacity:0;transition:opacity .4s;pointer-events:none}',
'#wmHint{padding:10px 20px 11px;border-radius:18px;background:rgba(11,7,38,.72)}','#wmHint.on{opacity:1}#wmHint b{display:block;font:400 21px/1.2 "Lilita One",system-ui;letter-spacing:.02em}#wmHint span{color:#cfc4ff}',
/* card of a world */
'#wmCard{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:min(430px,calc(100% - 24px));transform:translate(-50%,calc(100% + 40px));transition:transform .5s cubic-bezier(.2,1.25,.35,1);z-index:5;text-align:center}',
'#wmCard.on{transform:translate(-50%,0)}',
'#wmCard h2{margin:0;font:400 44px/1 "Lilita One",system-ui;color:#fff;letter-spacing:.01em;-webkit-text-stroke:7px #1b0f4a;paint-order:stroke fill;filter:drop-shadow(0 0 16px var(--c))}',
'#wmCard .who{color:var(--c);font-weight:900;margin:2px 0 10px;text-shadow:0 2px 0 #0b0726}',
'#wmCard .tx{background:linear-gradient(180deg,rgba(36,24,106,.9),rgba(17,11,56,.96));border:2px solid var(--c);border-radius:18px;padding:14px 18px;font-size:17px;line-height:1.38;box-shadow:0 0 24px -4px var(--c)}',
'#ovWorlds .row{display:flex;gap:10px;margin-top:12px}#ovWorlds .row>*{flex:1}',
'#ovWorlds .go{min-height:54px!important;border-radius:14px!important;font:400 20px/1.1 "Lilita One",system-ui!important;letter-spacing:.03em;padding:8px 14px!important;background:linear-gradient(180deg,#ffd23a,#ff9a1a)!important;color:#2a1240!important;border:3px solid #fff3b0!important;box-shadow:0 4px 0 #8a3a00,0 0 18px #ffb84a77!important}',
'#ovWorlds .go2{min-height:54px!important;border-radius:14px!important;font:400 17px/1.15 "Lilita One",system-ui!important;padding:8px 12px!important;background:linear-gradient(180deg,#3a2a9a,#24186a)!important;border:2px solid #8b7bff!important;box-shadow:0 4px 0 #0b0726!important}',
'#ovWorlds .go:active,#ovWorlds .go2:active{transform:translateY(3px)}',
'#ovWorlds .ar{position:absolute;top:var(--ay,36%);width:48px;height:64px;z-index:5;display:grid;place-items:center;opacity:0;pointer-events:none;transition:opacity .3s}#ovWorlds .ar.on{opacity:1;pointer-events:auto}',
'#ovWorlds .ar svg{width:26px;height:44px;fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 0 #1b0f4a) drop-shadow(0 0 8px #8b5cff)}',
'#ovWorlds .ar{border:0!important;background:none!important;box-shadow:none!important}#wmPrev{left:4px}#wmNext{right:4px}',
/* land */
'#wmLand{position:absolute;inset:0;z-index:3;opacity:0;pointer-events:none;transition:opacity .55s;overflow:hidden;background:#050318}',
'#wmLand.on{opacity:1;pointer-events:auto}',
'#wmLand .pic{position:absolute;inset:-4%;background-size:cover;background-position:center 30%;transform:scale(1.35);transition:transform 1.5s cubic-bezier(.15,.7,.2,1)}',
'#wmLand.on .pic{transform:scale(1.02)}#wmLand.on .pic i{animation:wmKen 26s ease-in-out infinite alternate}',
'#wmLand .pic i{position:absolute;inset:0;background:inherit}@keyframes wmKen{to{transform:scale(1.09) translate(1.4%,-1.6%)}}',
/* 25-12 (Jeffrey): you zoom in on the planet, through the clouds, down to its village */
'html body #ovWorlds canvas{box-shadow:none!important;border-radius:0!important}#wmLand.dive{opacity:1;background:none;transition:none;pointer-events:auto}#wmLand.dive .pic{transition:none;will-change:transform,opacity;opacity:0}#wmLand.dive .pic i{display:none}#wmLand.dive .sh,#wmLand.dive #wmLc{opacity:0}#wmLand .sh{transition:opacity .7s}#wmLand .fog{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;opacity:0;pointer-events:none;will-change:transform,opacity}',
'#wmLand .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,3,24,.42),rgba(5,3,24,0) 22%,rgba(5,3,24,0) 46%,rgba(5,3,24,.88) 82%)}',
'#wmLand .her{position:absolute;bottom:var(--bx,200px);height:min(44%,390px);width:auto;max-width:74%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 0 3px #1b0f4a) drop-shadow(0 10px 14px #000a);animation:wmIn .45s cubic-bezier(.2,1.4,.4,1) both}',
'#wmLand .her.l{left:max(3%,calc(50% - 270px))}#wmLand .her.r{right:max(3%,calc(50% - 270px))}',
'#wmLand .her.dark{filter:brightness(0) drop-shadow(0 0 1.5px #efe6ff) drop-shadow(0 0 1.5px #c9b8ff) drop-shadow(0 0 20px #9a5cff)}',
'@keyframes wmIn{from{opacity:0;transform:translateY(34px) scale(.94)}}',
'#wmLand .bx{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));width:min(480px,calc(100% - 24px));transform:translateX(-50%)}',
'#wmLand .say{position:relative;text-align:left;background:linear-gradient(180deg,rgba(36,24,106,.92),rgba(17,11,56,.97));border:2px solid var(--c);border-radius:20px;padding:24px 18px 14px;font-size:18px;line-height:1.4;min-height:112px;box-shadow:0 0 24px -4px var(--c)}',
'#wmLand .nm{position:absolute;top:-16px;left:16px;padding:4px 14px;border-radius:12px;font:400 17px/1.3 "Lilita One",system-ui;color:#1a1040;background:var(--c);box-shadow:0 2px 0 #0006}#wmLand .nm.r{left:auto;right:16px}',
'#wmLand .nx{display:block;text-align:right;color:#cfc4ff;font-size:14px;margin-top:6px}',
'#wmLand .end{text-align:center;background:linear-gradient(180deg,rgba(36,24,106,.92),rgba(17,11,56,.97));border:2px solid var(--c);border-radius:20px;padding:18px;box-shadow:0 0 24px -4px var(--c)}',
'#wmLand .end h3{margin:0 0 4px;font:400 27px/1.1 "Lilita One",system-ui}#wmLand .end p{margin:0;color:#d9d0ff}',
'#wmLand canvas{pointer-events:none}',
'#wmFlash{position:absolute;inset:0;z-index:7;background:#fff;opacity:0;pointer-events:none}',
'@media (min-width:900px) and (min-height:560px){#wmCard{left:auto;right:5vw;bottom:auto;top:50%;transform:translate(calc(100% + 6vw),-50%);text-align:left;width:min(520px,34vw)}#wmCard.on{transform:translate(0,-50%)}#wmCard h2{font-size:60px}}',
'@media (min-width:900px) and (min-height:900px){#wmCard h2{font-size:84px}#wmCard .tx{font-size:21px;padding:18px 22px}#wmCard .who{font-size:18px}#wmLand .her{height:min(46%,600px)}#wmLand .bx{width:680px}#wmLand .say{font-size:24px;padding:30px 26px 18px}#wmLand .nm{font-size:22px;top:-20px}#wmLand .her.l{left:calc(50% - 400px)}#wmLand .her.r{right:calc(50% - 400px)}#wmHint b{font-size:28px}#wmHint{font-size:18px}}',
/* 25-12: on a wide screen the hint stands in the corner, so it never covers a world */
'@media (min-aspect-ratio:1/1){#wmHint{left:auto;right:16px;transform:none;max-width:min(330px,40vw)}}',
'@media (max-height:700px) and (max-width:899px){#wmCard h2{font-size:34px}#wmCard .tx{font-size:15.5px;padding:10px 14px}#ovWorlds .go,#ovWorlds .go2{min-height:48px!important}#wmCard .who{margin-bottom:6px}#ovWorlds .row{margin-top:9px}}',
'@media (max-height:480px){#wmCard{left:auto;right:12px;bottom:12px;width:min(400px,50%);transform:translate(120%,0)}#wmCard.on{transform:none}#wmLand .say{min-height:0;font-size:16px}#wmLand .her{height:56%}}',
'@media (prefers-reduced-motion:reduce){#wmLand .pic,#wmLand .pic i,#wmLand .her{animation:none!important;transition:none}}'
].join('\n');
var root, gl, cv, x, H = 0, Wd = 0, DPR = 1, el = {}, prog = null, U = {}, noGL = false, glS = 0.7;
function E(id) { return document.getElementById(id); }
function build() {
  if (root) return;
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  root = document.createElement('div'); root.id = 'ovWorlds'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Storm Map');
  root.innerHTML = '<canvas id="wmGL"></canvas><canvas id="wmCv"></canvas>' +
    '<div id="wmLand"></div>' +
    '<button class="rb" id="wmBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button class="rb" id="wmHome" aria-label="Main menu"><svg viewBox="0 0 24 24"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h4.5v-5.5h3V20H18V9.5"/></svg></button>' +
    '<button class="ar" id="wmPrev" aria-label="Previous world"><svg viewBox="0 0 26 44"><path d="M20 6 6 22l14 16"/></svg></button>' +
    '<button class="ar" id="wmNext" aria-label="Next world"><svg viewBox="0 0 26 44"><path d="M6 6l14 16L6 38"/></svg></button>' +
    '<div id="wmHint" aria-live="polite"></div><div id="wmCard" aria-live="polite"></div><div id="wmFlash"></div>';
  document.body.appendChild(root);
  ['wmGL', 'wmCv', 'wmLand', 'wmBack', 'wmHome', 'wmPrev', 'wmNext', 'wmHint', 'wmCard', 'wmFlash'].forEach(function (i) { el[i] = E(i); });
  cv = el.wmCv; x = cv.getContext('2d'); initGL(); bind();
  window.addEventListener('resize', size); size();
}
/* iPhone app: things anchored to the bottom can sink below the glass, so the map gets the exact screen height from the top */
function appHeight() { try { if (navigator.standalone === true && window.screen) { var sh = innerHeight >= innerWidth ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height); root.style.bottom = 'auto'; root.style.height = Math.min(sh, Math.max(innerHeight, document.documentElement.clientHeight)) + 'px'; } } catch (e) {} }
function size() { if (!root) return; appHeight(); Wd = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(Wd * DPR); cv.height = Math.round(H * DPR); sizeGL(); }
/* the cloud walk costs the same on every screen: at most this many cloud pixels */
var QUAL = 1, ms = 0.02, cpu = 0, jam = 0, sharp = 0, BIG = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches); var tryT = 0, tryN = 0, keep = 0, bad = {}, LV = [[1.25, 1], [1.1, 1], [1, 1], [0.88, 0.9], [0.76, 0.8], [0.64, 0.7], [0.52, 0.6]], lv = 2, G3 = 1;
function sizeGL() { QUAL = LV[lv][0]; var big = Math.min(1, Math.sqrt(2600000 / Math.max(1, Wd * H * DPR * DPR))); G3 = big * LV[lv][1]; var one = !gl || gl.one(); /* points walked per frame; the finished cloud picture has four times as many */ glS = Math.min(one ? 0.6 : 0.8, Math.sqrt((BIG ? 300000 : 130000) * (one ? 1 : 2) / Math.max(1, Wd * H))) * QUAL; }

/* ---------- the 3D storm lives in worlds_gl.js ---------- */
function initGL() {
  try { gl = window.COTS_STORM_GL ? COTS_STORM_GL(el.wmGL) : null; } catch (e) { gl = null; if (window.console) console.warn('Storm Map: 3D off', e.message); }
  noGL = !gl; el.wmGL.addEventListener('webglcontextlost', function () { gl = null; noGL = true; paintings(); });
}
/* planet pictures go to the graphics card. Loaded as data first, so the browser never blocks them */
function skin(key, im, body, px) { if (!gl || !im || !im.ok) return false; if (gl.has(key)) return true; try { return gl.tex(key, im, body, px); } catch (e) { return false; } }

/* ---------- camera ---------- */
var C = { x: 0, y: 0, z: 0, d: 6, p: 0.3, cx: 0, cy: 0 }, T = { x: 0, y: 0, z: 0, d: 6, p: 0.3, cx: 0, cy: 0 };
var F = 600, spin = 0, spinV = 0, spinT = null, zoom = 1, mode = 'off', sel = null, camK = 3.2, now = 0, last = 0, t0 = 0;
function wide() { return Wd >= 900 && H >= 560; }
/* look, lookP: where you stand while you look at one world */
var LT = { w: null, x: 0, z: 0 }, look = 0, lookP = 0, sway = 0, tilt = 0, mx = 0, my = 0, spinP = 0, spinS = 0;
function place(w, y) { var a = w.a + spin + sway; return [Math.cos(a) * w.r, (y == null ? w.y : y) + (REDUCE ? 0 : 0.11 * Math.sin(now * 0.7 + w.bob)), Math.sin(a) * w.r]; }
function target() {
  var land = Wd > H, big = wide(), br = REDUCE ? 0 : 0.022 * Math.sin(now * 0.31); F = 1.14 * Math.min(Wd, H * (land ? 1.02 : 0.72));
  if (mode === 'sys') { T.x = 0; T.y = 0; T.z = 0; T.p = clamp((land ? 0.56 : 0.72) + tilt + br, 0.47, 1.3); T.d = (land ? 15.6 : 12.7) / zoom; T.cx = Wd / 2; T.cy = H * (land ? 0.44 : 0.455); }
  else if (mode === 'intro') { T.x = 0; T.y = SP.y; T.z = 0; T.p = 0.60 + br; T.d = land ? 9.2 : 8.6; T.cx = Wd / 2; T.cy = H * 0.43; }
  else if (mode === 'ground') { T.x = 0; T.y = SP.y; T.z = 0; T.p = 0.24; T.d = 3.3; T.cx = Wd / 2; T.cy = H * 0.5; }
  else if ((mode === 'focus' || mode === 'land') && sel) { var p = place(sel, sel.y); T.x = p[0]; T.y = p[1]; T.z = p[2]; T.p = clamp(0.27 + lookP + br * 0.6, 0.06, 1.05); var rp = big ? Math.min(H * 0.27, Wd * 0.17) : land ? H * 0.3 : Math.min(Wd * 0.36, H * 0.185);
    T.d = sel.rad * F / rp / (mode === 'land' ? (DIVE ? 1.9 : 3.4) : 1); T.cx = big ? Wd * 0.34 : land ? Wd * 0.26 : Wd / 2; T.cy = big ? H * 0.54 : land ? H * 0.54 : H * 0.385; if (mode === 'land' && DIVE) { T.cx = Wd / 2; T.cy = H * 0.45; } }
}
function proj(X, Y, Z) { var dx = X - C.x, dy = Y - C.y, dz = Z - C.z, s = Math.sin(C.p), c = Math.cos(C.p), zc = C.d - (dy * s + dz * c); return { x: C.cx + F * dx / zc, y: C.cy - F * (dy * c - dz * s) / zc, z: zc, k: F / zc }; }

/* ---------- the Shattering: hold the Storm Planet, let go ---------- */
var charge = 0, holding = false, shock = { r: 99, a: 0, on: false }, shards = [], bolts = [], L = [{ x: 0, z: 0, a: 0 }, { x: 0, z: 0, a: 0 }], shake = 0, introAuto = 0;
function hold(on) { if (on === holding) return; holding = on; if (on) { snd.charge(true); W.forEach(function (w) { w.taken = false; }); } else { snd.charge(false); if (charge > 0.35) blast(); else { charge = 0; if (mode !== 'intro') W.forEach(function (w) { w.lit = 1; }); } } }
function blast() {
  shock.r = 1.2; shock.a = 1.25; shock.on = true; shake = 1; charge = 0; snd.boom(); try { navigator.vibrate && navigator.vibrate([40, 30, 120]); } catch (e) {}
  if (!REDUCE && el.wmFlash.animate) el.wmFlash.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' });
  shards = shards.filter(function (s) { return !s.inn; });
  W.forEach(function (w) { w.lit = 0; for (var i = 0; i < 9; i++) shards.push({ w: w, t: -i * 0.035, dur: rnd(0.75, 1.0) * (0.55 + w.r / 11), off: rnd(-0.5, 0.5), h: rnd(0.5, 2.2), s: rnd(0.07, 0.17), rot: rnd(0, 6), rv: rnd(-7, 7), inn: false }); });
  if (mode === 'intro') setTimeout(function () { if (mode === 'intro') { ST.intro = 1; save(); go('sys'); hint('Spin the storm', 'Every world is open. Tap one to fly there.', 7000); } }, 900);
}
function bolt(x0, y0, x1, y1, w, col, life) { var pts = [[x0, y0]], n = 9, i, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; for (i = 1; i < n; i++) { var k = i / n, o = (Math.random() - 0.5) * l * 0.2 * Math.sin(k * Math.PI); pts.push([x0 + dx * k - dy / l * o, y0 + dy * k + dx / l * o]); } pts.push([x1, y1]); bolts.push({ p: pts, w: w, c: col, t: 0, l: life || 0.28 }); }

/* ---------- living details per world (behind the planet, then in front) ---------- */
function orbitP(a, r, tilt) { return [Math.cos(a) * r, Math.sin(a) * r * tilt, Math.sin(a) > 0]; }
function living(w, front, r, lit) {
  function off(p, up) { return p[2] !== front || (!front && Math.hypot(p[0], p[1] - up) < r * 0.97); }
  var fx = w.d.fx, c = w.d.col, i, a, p, k, t = now, n = r > 60 ? 1 : 0.5, X = w.sx, Y = w.sy; if (r < 9 || lit < 0.2) return;
  x.save(); x.globalAlpha = lit; var healed = ST.healed[w.d.id];
  if (fx === 'snow') { for (i = 0; i < 26 * n; i++) { a = i * 2.399 + t * (0.35 + (i % 5) * 0.08); p = orbitP(a, r * (1.12 + (i % 7) * 0.07), 0.34 + (i % 4) * 0.12); if (off(p, r * 0.1)) continue; k = r * (0.012 + (i % 3) * 0.006); x.fillStyle = i % 3 ? '#fff' : '#a9e6ff'; x.beginPath(); x.arc(X + p[0], Y + p[1] - r * 0.1 + Math.sin(t + i) * r * 0.05, Math.max(0.7, k), 0, TAU); x.fill(); } }
  else if (fx === 'ember' && front) { for (i = 0; i < 22 * n; i++) { k = (t * (0.28 + (i % 5) * 0.05) + i * 0.137) % 1; a = Math.sin(i * 7.1) * 0.42; x.globalAlpha = lit * (1 - k); x.fillStyle = i % 3 ? '#ffb02e' : '#ff5a1a'; var ex = X + (a + Math.sin(t * 2 + i) * 0.06 * k) * r, ey = Y - r * (0.95 + k * 0.85); x.beginPath(); x.arc(ex, ey, Math.max(0.7, r * (0.03 - 0.018 * k)), 0, TAU); x.fill(); } }
  else if (fx === 'leaf') { for (i = 0; i < 15 * n; i++) { a = i * 2.1 + t * (0.3 + (i % 4) * 0.07); p = orbitP(a, r * (1.15 + (i % 5) * 0.08), 0.42); if (off(p, r * 0.2)) continue; x.save(); x.translate(X + p[0], Y + p[1] - r * 0.2); x.rotate(a * 2.3); x.fillStyle = i % 3 ? '#8cf05a' : '#ff9df0'; x.beginPath(); x.ellipse(0, 0, Math.max(1, r * 0.045), Math.max(0.6, r * 0.02), 0, 0, TAU); x.fill(); x.restore(); } }
  else if (fx === 'firefly' && front) { for (i = 0; i < 18 * n; i++) { a = i * 1.7 + Math.sin(t * 0.4 + i) * 0.8; k = 0.5 + 0.5 * Math.sin(t * (1.4 + i % 3 * 0.5) + i * 2); x.globalAlpha = lit * k; p = r * (0.5 + (i % 6) * 0.15); var g = Math.max(3, r * 0.1); x.drawImage(glow(i % 3 ? '#ff9dff' : '#fff0a0'), X + Math.cos(a) * p - g, Y - r * 0.25 + Math.sin(a * 1.3) * p * 0.8 - g, g * 2, g * 2); } }
  else if (fx === 'gravity') { var dir = Math.sin(t * 0.6); for (i = 0; i < 24 * n; i++) { a = i * 2.399 + t * 0.12; k = (((i * 0.137 + Math.sin(t * 0.6) * 0.5) % 1) + 1) % 1; p = orbitP(a, r * (1.08 + (i % 5) * 0.09), 0.32); if (off(p, 0)) continue; x.globalAlpha = lit * Math.sin(k * Math.PI); x.fillStyle = i % 3 ? '#ffd65c' : '#b7a6ff'; var gw = Math.max(0.7, r * 0.013), gh = gw * (1.2 + Math.abs(Math.cos(t * 0.6)) * 5); x.fillRect(X + p[0] - gw / 2, Y + p[1] + (0.75 - k * 1.5) * r, gw, gh); } }
  else if (fx === 'bats') { for (i = 0; i < 9 * (n + 0.2); i++) { a = i * 1.9 + t * (0.7 + (i % 3) * 0.16); p = orbitP(a, r * (1.2 + (i % 4) * 0.13), 0.38); if (off(p, r * 0.35)) continue; k = r * 0.1; var f = Math.sin(t * 13 + i * 2) * 0.7; x.save(); x.translate(X + p[0], Y + p[1] - r * 0.35); x.fillStyle = '#180414'; x.strokeStyle = '#ff5a78'; x.lineWidth = Math.max(0.7, r * 0.012); x.beginPath(); x.moveTo(0, k * 0.28); x.quadraticCurveTo(k * 0.5, -k * f, k * 1.2, -k * f * 0.7); x.quadraticCurveTo(k * 0.7, k * 0.1, 0, -k * 0.25); x.quadraticCurveTo(-k * 0.7, k * 0.1, -k * 1.2, -k * f * 0.7); x.quadraticCurveTo(-k * 0.5, -k * f, 0, k * 0.28); x.fill(); x.stroke(); x.restore(); } }
  else if (fx === 'beam') { a = t * 0.55; var fr = Math.sin(a) > 0; if (fr === front) { var bx = X, by = Y - r * 1.25, len = r * 1.5, dx = Math.cos(a), g2 = x.createLinearGradient(bx, by, bx + dx * len, by); g2.addColorStop(0, 'rgba(240,245,130,.085)'); g2.addColorStop(1, 'rgba(240,255,150,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g2; for (var bk = 1; bk < 8; bk++) { var bh = r * 0.034 * bk; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + dx * len, by - bh + Math.sin(a) * r * 0.3); x.lineTo(bx + dx * len, by + bh + Math.sin(a) * r * 0.3); x.closePath(); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    if (front) for (i = 0; i < 7; i++) { k = Math.pow(Math.max(0, Math.sin(t * 1.7 + i * 2.3)), 8); if (healed) k = i === 2 ? 1 : 0; if (k < 0.05) continue; x.globalAlpha = lit * k; g2 = r * 0.2; x.drawImage(glow(i === 2 ? '#ffd95a' : '#ff6a5a'), X + Math.cos(i * 2.2) * r * 0.62 - g2, Y + Math.sin(i * 3.1) * r * 0.5 - g2, g2 * 2, g2 * 2); } }
  else if (fx === 'toxic') { for (i = 0; i < 11 * (n + 0.3); i++) { k = (t * 0.11 + i * 0.19) % 1; a = i * 2.4; x.globalAlpha = lit * Math.sin(k * Math.PI) * 0.55; if ((i % 2 === 0) !== front) continue; g2 = r * (0.14 + k * 0.34); x.drawImage(glow(i % 3 ? '#b8f03a' : '#6fd02a'), X + Math.cos(a) * r * (0.75 + 0.2 * Math.sin(i)) - g2, Y - r * (0.1 + k * 1.15) + Math.sin(a) * r * 0.3 - g2, g2 * 2, g2 * 2); } }
  else if (fx === 'pulse') { var bt = beat(t); for (i = 0; i < 2; i++) { k = ((t * 1.15 + i * 0.5) % 1); x.globalAlpha = lit * (1 - k) * 0.8; x.strokeStyle = i ? '#46e6d0' : c; x.lineWidth = Math.max(1, r * 0.035 * (1 - k)); x.beginPath(); x.ellipse(X, Y + r * 0.1, r * (1.02 + k * 0.7), r * (0.3 + k * 0.24), 0, front ? 0 : Math.PI, front ? Math.PI : TAU); x.stroke(); } if (front) { x.globalAlpha = lit * bt * 0.5; g2 = r * 0.6; x.globalCompositeOperation = 'lighter'; x.drawImage(glow('#ff7f78'), X - g2, Y - g2, g2 * 2, g2 * 2); x.globalCompositeOperation = 'source-over'; } }
  x.restore();
}
function beat(t) { var k = (t * 1.15) % 1; return Math.max(Math.exp(-Math.pow((k - 0.08) * 16, 2)), 0.7 * Math.exp(-Math.pow((k - 0.27) * 16, 2))); }

/* ---------- drawing ---------- */
/* everything that must not cover a round body is drawn with that body cut out */
function outside(list) { x.save(); x.beginPath(); var o = list[0], q = o.sr * 2.6; if (list.length === 1) x.rect(o.sx - q, o.sy - q, q * 2, q * 2); else x.rect(-20, -20, Wd + 40, H + 40); list.forEach(function (w) { if (w.sr > 1 && w.z > 0.3) { x.moveTo(w.sx + w.sr * 0.985, w.sy); x.arc(w.sx, w.sy, w.sr * 0.985, 0, TAU); } }); x.clip('evenodd'); }
function hidden(px, py, z) { if (SP.z > 0.3 && SP.z < z && Math.hypot(px - SP.sx, py - SP.sy) < SP.sr * 0.97) return true; for (var i = 0; i < W.length; i++) { var w = W[i]; if (w.z > 0.3 && w.z < z && Math.hypot(px - w.sx, py - w.sy) < w.sr * 0.97) return true; } return false; }
function popOf(w) { var k = 1 + 0.28 * Math.sin(Math.PI * clamp(w.pop, 0, 1)) * (1 - w.pop) * 1.6; return w.d.fx === 'pulse' && w.lit > 0.5 ? k * (1 + 0.025 * beat(now)) : k; }
/* lightning that crawls over the round surface, not straight across it */
function crawl(X, Y, r, wd, col) { var a = rnd(-1.1, 1.1), b = rnd(-1.1, 1.1), da = rnd(0.5, 1) * (Math.random() < 0.5 ? -1 : 1), db = rnd(-0.7, 0.7), pts = []; for (var i = 0; i <= 9; i++) { var k = i / 9, j = Math.sin(k * Math.PI) * 0.16, u = a + da * k + rnd(-j, j), v = b + db * k + rnd(-j, j), c = Math.cos(v); if (Math.cos(u) * c < 0.05) break; pts.push([X + Math.sin(u) * c * r * 1.01, Y - Math.sin(v) * r * 1.01]); } if (pts.length > 3) bolts.push({ p: pts, w: wd, c: col, t: 0, l: 0.26 }); }
function drawPlanet(w) {
  var r = w.sr, id = w.d.id, im = IM['p' + id], lit = ease(w.lit), healed = !!ST.healed[id], foc = (mode === 'focus' || mode === 'land') && sel, dim = foc && sel !== w ? 0.45 : 1;
  if (r < 1 || w.z < 0.3 || w.sx < -r * 3 || w.sx > Wd + r * 3) return;
  if (dim === 1) { var mask = w.d.fx === 'pulse' || w.d.fx === 'beam' || w.d.fx === 'toxic'; if (mask) outside([w]); living(w, false, r, lit); if (mask) x.restore(); }
  if (!w.gl) { /* no 3D on this device: the flat picture */
    var B = w.d.body || [0.5, 0.53, 0.34], s = r * popOf(w) / B[2]; if (im && im.ok) { x.globalAlpha = dim; if (lit < 0.98) { x.drawImage(shadow(id, im), w.sx - s * B[0], w.sy - s * B[1], s, s); x.globalAlpha = lit * dim; } x.drawImage(im, w.sx - s * B[0], w.sy - s * B[1], s, s); } else { x.globalAlpha = dim; x.fillStyle = w.d.col; x.beginPath(); x.arc(w.sx, w.sy, r, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  if (dim === 1) living(w, true, r, lit);
  /* crystals still disturb this world: violet lightning crawls over it. A healed world is calm and tied to the storm by gold */
  if (dim === 1) unrest(w);
}
function unrest(w) { var r = w.sr; if (!ST.healed[w.d.id] && ease(w.lit) > 0.8 && r > 16 && Math.random() < (r > 70 ? 0.05 : 0.016)) crawl(w.sx, w.sy, r, Math.max(0.9, r * 0.016), '#c78bff'); }
var SH = {};
function shadow(id, im) { if (SH[id]) return SH[id]; var c = document.createElement('canvas'); c.width = c.height = 256; var y = c.getContext('2d'); y.drawImage(im, 0, 0, 256, 256); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(20,12,62,.88)'; y.fillRect(0, 0, 256, 256); return SH[id] = c; }
function drawStorm() {
  var r = SP.sr, im = IM.storm, foc = mode === 'focus' || mode === 'land', X = SP.sx, Y = SP.sy, g; if (SP.z < 0.3 || r < 1) return;
  if (!SP.gl && im && im.ok) { var B = D.stormBody || [0.5, 0.5, 0.43], s = r / B[2]; x.globalAlpha = foc ? 0.75 : 1; x.drawImage(im, X - s * B[0], Y - s * B[1], s, s); x.globalAlpha = 1; }
  if (mode === 'intro' && !holding && !shock.on && now - t0 > 1.2) { var hk = (now * 0.75) % 1; x.globalAlpha = Math.sin(hk * Math.PI); x.lineWidth = 5; x.strokeStyle = '#ffe27a'; x.beginPath(); x.arc(X, Y, r * (1.6 - 0.5 * hk), 0, TAU); x.stroke(); x.globalAlpha = 1; }
  if (charge > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = charge * 0.6; g = r * (0.6 + charge); x.drawImage(glow('#dff6ff'), X - g, Y - g, g * 2, g * 2); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.lineWidth = Math.max(3, r * 0.06); x.strokeStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(X, Y, r * 1.24, 0, TAU); x.stroke(); x.strokeStyle = '#ffe27a'; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y, r * 1.24, -Math.PI / 2, -Math.PI / 2 + TAU * charge); x.stroke(); }
  /* lightning jumps from the planet into the clouds around it, in 3D, and lights them up where it lands */
  if (!foc && r > 20 && Math.random() < 0.035 + charge * 0.5) { var a = rnd(0, TAU), q = proj(Math.cos(a) * rnd(2.9, 4.6), rnd(-0.5, 0.5), Math.sin(a) * rnd(2.9, 4.6)), s0 = proj(Math.cos(a) * SP.rad * 0.96, SP.y + rnd(-0.6, 0.9), Math.sin(a) * SP.rad * 0.96); if (q.z > 0.4 && (Math.sin(a) > -0.15 || !hidden(q.x, q.y, q.z))) { bolt(s0.x, s0.y, q.x, q.y, Math.max(1.4, r * 0.022), '#9fe8ff', 0.22); L[0].x = Math.cos(a) * 3.6; L[0].z = Math.sin(a) * 3.6; L[0].a = 1.3; } }
  x.globalAlpha = 1;
}
/* dust, crystal splinters and broken rock that float everywhere in the storm: the closer, the bigger and faster */
var DUST = null;
function dust() { if (!DUST) { DUST = []; for (var i = 0; i < 150; i++) { var rock = i % 11 === 0, r = Math.pow(Math.random(), 0.8) * 10 + 2.6; DUST.push({ r: r, a: rnd(0, TAU), y: rnd(-0.5, 1) * 2.2 + 0.9 + r * 0.05, s: rock ? rnd(0.05, 0.13) : rnd(0.012, 0.034), rock: rock, v: rnd(0.7, 1.4), k: i, c: i % 4 ? '#cbb8ff' : i % 8 ? '#8fe6ff' : '#ffd98a' }); } }
  if (mode === 'ground') return; var tt = REDUCE ? 0 : now;
  x.globalCompositeOperation = 'lighter'; DUST.forEach(function (o) { var pull = 1 - charge * 0.35, a = o.a + spin + sway + tt * o.v * 0.34 / (1 + o.r * 0.35), y = o.y + 0.2 * Math.sin(tt * 0.6 + o.k), p = proj(Math.cos(a) * o.r * pull, y, Math.sin(a) * o.r * pull); if (p.z < 0.55 || p.x < -30 || p.x > Wd + 30 || p.y < -30 || p.y > H + 30) return; if (hidden(p.x, p.y, p.z)) return;
    var near = clamp((p.z - 0.55) / 1.6, 0, 1), fog = clamp(1.25 - p.z / 24, 0.12, 1), z = o.s * p.k; if (z > 26) return;
    if (o.rock) { x.save(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = near * fog; x.translate(p.x, p.y); x.rotate(o.k + tt * 0.5 * o.v); x.beginPath(); for (var i = 0; i < 6; i++) { var b = i * TAU / 6, q = z * (0.8 + 0.4 * Math.sin(o.k * 3 + i * 2.1)); i ? x.lineTo(Math.cos(b) * q, Math.sin(b) * q) : x.moveTo(Math.cos(b) * q, Math.sin(b) * q); } x.closePath(); x.fillStyle = '#3a2478'; x.fill(); if (z > 2.5) { x.lineWidth = Math.max(0.8, z * 0.14); x.strokeStyle = '#150b40'; x.stroke(); } x.beginPath(); x.moveTo(-z * 0.6, -z * 0.35); x.lineTo(z * 0.1, -z * 0.75); x.lineTo(z * 0.35, -z * 0.1); x.closePath(); x.fillStyle = '#8f6bff'; x.fill(); x.restore(); return; }
    var g = Math.max(1.1, z) * 2.6; x.globalAlpha = near * fog * (0.55 + 0.45 * Math.sin(tt * 2 + o.k)); x.drawImage(glow(o.c), p.x - g, p.y - g, g * 2, g * 2); });
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
function tethers() { W.forEach(function (w) { if (!ST.healed[w.d.id] || w.z < 0.5) return; outside([SP, w].concat(W.filter(function (q) { return q !== w && q.z < w.z && q.z < SP.z; }))); var mx = (SP.sx + w.sx) / 2, my = (SP.sy + w.sy) / 2 - Math.hypot(w.sx - SP.sx, w.sy - SP.sy) * 0.18; x.globalCompositeOperation = 'lighter'; [[7, 0.12], [2.2, 0.85]].forEach(function (q) { x.lineWidth = q[0]; x.strokeStyle = 'rgba(255,205,90,' + q[1] * ease(w.lit) + ')'; x.beginPath(); x.moveTo(SP.sx, SP.sy); x.quadraticCurveTo(mx, my, w.sx, w.sy); x.stroke(); });
  for (var i = 0; i < 3; i++) { var k = (now * 0.25 + i / 3) % 1, u = 1 - k, px = u * u * w.sx + 2 * u * k * mx + k * k * SP.sx, py = u * u * w.sy + 2 * u * k * my + k * k * SP.sy; x.drawImage(glow('#ffe08a'), px - 7, py - 7, 14, 14); } x.globalCompositeOperation = 'source-over'; x.restore(); }); }
function beacon(w, back) { if (!w || ST.healed[w.d.id] || mode !== 'sys' || w.lit < 0.9) return; var i, k, r = w.sr, tl = 0.24 + 0.5 * Math.sin(C.p); function ring(a, b) { for (i = 0; i < 3; i++) { k = (now * 0.42 + i / 3) % 1; x.globalAlpha = (1 - k) * 0.9; x.lineWidth = Math.max(1.5, r * 0.09 * (1 - k)); x.strokeStyle = '#ffe27a'; x.beginPath(); x.ellipse(w.sx, w.sy + r * 0.12, r * (1.18 + k * 1.05), r * (1.18 + k * 1.05) * tl, 0, a, b); x.stroke(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  if (back) ring(Math.PI, TAU); else ring(0, Math.PI); }
var LB = [];
function labels() { if (mode !== 'sys') return; LB = []; W.slice().sort(function (a, b) { return a.z - b.z; }).forEach(label); }
/* names are drawn once and then reused: outlined letters are slow to draw again every frame */
var NM = {}, fontOk = false, fontT = 0;
function name(t, fs, col) { if (!fontOk && now > fontT) { fontT = now + 1.5; try { fontOk = document.fonts.check('20px "Lilita One"'); } catch (e) { fontOk = true; } } var k = t + fs + col + fontOk + DPR; if (NM[k]) return NM[k]; var c = document.createElement('canvas'), y = c.getContext('2d'), f = '400 ' + fs + 'px "Lilita One",system-ui'; y.font = f; var tw = y.measureText(t).width, p = Math.ceil(fs * 0.3); c.width = Math.ceil((tw + p * 2) * DPR); c.height = Math.ceil((fs * 1.35 + p * 2) * DPR);
  y.setTransform(DPR, 0, 0, DPR, p * DPR, p * DPR); y.font = f; y.textBaseline = 'top'; y.lineJoin = 'round'; y.lineWidth = fs * 0.3; y.strokeStyle = '#150b40'; y.strokeText(t, 0, 0); y.fillStyle = col; y.fillText(t, 0, 0); return NM[k] = { c: c, tw: tw, p: p, w: c.width / DPR, h: c.height / DPR }; }
function label(w) { if (w.lit < 0.8) return; var front = clamp((SP.z - w.z) / 3 + 0.95, 0, 1), id = w.d.id; if (front < 0.12) return; var fs = Math.round(clamp(w.sr * 0.5, 13, 21)), nm = name(w.d.name, fs, ST.healed[id] ? '#ffe27a' : '#fff'), tw = nm.tw, y = w.sy + w.sr * 1.22, bx = [w.sx - tw / 2 - 12, y - 3, w.sx + tw / 2 + 12, y + fs + 4];
  if (LB.some(function (b) { return bx[0] < b[2] && bx[2] > b[0] && bx[1] < b[3] && bx[3] > b[1]; }) || W.some(function (q) { return q !== w && q.z < w.z && Math.hypot(q.sx - w.sx, q.sy - y) < q.sr * 1.15; })) return; LB.push(bx);
  x.globalAlpha = front; x.drawImage(nm.c, w.sx - tw / 2 - nm.p, y - nm.p, nm.w, nm.h);
  if (!ST.healed[id] && !(ST.seen && ST.seen[id])) { var mx = w.sx + tw / 2 + 11, my = y + fs * 0.5; x.drawImage(glow('#c78bff'), mx - 13, my - 13, 26, 26); shard(x, mx, my, fs * 0.36, 0, '#c78bff'); }
  x.globalAlpha = 1; }
var HS = {};
function shaded(id, im) { var h = Math.min(im.height, 560), k = h / im.height, q = HS[id]; if (q && q._h === h) return q; var c = document.createElement('canvas'), y = c.getContext('2d'), m = Math.ceil(h * 0.05); c.width = Math.ceil(im.width * k) + m * 2; c.height = h + m * 2; y.shadowColor = '#0b0726'; y.shadowBlur = m * 0.8; y.drawImage(im, m, m, c.width - m * 2, h); c._h = h; c._m = m; return HS[id] = c; }
function hero(w, dt) { var im = IM['h' + w.d.id]; w.hp = clamp((w.hp || 0) + (mode === 'focus' && sel === w ? dt * 1.7 : -dt * 5), 0, 1); if (w.hp <= 0 || w.z < 0.3 || !im || !im.ok) return; var k = w.hp, b = k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) * (1 - k) : 1, r = w.sr, h = r * 1.5 * ease(k * 1.5) * b, wd = h * im.width / im.height, X = w.sx + r * 0.74, Y = w.sy + r * 1.3 + (1 - ease(k)) * r * 0.4;
  x.globalAlpha = clamp(k * 2, 0, 1); x.fillStyle = 'rgba(8,4,34,.55)'; x.beginPath(); x.ellipse(X, Y, wd * 0.42, h * 0.05, 0, 0, TAU); x.fill(); im = shaded(w.d.id, im); x.save(); x.translate(X, Y); h *= 1 + (REDUCE ? 0 : 0.012 * Math.sin(now * 2.4)); var mg = h / im._h * im._m; x.drawImage(im, -wd / 2 - mg, -h - mg, wd + mg * 2, h + mg * 2); x.restore(); x.globalAlpha = 1; }
function drawShards(dt) {
  if (holding && charge < 1 && Math.random() < 0.9) for (var q = 0; q < 2; q++) { var w0 = W[Math.floor(Math.random() * W.length)]; shards.push({ w: w0, t: 0, dur: rnd(0.55, 0.95), off: rnd(-0.6, 0.6), h: rnd(0.4, 1.8), s: rnd(0.06, 0.15), rot: rnd(0, 6), rv: rnd(-7, 7), inn: true }); }
  shards = shards.filter(function (s) { s.t += dt / s.dur; return s.t < 1; });
  shards.forEach(function (s) { if (s.t < 0) return; var k = s.inn ? 1 - s.t * s.t : 1 - Math.pow(1 - s.t, 2), a = s.w.a + spin + sway + s.off * Math.sin(k * Math.PI) * (s.inn ? 1.2 : 0.5) + (s.inn ? (1 - k) * 1.4 : 0), r = s.w.r * k, p = proj(Math.cos(a) * r, SP.y + (s.w.y - SP.y) * k + s.h * Math.sin(k * Math.PI), Math.sin(a) * r); if (p.z < 0.4 || hidden(p.x, p.y, p.z)) return; var z = s.s * p.k; x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.55; x.drawImage(glow(s.inn ? '#c78bff' : s.w.d.col), p.x - z * 3, p.y - z * 3, z * 6, z * 6); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; shard(x, p.x, p.y, z, s.rot + s.rv * s.t, s.inn ? '#a95cff' : s.w.d.col); });
}
function drawBolts(dt) { bolts = bolts.filter(function (b) { b.t += dt; return b.t < b.l; }); x.lineJoin = 'round'; x.lineCap = 'round'; bolts.forEach(function (b) { var a = 1 - b.t / b.l; x.beginPath(); b.p.forEach(function (p, i) { i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.globalAlpha = a * 0.4; x.strokeStyle = b.c; x.lineWidth = b.w * 4; x.stroke(); x.globalAlpha = a; x.strokeStyle = '#f3ecff'; x.lineWidth = Math.min(2.4, b.w); x.stroke(); }); x.globalAlpha = 1; }

/* ---------- one frame ---------- */
var roomy = 0, dimZ = 1, raf = 0, slow = 0, frames = 0, calm = 0, tint = [0, 0, 0];
function step(dt) {
  now += dt; if (mode === 'focus' && sel) spinT = Math.PI / 2 - sel.a + SIDE() + look; target();
  /* spin of the whole storm */
  if (spinT != null) { var df = ((spinT - spin + Math.PI) % TAU + TAU) % TAU - Math.PI; spin += df * (1 - Math.exp(-dt * (mode === 'focus' && ptr.drag && ptr.moved ? 13 : 4.2))); if (Math.abs(df) < 0.002 && mode !== 'focus') spinT = null; spinV = 0; }
  else if (!ptr.drag) { spin += spinV * dt; spinV *= Math.exp(-dt * 1.7); if (mode === 'sys' && !REDUCE && now - t0 > 6) spin += 0.012 * dt; }
  sway += ((REDUCE ? 0 : mx * 0.07 + 0.03 * Math.sin(now * 0.19)) - sway) * Math.min(1, dt * 2.5); if (mode !== 'sys') tilt *= Math.exp(-dt * 2);
  spinS += (clamp((spin - spinP) / Math.max(dt, 0.001), -4, 4) - spinS) * Math.min(1, dt * 7); spinP = spin;
  target(); var k = 1 - Math.exp(-dt * camK);
  /* you walk around the world: it stays in the middle while the storm turns behind it */
  if (mode === 'focus' && sel && LT.w === sel) { C.x += T.x - LT.x; C.z += T.z - LT.z; } LT.w = mode === 'focus' ? sel : null; LT.x = T.x; LT.z = T.z; ['x', 'y', 'z', 'p', 'cx', 'cy'].forEach(function (a) { C[a] += (T[a] - C[a]) * k; }); C.d = Math.exp(mix(Math.log(C.d), Math.log(T.d), k));
  if (shock.on) { shock.r += dt * 7.6; shock.a *= Math.exp(-dt * 0.75); if (shock.r > 18) { shock.on = false; shock.a = 0; } }
  if (holding) { charge = Math.min(1, charge + dt / 1.5); snd.level(charge); }
  W.forEach(function (w) { if (holding) w.lit = Math.min(w.lit, Math.max(0, 1 - charge * 1.5)); else if (shock.on) { if (shock.r > w.r && w.lit < 1) { if (w.lit === 0) { w.pop = 0; snd.ping(w.i); } w.lit = Math.min(1, w.lit + dt * 2.4); } } else if (mode !== 'intro' && mode !== 'ground' && w.lit < 1) w.lit = Math.min(1, w.lit + dt * 2); if (w.lit > 0) w.pop = Math.min(1, w.pop + dt * 2); });
  if (introAuto && mode === 'intro' && !holding && charge === 0 && !shock.on && now > introAuto) { introAuto = 0; hold(true); setTimeout(function () { hold(false); }, 1500); }
  L.forEach(function (l) { l.a *= Math.exp(-dt * 7); if (l.a < 0.02 && Math.random() < dt * (0.42 + charge * 5)) { var a = rnd(0, TAU), r = rnd(2.6, 10); l.x = Math.cos(a) * r; l.z = Math.sin(a) * r; l.a = rnd(0.7, 1.6); } });
  dimZ += ((mode === 'sys' ? 0.90 : mode === 'focus' ? 0.86 : 1) - dimZ) * Math.min(1, dt * 2);
  roomy += ((mode === 'focus' || mode === 'land' ? 1 : 0) - roomy) * Math.min(1, dt * 3.2);
  shake *= Math.exp(-dt * 3.4); var n = Object.keys(ST.healed).length; calm += (Math.min(1, n / Math.max(4, W.length)) - calm) * Math.min(1, dt * 1.5);
  var tc = (mode === 'focus' || mode === 'land') && sel ? rgb(sel.d.col) : [0, 0, 0]; for (var i = 0; i < 3; i++) tint[i] += (tc[i] / 255 - tint[i]) * Math.min(1, dt * 3);
  W.forEach(function (w) { var p = place(w), q = proj(p[0], p[1], p[2]); w.sx = q.x; w.sy = q.y; w.z = q.z; w.sr = w.rad * q.k; w.X = p[0]; w.Y = p[1]; w.Z = p[2];
    /* the painted ball turns: a slow rocking, the spin of the storm, your finger */
    var fo = mode === 'focus' && sel === w, ty = (REDUCE ? 0 : 0.26 * Math.sin(now * 0.33 + w.bob) + mx * 0.12) - spinS * 0.09 + (fo ? clamp(-look * 0.42, -0.5, 0.5) : 0); w.yaw = clamp((w.yaw || 0) + (ty - (w.yaw || 0)) * Math.min(1, dt * (fo && ptr.drag ? 14 : 3.4)), -0.55, 0.55); w.pitch = REDUCE ? 0 : 0.07 * Math.sin(now * 0.27 + w.bob * 2) + my * 0.07;
    /* the globe turns round; when you drag it, it goes where you go (in turns: 1 = all the way round) */ var lk = fo ? -look * 0.16 : 0; w.lk = (w.lk || 0) + (lk - (w.lk || 0)) * Math.min(1, dt * (fo && ptr.drag ? 14 : 3)); if (!(DIVE && sel === w)) { var free = w.seed * 0.13 + (REDUCE ? 0 : now * 0.0055); w.off = w.off || 0;
      /* you stand in front of it: the place where you will land turns towards you and stays there */ if (fo && w.d.spot) { var ho = (-0.10 - w.d.spot[1]) / TAU - 0.5 + (REDUCE ? 0 : 0.012 * Math.sin(now * 0.23)) - free; ho -= Math.round(ho - w.off); w.off += (ho - w.off) * (1 - Math.exp(-dt * 1.7)); }
      w.turn = free + w.off + w.lk + w.yaw * 0.06; } });
  if (DIVE && DIVE.v && sel) { sel.sx = DIVE.v.x; sel.sy = DIVE.v.y; sel.sr = DIVE.v.r; }
  var fc = (mode === 'focus' || mode === 'land') && sel; W.concat(SP).forEach(function (w) { var to = 1; if (fc && w !== sel) { var gap = Math.hypot(w.sx - sel.sx, w.sy - sel.sy) - (w.sr * (w === SP ? 1.25 : 1.5) + sel.sr * 1.45); if (w.z < 1.3 || (w.z < sel.z - 0.1 && gap < 0)) to = 0; else if (w !== SP && mode === 'focus' && wide() && w.sx + w.sr > Wd * 0.57 && w.sx - w.sr < Wd * 0.96 && Math.abs(w.sy - H * 0.52) < H * 0.24 + w.sr) to = 0.22; } if (w.fade == null) w.fade = 1; w.fade += (to - w.fade) * Math.min(1, dt * 6); if (w.fade < 0.02 && !to) w.fade = 0; });
  SP.yaw += ((REDUCE ? 0 : 0.16 * Math.sin(now * 0.24) + mx * 0.1) - spinS * 0.09 - SP.yaw) * Math.min(1, dt * 3); var s = proj(0, SP.y, 0); SP.sx = s.x; SP.sy = s.y; SP.z = s.z; SP.sr = SP.rad * s.k;
}
function render(dt) {
  var sx = shake > 0.01 && !REDUCE ? rnd(-9, 9) * shake : 0, sy = shake > 0.01 && !REDUCE ? rnd(-9, 9) * shake : 0;
  if (gl) { SP.gl = skin('storm', IM.storm, D.stormBody || [0.5, 0.5, 0.43], 1024); UP = 0; W.forEach(function (w) { w.gl = globe(w); });
    if (sel && sel.gl && render.hi !== sel.d.id) { var si = sel.d.id, sb = sel.d.body || [0.5, 0.53, 0.34], bg; if (!gl.globes || sel.flat) { render.hi = si; try { gl.tex('hi', IM['p' + si], sb, 1024); } catch (e) {} } else { bg = pic('G' + si, BASE + 'G_' + si + '.webp'); /* close by: the same map, twice as sharp */ if (bg.ok) { render.hi = si; try { if (!gl.globe('hi', IM['m' + si], sb, 1024, bg, IM['d' + si], IM.clouds, true)) render.hi = si + '-'; } catch (e) { render.hi = si + '-'; } } } }
    spots(); var FV = DIVE && DIVE.v; if (FV && FV.only) { gl.draw({ w: Wd, h: H, dpr: DPR * G3 * soft, scale: glS, p: C.p, fall: FV }); if (gl.lost) { gl = null; noGL = true; paintings(); } return; }
    var bw = W.filter(function (w) { return w.d.id === D.beacon; })[0], K = gl.bench.k || '', real = x, foc = (mode === 'focus' || mode === 'land') && sel, sc = C.d, list = [{ storm: true, key: 'storm', x: 0, y: SP.y, z: 0, rad: SP.rad, sx: SP.sx, sy: SP.sy, sr: SP.sr, depth: SP.z, col: [0.55, 0.36, 1], lit: 1, dim: SP.fade == null ? 1 : SP.fade, yaw: SP.yaw, pitch: 0, fog: foc ? clamp((SP.z - sc) * 0.05, 0, 0.5) : 0, seed: 3 }];
    W.forEach(function (w) { var c = w.rgb || (w.rgb = rgb(w.d.col).map(function (v) { return v / 255; })); list.push({ w: w, key: w.d.id, hi: foc && sel === w && render.hi === w.d.id ? 'hi' : null, x: w.X, y: w.Y, z: w.Z, rad: w.rad, sx: w.sx, sy: w.sy, sr: w.sr, pop: popOf(w), depth: w.z, col: c, lit: ease(w.lit), mark: FV && sel === w ? 1 - FV.al : 1, dim: FV && sel === w && FV.al >= 1 ? 0 : w.fade == null ? 1 : w.fade, yaw: w.yaw, pitch: w.pitch, turn: w.turn, lean: FV && sel === w ? DIVE.lean : lean(w), air: w.d.air, heal: !!ST.healed[w.d.id], seed: w.seed % 17, fog: clamp((w.z - sc) * 0.042 + 0.02, 0, 0.5) }); });
    /* the small things go into one batch: behind each world, in front of it, far away, and on top of everything */
    x = gl.pen; x.begin(); var far = [0, 0], i0; function span(f) { i0 = x.mark(); f(); return [i0, x.mark()]; }
    if (gl.bench.no2 !== 1) { if (mode === 'sys' || mode === 'intro') far = span(tethers); list.forEach(function (l) { var w = l.w; if (!w || w.z < 0.3 || w.sr < 1 || w.fade < 0.5) return; var solo = !foc || sel === w; if (FV && sel === w) return; l.back = span(function () { if (w === bw) beacon(w, true); if (solo && K.indexOf('p') < 0) living(w, false, w.sr, ease(w.lit)); }); l.front = span(function () { if (solo && K.indexOf('p') < 0) living(w, true, w.sr, ease(w.lit)); if (w === bw) beacon(w, false); if (solo) unrest(w); }); }); }
    var top = span(function () { if (gl.bench.no2 === 1) return; if (K.indexOf('d') < 0) dust(); drawStorm(); drawShards(dt); drawBolts(dt); W.forEach(function (w) { if (w.hp || sel === w) hero(w, dt); }); if (K.indexOf('l') < 0) labels(); }); x = real;
    gl.draw({ w: Wd, h: H, dpr: DPR * G3, scale: glS, p: C.p, ex: C.x, ey: C.y + C.d * Math.sin(C.p), ez: C.z + C.d * Math.cos(C.p), F: F, cx: C.cx, cy: C.cy, shx: sx, shy: sy, t: REDUCE ? 3 : now, spin: spin + sway, shockR: shock.r, shockA: shock.a, charge: REDUCE ? charge * 0.3 : charge, gold: calm, high: 1, dim: dimZ, near: mode === 'focus' ? 0.6 : 1, tx: C.x, tz: C.z, clear: roomy, tint: tint, f0: [L[0].x, L[0].z, REDUCE ? 0 : L[0].a], f1: [L[1].x, L[1].z, REDUCE ? 0 : L[1].a], far: far, near2: top, planets: list, fall: FV }); if (gl.lost) { gl = null; noGL = true; paintings(); } }
  /* the plain canvas is only needed for devices without 3D */
  var busy = !gl; if (busy || dirty) { x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, Wd, H); } if (busy !== dirty) cv.style.visibility = busy ? '' : 'hidden'; dirty = busy;
  if (!gl) flat(dt, sx, sy); if (busy) W.forEach(function (w) { if (w.hp || sel === w) hero(w, dt); });
  if (mode === 'focus' && sel) { var ay = Math.round(clamp(T.cy - 32, 60, H - 120)); if (ay !== render.ay) { render.ay = ay; el.wmPrev.style.setProperty('--ay', ay + 'px'); el.wmNext.style.setProperty('--ay', ay + 'px'); } }
}
var dirty = true, soft = 1, hard = 0.017;
function lean(w) { return clamp(0.10 + C.p * 0.45 - w.pitch * 0.6, -0.1, 0.8); }
/* the close-ups of the landing place: only for the world you stand in front of. The first look at a world also builds the fall itself */
var SPOT = { id: '', q: [] };
function spots() { /* back on the map: the close-ups leave the memory of the phone */ if (mode === 'sys' && SPOT.id && now - t0 > 4) unspot(); if (!gl.globes || !sel || sel.flat || !sel.d.spot || (mode !== 'focus' && mode !== 'land')) return; var id = sel.d.id, hurry = !!DIVE;
  if (SPOT.id !== id) { if (DIVE && DIVE.v) return; gl.unspot(); SPOT = { id: id, q: ['z1', 'z2', 'z3', 'w'], ok: 0 }; if (!gl.puffed) SPOT.q.unshift('puff'); ['z1', 'z2', 'z3'].forEach(function (k) { pic(k + id, BASE + k + '_' + id + '.webp'); }); if (ST.healed[id]) img('e' + id, BASE + 'e_' + id + '.webp'); }
  if (!hurry && (now - t0 < 1.1 || ptr.drag)) return; if (!SPOT.ok) { SPOT.ok = gl.fallOK() ? 1 : -1; return; } if (SPOT.ok < 0) return;
  for (var i = 0; i < SPOT.q.length; i++) { var k = SPOT.q[i], im = k === 'puff' ? IM.puff : k === 'w' ? IM['l' + id] : IM[k + id]; if (!im || !im.ok) continue; SPOT.q.splice(i, 1); try { gl.spot(k, im, (k === 'z3' || k === 'z2') && H * DPR * G3 > 1250 ? 2048 : 1024); } catch (e) {} return; } }
function unspot() { if (gl) try { gl.unspot(); } catch (e) {} SPOT = { id: '', q: [] }; }
function flat(dt, sx, sy) { x.fillStyle = '#0b0530'; x.fillRect(0, 0, Wd, H); for (var i = 0; i < 90; i++) { var r = 1.6 + i * 0.07, a = i * 0.42 - spin * -1 + now * 0.01, p = proj(Math.cos(a) * r, 0, Math.sin(a) * r); if (p.z < 0.4) continue; var pw = 1.9 * p.k; x.globalAlpha = 0.5; x.drawImage(puff(), p.x - pw, p.y - pw / 3, pw * 2, pw * 0.7); } x.globalAlpha = 1;
  x.translate(sx, sy); dust(); if (mode === 'sys' || mode === 'intro') tethers(); var bw = W.filter(function (w) { return w.d.id === D.beacon; })[0], all = W.slice(); all.push(SP); all.sort(function (a, b) { return b.z - a.z; });
  all.forEach(function (w) { if (w === SP) drawStorm(); else { if (w === bw) { outside([w]); beacon(w, true); x.restore(); beacon(w, false); } drawPlanet(w); } }); drawShards(dt); drawBolts(dt); labels(); x.setTransform(DPR, 0, 0, DPR, 0, 0); }
/* screens of 120 or 144 Hz: every second refresh, always the same rhythm. An uneven rhythm looks like lag even at a high number */
var vs = 0.0167, vT = 0, div = 1, tk = 0;
function beatOK(ts) { var g = (ts - vT) / 1000; vT = ts; if (g > 0.003 && g < 0.03) vs = g < vs ? vs * 0.8 + g * 0.2 : vs * 0.995 + g * 0.005; var want = vs < 0.0092 ? Math.max(2, Math.round(0.0162 / vs)) : 1; if (div < want) div = want; /* by the clock, not by counting: a late picture is never followed by an extra wait */ if (ts - tk < (div - 0.5) * vs * 1000) return false; tk = ts; return true; }
function loop(ts) { raf = requestAnimationFrame(loop); if (!beatOK(ts)) return; if (!last) last = ts; var raw = (ts - last) / 1000; last = ts; if (mode === 'land' && landed) { landFx(Math.min(raw, 0.05)); return; } var dt = Math.min(raw, 0.05); var c0 = performance.now(); if (DIVE && DIVE.fall) fallStep(dt); step(dt); render(dt); if (DIVE && !DIVE.fall) diveStep(dt); cpu = cpu * 0.95 + (performance.now() - c0) * 0.05; if (DIVE) { slow *= 0.9; /* the fall must be smooth above all: too slow = a little coarser, and it stays that way */ if (DIVE.v && DIVE.v.only) { hard = hard * 0.8 + raw * 0.2; if (hard > 0.036 && soft > 0.5) { soft *= 0.75; hard = 0.017; } } return; }
  /* slow phone: fewer storm pixels, never fewer worlds */
  frames++; if (frames > 45) { var goal = vs * div; slow = slow * 0.95 + (raw > Math.max(0.0245, goal * 1.45) ? 1 : 0) * 0.05; ms = ms * 0.96 + Math.min(raw, 0.2) * 0.04;
    /* room to spare: one step sharper. Too slow: one step softer, but only if that really makes it faster; otherwise the sharp picture comes back */
    if (tryT && ++tryN > 80) { if (ms > tryT * 0.88) { lv = Math.max(0, lv - 1); keep = now + 90; sizeGL(); } tryT = 0; sharp = 0; }
    if (!tryT && lv > 0 && ms < goal * 1.07 && (bad[lv - 1] || 0) < now) { if (++sharp > 150) { lv--; sharp = 0; sizeGL(); } } else sharp = 0;
    if (!tryT && now > keep && slow > 0.5 && lv < LV.length - 1) { tryT = ms; tryN = 0; slow = 0; bad[lv] = now + 40; lv++; sizeGL(); } } }

/* ---------- going somewhere ---------- */
function hint(b, s, ms) { el.wmHint.innerHTML = '<b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : ''); el.wmHint.classList.add('on'); clearTimeout(hint.t); if (ms) hint.t = setTimeout(function () { el.wmHint.classList.remove('on'); }, ms); }
function unhint() { clearTimeout(hint.t); el.wmHint.classList.remove('on'); }
/* close to a world the Storm Planet stays visible, but to the side */
function SIDE() { return wide() ? -0.5 : 0.36; }
function go(m, w, fast) {
  if (m !== 'land' && (m !== 'focus' || w !== sel)) { look = 0; lookP = 0; }
  var was = mode; mode = m; t0 = now; acc = 0; if (m !== 'focus' && m !== 'land') sel = null; if (w) sel = w; camK = m === 'land' ? 5 : m === 'sys' && (was === 'intro' || was === 'ground') ? 1.9 : 3.2;
  el.wmCard.classList.toggle('on', m === 'focus'); el.wmPrev.classList.toggle('on', m === 'focus'); el.wmNext.classList.toggle('on', m === 'focus');
  if (m !== 'land') { undive(); el.wmLand.classList.remove('on'); landed = false; }
  if (m === 'focus') { unhint(); spinT = Math.PI / 2 - sel.a + SIDE(); ST.last = sel.d.id; save(); card(sel); img('l' + sel.d.id, BASE + 'l_' + sel.d.id + '.webp'); snd.whoosh(); }
  if (m === 'sys') { unhint(); spinT = null; if (was === 'focus' || was === 'land') zoom = 1; }
  if (m === 'land') { ST.seen = ST.seen || {}; ST.seen[sel.d.id] = 1; save(); openLand(sel, fast); }
  root.classList.toggle('cine', m === 'intro'); root.dataset.m = m;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function canPlay(w) { return !!(w.d.chapter && typeof w.d.chapter === 'function') && D.order.every(function (id) { return id === w.d.id || ST.healed[id] || D.order.indexOf(id) > D.order.indexOf(w.d.id) && D.order.indexOf(w.d.id) >= 0; }); }
function card(w) { var d = w.d; el.wmCard.style.setProperty('--c', d.col);
  el.wmCard.innerHTML = '<h2>' + esc(d.name) + '</h2><div class="who">World of ' + esc(d.hero) + '</div><div class="tx">' + (ST.healed[d.id] && helped(d.id) ? '<b>Orvan:</b> ' + esc(helped(d.id)) : esc(d.trouble)) + '</div><div class="row"><button class="go" id="wmGo">Land here</button></div>';
  E('wmGo').onclick = function () { snd.tap(); go('land', w); }; }
function around(dir) { var a = W.slice().sort(function (p, q) { return ang(p) - ang(q); }), i = a.indexOf(sel); return a[(i + dir + a.length) % a.length]; }
function ang(w) { return ((-w.a % TAU) + TAU) % TAU; }

/* ---------- on the ground of a world ---------- */
var landed = false, lc, lx, lp = [], lw = null;
var LFX = { snow: ['#ffffff', 0, 60, 26, 3], ember: ['#ffa52e', 1, -90, 30, 2.6], leaf: ['#9cf26a', 0, 34, 30, 4], firefly: ['#ffb0ff', 1, -10, 14, 5], gravity: ['#b9a8ff', 0, 0, 0, 4], bats: ['#ff6a84', 1, -16, 16, 4], beam: ['#f0ffa0', 1, 10, 40, 2.4], toxic: ['#bdf03a', 1, -24, 12, 16], pulse: ['#ff9d96', 1, -30, 8, 5] };
function openLand(w, fast) { unhint(); lw = w; var d = w.d, o = el.wmLand; o.style.setProperty('--c', d.col); var pic = 'url("' + BASE + 'l_' + d.id + '.webp")';
  o.innerHTML = '<div class="pic"><i></i></div><div class="sh"></div><canvas id="wmLc"></canvas><div class="act"></div>'; o.querySelector('.pic').style.backgroundImage = pic;
  lc = E('wmLc'); lc.width = Math.round(Wd * DPR); lc.height = Math.round(H * DPR); lx = lc.getContext('2d'); lp = []; for (var i = 0; i < 46; i++) lp.push({ x: Math.random() * Wd, y: Math.random() * H, s: rnd(0.4, 1), p: rnd(0, 6) });
  function there() { if (mode === 'land' && sel === w && !landed) { landed = true; if (!(window.COTS_STORIES && COTS_STORIES.land(d, o, STORY))) talk(w, 0); } }
  if (!fast && !REDUCE) { dive(w, o, there); return; }
  snd.land(); if (fast) o.classList.add('on'); setTimeout(function () { if (mode !== 'land') return; o.classList.add('on'); }, 260); setTimeout(there, fast ? 60 : 900); }
/* ---------- the fall (25-12, Jeffrey: a clean zoom, one natural movement): planet, land, village from the air, a cloud, village ----------
   A real camera (FS_V in worlds_gl.js). The distance to the ground shrinks by the same part every moment, so it always feels equally fast; it starts softly.
   The planet turns its landing place towards you, the camera steers to it, leans forward near the ground and flies into a cloud. When the cloud opens you stand
   in the village, and the painting comes to rest exactly where the story shows it. A tap skips it. */
function fallNew(w) { if (!gl || !w.gl || w.flat || !w.d.spot || !gl.has(w.d.id) || !gl.fallOK()) return null;
  var la = w.d.spot[0], lo = w.d.spot[1] + Math.PI, C0 = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], E0 = [Math.cos(lo), 0, -Math.sin(lo)], N0 = [C0[1] * E0[2] - C0[2] * E0[1], C0[2] * E0[0] - C0[0] * E0[2], C0[0] * E0[1] - C0[1] * E0[0]];
  /* how the globe stands now, seen from the landing place */
  var le = lean(w), s = Math.sin(le), c = Math.cos(le), f = TAU * w.turn, sf = Math.sin(f), cf = Math.cos(f), M = [[cf, s * sf, -c * sf], [0, c, s], [sf, -s * cf, c * cf]], R = [E0, N0, C0].map(function (a) { return [0, 1, 2].map(function (j) { return a[0] * M[0][j] + a[1] * M[1][j] + a[2] * M[2][j]; }); });
  var an = Math.acos(clamp((R[0][0] + R[1][1] + R[2][2] - 1) / 2, -1, 1)), q = 2 * Math.sin(an), ax = q > 1e-5 ? [(R[2][1] - R[1][2]) / q, (R[0][2] - R[2][0]) / q, (R[1][0] - R[0][1]) / q] : [0, 1, 0], sp = Math.sin(C.p), cp = Math.cos(C.p), dx = -w.X, dy = 0.5 - w.Y, dz = -w.Z, l = Math.hypot(dx, dy, dz) || 1, again = ST.dove && ST.dove[w.d.id];
  return { X: w.sx, Y: w.sy, R: w.sr * popOf(w), ax: ax, an: an, le: le, fall: again ? 1.95 : 2.75, open: again ? 0.8 : 1.05, soft: again ? 0.55 : 0.75, flow: 0, end: !!ST.healed[w.d.id],
    v: { id: w.d.id, air: (w.d.air || [0.95, 0.97, 1.1, 0.5]), col: w.rgb || rgb(w.d.col).map(function (v) { return v / 255; }), co: [dx / l, (dy * cp - dz * sp) / l, (dy * sp + dz * cp) / l], heal: !!ST.healed[w.d.id], hs: (w.seed % 17) * 0.137, B: new Float32Array([].concat(E0, N0, C0)), M: null, G: null, pic: [0, 0, 1, 1], al: 0, x: w.sx, y: w.sy, r: w.sr, lit: ease(w.lit) } }; }
function fallStep(dt) { var S = DIVE, w = S.w, F0 = S.fall, v = F0.v; if (mode !== 'land' || sel !== w) { undive(); return; } if (!gl) return fallEnd(S); /* 3D is gone: straight to the village */ S.k += dt;
  var ready = SPOT.id === w.d.id && SPOT.q.filter(function (k) { return k !== 'w'; }).length === 0; if (S.t > 90) return fallEnd(S); if (S.t > 0 || ready || S.k > 1.3) S.t = Math.max(S.t, 0.0001);
  /* in the cloud it waits for the painting, if that is still on its way */
  var Td = F0.fall, dom = F0.end || S.pc.classList.contains('csEnd'), seen = dom || gl.spots.indexOf('w') >= 0; if (S.t > 0) S.t = S.t < Td + 0.02 || seen || S.k > 6 ? S.t + dt : S.t; var t = S.t; if (t > Td + F0.open) return fallEnd(S);
  if (!seen && S.k > 6) dom = true;
  /* how far: 0 = the map, 1 = in the cloud */
  var so = F0.soft, u = clamp(t / so, 0, 1), way = t < so ? so * (u * u * u - u * u * u * u / 2) : t - so / 2, p = Math.min(1.04, way / (Td - so / 2)), f = 0.92 * Math.max(H, Wd * 0.62), D0 = Math.sqrt(Math.pow(f / F0.R, 2) + 1), h0 = D0 - 1, h = h0 * Math.exp(Math.log(0.0168 / h0) * p), rad = f / Math.sqrt(h * h + 2 * h);
  var tu = Math.pow(h / h0, 0.8) * (1 - ease(p / 0.72)), a = F0.an * tu, c = Math.cos(a), s = Math.sin(a), k = 1 - c, X = F0.ax[0], Y = F0.ax[1], Z = F0.ax[2];
  v.M = new Float32Array([c + X * X * k, Y * X * k + Z * s, Z * X * k - Y * s, X * Y * k - Z * s, c + Y * Y * k, Z * Y * k + X * s, X * Z * k + Y * s, Y * Z * k - X * s, c + Z * Z * k]); v.G = [v.M[6], v.M[7], a < 1e-6 ? 0 : v.M[8] - 1];
  v.x = mix(F0.X, Wd / 2, ease(p / 0.55)); v.y = mix(F0.Y, H * 0.5, ease(p / 0.55)); v.f = f; v.h = h; v.t = now; v.tilt = 0.74 * ease((p - 0.60) / 0.40); v.flat = 1 - ease(t / 0.6); v.al = clamp(t / 0.28, 0, 1);
  var full = rad > 1.12 * Math.hypot(Math.max(v.x, Wd - v.x), Math.max(v.y, H - v.y)); v.r = full ? 0 : rad; if (full) v.flat = 0; v.only = full && v.al >= 1; var lh = Math.log(h); v.near = ease((Math.log(2.2) - lh) / 2.9); v.deck = ease((Math.log(0.62) - lh) / 1.3);
  /* the cloud and the village */
  var o = clamp((t - Td) / F0.open, 0, 1); v.bank = o > 0 ? (dom ? 1 : 1 - 0.22 * clamp(o / 0.10, 0, 1) - 0.78 * Math.pow(clamp((o - 0.06) / 0.64, 0, 1), 0.85)) : clamp((t - Td + 0.52) / 0.62, 0, 1); v.village = o > 0 && !dom; v.away = Math.pow(1 - o, 1.9); F0.flow += dt * (o > 0 ? 0.30 + 0.75 * Math.pow(1 - o, 2) : 0.55 + 0.5 * v.bank); v.flow = F0.flow;
  var im = IM['l' + w.d.id], iw = im && im.naturalWidth || 865, ih = im && im.naturalHeight || 1297, bw = Wd * 1.08 * 1.02, bh = H * 1.08 * 1.02, sc = Math.max(bw / iw, bh / ih); v.pic = [Wd / 2 - iw * sc / 2, H / 2 - bh / 2 + (bh - ih * sc) * 0.30, iw * sc, ih * sc];
  if (!S.s && t > Td - 0.12) { S.s = 1; snd.land(); } S.pc.style.opacity = dom ? ease((o - 0.05) / 0.85).toFixed(3) : ease((o - 0.86) / 0.12).toFixed(3); }
function fallEnd(S) { undive(); S.o.classList.add('on'); S.there(); }
/* ---------- the simple dive, for cards without the fall: planet, clouds, village, in one movement ----------
   The village picture starts as a small round spot on the globe and grows together with it, always at the same speed for the eye.
   The picture of the globe itself is only made bigger (CSS), so this costs a phone nothing. A tap skips it. */
var DIVE = null, FOG = {};
function fog(col) { var k = col.join(); if (FOG[k]) return FOG[k]; var c = document.createElement('canvas'); c.width = c.height = 512; var y = c.getContext('2d'), i; for (i = 0; i < 90; i++) { var a = rnd(0, TAU), q = 256 * (0.30 + 0.42 * Math.sqrt(Math.random())), z = rnd(26, 70), X = 256 + Math.cos(a) * q, Y = 256 + Math.sin(a) * q, l = 0.72 + 0.28 * Math.random(), g = y.createRadialGradient(X, Y, 0, X, Y, z), t = 'rgba(' + col.map(function (v) { return Math.min(255, Math.round(v * 235 * l)); }).join() + ','; g.addColorStop(0, t + '.42)'); g.addColorStop(0.5, t + '.19)'); g.addColorStop(1, t + '0)'); y.fillStyle = g; y.fillRect(X - z, Y - z, z * 2, z * 2); } return FOG[k] = c; }
function copyOf(c) { var o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o; }
function dive(w, o, there) { var fa = fallNew(w); if (fa) { var pq = o.querySelector('.pic'); o.classList.add('dive'); try { if (window.COTS_STORIES && COTS_STORIES.dress) COTS_STORIES.dress(w.d.id, o); } catch (e) {} pq.style.setProperty('transform', 'scale(1.02)', 'important');
    fa.end = /e_[a-z]+\.webp/.test(pq._u || ''); /* a helped world with its new picture: that one is laid out by the story, so it fades in out of the cloud */
    DIVE = { w: w, o: o, pc: pq, f: [], there: there, t: 0, k: 0, s: 0, fall: fa, v: fa.v, lean: fa.le }; fallStep(0); ST.dove = ST.dove || {}; ST.dove[w.d.id] = 1; save(); snd.whoosh(); o.onclick = function () { if (DIVE) DIVE.t = 99; }; return; }
  var d = w.d, air = (d.air || [1, 1, 1]).slice(0, 3).map(function (v, i) { return v * 0.55 + [0.62, 0.60, 0.95][i] * 0.45; }), pc = o.querySelector('.pic'), f1 = copyOf(fog(air)), f2 = copyOf(fog(air)); f1.className = f2.className = 'fog'; o.insertBefore(f1, o.querySelector('.act')); o.insertBefore(f2, o.querySelector('.act')); o.classList.add('dive');
  try { if (window.COTS_STORIES && COTS_STORIES.dress) COTS_STORIES.dress(d.id, o); } catch (e) {}
  /* where is the village on the picture? (always at 40% of the painting) */
  var im = img('l' + d.id, BASE + 'l_' + d.id + '.webp'), pw = Wd * 1.08, ph = H * 1.08, ih = Math.max(ph, pw * 1.5), vy = clamp((ih * 0.40 - (ih - ph) * 0.30) / ph, 0.30, 0.66);
  DIVE = { w: w, o: o, pc: pc, f: [f1, f2], im: im, there: there, t: 0, k: 0, T: ST.dove && ST.dove[d.id] ? 1.45 : 2.3, vy: vy, m: 0.27 * Math.min(pw, ph), s: 0 }; ST.dove = ST.dove || {}; ST.dove[d.id] = 1; save(); snd.whoosh(); o.onclick = function () { if (DIVE) DIVE.t = 99; }; }
function undive() { var v = DIVE; DIVE = null; [el.wmGL, el.wmCv].forEach(function (c) { if (c) { c.style.transform = ''; c.style.transformOrigin = ''; } }); if (!v) return; v.o.classList.remove('dive'); v.pc.style.removeProperty('transform'); v.pc.style.removeProperty('transform-origin'); v.pc.style.opacity = v.pc.style.webkitMaskImage = v.pc.style.maskImage = ''; v.f.forEach(function (f) { f.remove(); }); v.o.onclick = null; }
function diveStep(dt) { var v = DIVE, w = v.w; if (mode !== 'land' || sel !== w) { undive(); return; } v.k += dt; if ((v.im.ok || v.k > 1.4) || v.t > 90) v.t += dt; /* the picture must be there first */
  var p = clamp((v.t - 0.30) / (v.T - 0.30), 0, 1), e = p * p * (3 - 2 * p); e = e * 0.75 + p * 0.25; if (p >= 1) { undive(); v.o.classList.add('on'); v.there(); return; }
  var R = Math.max(20, w.sr), X = w.sx, Y = w.sy + R * 0.10, r0 = R * 0.20, k = Math.exp(Math.log(r0 / v.m) * (1 - e) + Math.log(1.02) * e), S = k * v.m / r0, cx = Wd / 2, cy = -0.04 * H + H * 1.08 * v.vy, q = e * e * (3 - 2 * e), Qx = X + (cx - X) * q, Qy = Y + (cy - Y) * q;
  [el.wmGL, el.wmCv].forEach(function (c) { c.style.transformOrigin = X + 'px ' + Y + 'px'; c.style.transform = 'translate(' + (Qx - X).toFixed(1) + 'px,' + (Qy - Y).toFixed(1) + 'px) scale(' + S.toFixed(4) + ')'; });
  var a = v.pc.style, g = 1.15 + 6 * Math.pow(clamp((e - 0.35) / 0.5, 0, 1), 2), z = clamp((k - 0.92) / 0.09, 0, 1), pw = Wd * 1.08, ph = H * 1.08, rx = Math.min(v.m * g, pw * 0.5) + pw * 2 * z * z, ry = Math.min(v.m * g, ph * Math.min(v.vy, 1 - v.vy)) + ph * 2 * z * z; /* never up to the edge of the picture before that edge is off the screen */ a.setProperty('transform-origin', '50% ' + (v.vy * 100) + '%'); a.setProperty('transform', 'translate(' + (Qx - cx).toFixed(1) + 'px,' + (Qy - cy).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')', 'important'); a.opacity = clamp((e - 0.03) / 0.22, 0, 1).toFixed(3);
  a.webkitMaskImage = a.maskImage = 'radial-gradient(' + rx.toFixed(0) + 'px ' + ry.toFixed(0) + 'px at 50% ' + (v.vy * 100).toFixed(1) + '%,#000 38%,transparent 100%)';
  v.f.forEach(function (f, i) { var u = clamp((e - (0.10 + i * 0.20)) / 0.62, 0, 1); f.style.opacity = (Math.sin(u * Math.PI) * 0.95).toFixed(3); f.style.transform = 'translate(' + (Qx - Wd / 2).toFixed(0) + 'px,' + (Qy - H / 2).toFixed(0) + 'px) rotate(' + (i ? 70 : 0) + 'deg) scale(' + (0.12 + 2.6 * u * u).toFixed(3) + ')'; });
  if (!v.s && e > 0.55) { v.s = 1; snd.land(); } }
/* what a story may use: see stories.js */
var STORY = { fit: function (A) { fit(A); }, snd: null, go: function (m) { go(m); }, hint: function (a, b, ms) { if (mode === 'sys') hint(a, b, ms); }, fly: function (id) { var w = W.filter(function (q) { return q.d.id === id; })[0]; go('sys'); if (w) setTimeout(function () { if (mode === 'sys') go('focus', w); }, 700); } };
function talk(w, k) { var d = w.d, A = el.wmLand.querySelector('.act'), L3 = [{ n: d.hero, c: d.col, s: d.heroLine, im: heroSrc(d.id), side: 'l' }, { n: '???', c: '#b9a8ff', s: d.rival, im: BASE + 'rival.webp', side: 'r', dark: 1 }];
  if (k < L3.length) { var l = L3[k]; A.innerHTML = '<img class="her ' + l.side + (l.dark ? ' dark' : '') + '" alt="" src="' + l.im + '"><div class="bx"><div class="say" style="--c:' + l.c + '"><div class="nm ' + l.side + '">' + esc(l.n) + '</div>' + esc(l.s) + '<span class="nx">Tap to continue</span></div></div>'; fit(A); el.wmLand.onclick = function () { snd.tap(); talk(w, k + 1); }; return; }
  el.wmLand.onclick = null; var play = canPlay(w), t = play ? 'Help ' + d.name : ST.healed[d.id] ? d.name + ' is safe' : 'Chapter in the making';
  A.innerHTML = '<img class="her l" alt="" src="' + heroSrc(d.id) + '"><div class="bx"><div class="end"><h3>' + esc(t) + '</h3><p>' + (play || ST.healed[d.id] ? '' : esc(d.map ? 'We are still building this story. Its arena is open: come and train.' : 'We are still building this story. ' + d.hero + ' is waiting for you.')) + '</p><div class="row">' + (play ? '<button class="go" id="wmPlay">Start</button>' : d.map ? '<button class="go" id="wmArena">Try the arena</button>' : '') + '<button class="go2" id="wmFly">Fly on</button></div></div></div>'; fit(A);
  E('wmFly').onclick = function (e) { e.stopPropagation(); snd.tap(); go('sys'); }; var b = E('wmArena'); if (b) b.onclick = function (e) { e.stopPropagation(); snd.tap(); arena(w); }; b = E('wmPlay'); if (b) b.onclick = function (e) { e.stopPropagation(); close(true); d.chapter(); }; }
function fit(A) { var b = A.querySelector('.bx'); function f() { el.wmLand.style.setProperty('--bx', (H - b.getBoundingClientRect().top - 6) + 'px'); } f(); setTimeout(f, 60); }
function landFx(dt) { now += dt; if (!lx) return; var q = LFX[lw.d.fx] || LFX.snow, g = lw.d.fx === 'gravity' ? 60 * Math.sin(now * 0.8) : q[2]; lx.setTransform(DPR, 0, 0, DPR, 0, 0); lx.clearRect(0, 0, Wd, H); if (q[1]) lx.globalCompositeOperation = 'lighter'; lp.forEach(function (p) { p.y += g * p.s * dt; p.x += Math.sin(now * 0.8 + p.p) * q[3] * p.s * dt; if (p.y > H + 20) p.y = -10; if (p.y < -20) p.y = H + 10; if (p.x > Wd + 10) p.x = -5; if (p.x < -10) p.x = Wd + 5; var s = q[4] * p.s; if (q[1]) { lx.globalAlpha = 0.45 + 0.45 * Math.sin(now * 2 + p.p); s *= 2.4; lx.drawImage(glow(q[0]), p.x - s, p.y - s, s * 2, s * 2); } else { lx.globalAlpha = 0.8 * p.s; lx.fillStyle = q[0]; lx.beginPath(); lx.ellipse(p.x, p.y, s, s * (lw.d.fx === 'leaf' ? 0.45 : 1), now + p.p, 0, TAU); lx.fill(); } }); lx.globalAlpha = 1; lx.globalCompositeOperation = 'source-over'; }
function arena(w) { ST.last = w.d.id; save(); if (OPT.onArena) { var r = OPT.onArena(w.d); if (r !== false) close(true); } }

/* ---------- the ground of the Storm Planet ---------- */
function ground(first) { mode = 'ground'; root.dataset.m = 'ground'; sel = null; target(); ['x', 'y', 'z', 'd', 'p', 'cx', 'cy'].forEach(function (k) { C[k] = T[k]; }); landed = false; el.wmCard.classList.remove('on'); el.wmPrev.classList.remove('on'); el.wmNext.classList.remove('on'); unhint();
  var o = el.wmLand; o.style.setProperty('--c', '#c9a8ff'); o.innerHTML = '<div class="pic"><i></i></div><div class="sh"></div><div class="act"></div>'; o.querySelector('.pic').style.backgroundImage = 'url("' + BASE + 'l_storm.webp")'; o.classList.add('on');
  var A = o.querySelector('.act'), Ls = first ? D.orvan : [(window.COTS_STORIES && COTS_STORIES.orvan()) || 'Back again? Good. The kettle is still warm.'], k = 0;
  function off() { o.onclick = null; o.classList.remove('on'); if (first || !ST.intro) { mode = 'intro'; t0 = now; root.classList.add('cine'); camK = 1.5; W.forEach(function (w) { w.lit = 0; w.pop = 0; }); setTimeout(function () { if (mode === 'intro' && !shock.on && !holding) hint('Hold the Storm Planet', 'Then let go.'); }, 1500); introAuto = now + 4.5; } else go('sys'); }
  function show() { if (!first && k === 0) { A.innerHTML = '<img class="her r" alt="" src="' + (OPT.orvan || BASE + 'orvan.webp') + '"><div class="bx"><div class="say"><div class="nm r">Orvan</div>' + Ls[0] + '</div><div class="row">' + (OPT.onChapter1 ? '<button class="go2" id="wmC1">Chapter 1</button>' : '') + '<button class="go" id="wmUp">Into the storm</button></div></div>'; fit(A); var c = E('wmC1'); if (c) c.onclick = function (e) { e.stopPropagation(); close(true); OPT.onChapter1(); }; E('wmUp').onclick = function (e) { e.stopPropagation(); snd.tap(); off(); }; return; }
    A.innerHTML = '<img class="her r" alt="" src="' + (OPT.orvan || BASE + 'orvan.webp') + '"><div class="bx"><div class="say"><div class="nm r">Orvan</div>' + Ls[k] + '<span class="nx">Tap to continue</span></div></div>'; fit(A); }
  show(); if (first) o.onclick = function () { snd.tap(); k++; if (k >= Ls.length) off(); else show(); }; }

/* ---------- fingers, mouse, keys ---------- */
var ptr = { m: {}, n: 0, drag: false }, acc = 0;
function hit(px, py) { var b = null, bd = 1e9; W.forEach(function (w) { if (w.lit < 0.5 || w.z < 0.3 || w.fade < 0.5) return; var d = Math.hypot(px - w.sx, py - w.sy) - Math.max(w.sr * 1.15, 28); if (d < 0 && (b === null || w.z < b.z)) { b = w; bd = d; } }); if (mode === 'sys' || mode === 'intro') { var s = Math.hypot(px - SP.sx, py - SP.sy); if (s < SP.sr * 1.1 && (!b || b.z > SP.z)) return SP; } return b; }
function zoomBy(f, px, py) { if (mode === 'sys') { zoom *= f; if (zoom > 1.75) { var w = hit(px, py), best = null; if (w === SP) { zoom = 1; ground(false); return; } if (!w) { W.forEach(function (q) { var d = Math.hypot(q.sx - px, q.sy - py); if (!best || d < best.d) best = { d: d, w: q }; }); w = best.w; } zoom = 1; go('focus', w); } zoom = clamp(zoom, 0.6, 1.8); }
  else if (mode === 'focus') { acc += Math.log(f); if (acc < -0.28) go('sys'); else if (acc > 0.42) go('land', sel); }
  else if (mode === 'land') { acc += Math.log(f); if (acc < -0.28) go('focus', sel); } }
function bind() {
  root.addEventListener('pointerdown', function (e) { snd.wake(); if (e.target.closest('button') || e.target.closest('#wmLand')) return; ptr.m[e.pointerId] = { x: e.clientX, y: e.clientY }; ptr.n = Object.keys(ptr.m).length; ptr.sx = e.clientX; ptr.sy = e.clientY; ptr.t = performance.now(); ptr.moved = false; ptr.v = 0; ptr.drag = true; ptr.yaw = 0; if (ptr.n === 1 && (mode === 'sys' || mode === 'intro') && !shock.on && hit(e.clientX, e.clientY) === SP) { clearTimeout(ptr.h); ptr.h = setTimeout(function () { if (ptr.n === 1 && !ptr.moved) { introAuto = 0; hold(true); } }, mode === 'intro' ? 60 : 260); } if (ptr.n === 2) { clearTimeout(ptr.h); hold(false); ptr.pd = pd(); } });
  window.addEventListener('pointermove', function (e) { var p = ptr.m[e.pointerId]; if (e.pointerType === 'mouse' && isOpen()) { mx = clamp(e.clientX / Math.max(1, Wd) * 2 - 1, -1, 1); my = clamp(e.clientY / Math.max(1, H) * 2 - 1, -1, 1); } if (!p) return; var dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 9) { ptr.moved = true; if (!holding) clearTimeout(ptr.h); } if (ptr.n >= 2) { ptr.moved = true; var d = pd(); if (ptr.pd) zoomBy(d / ptr.pd, (ptr.sx + e.clientX) / 2, (ptr.sy + e.clientY) / 2); ptr.pd = d; return; } if (holding || !ptr.moved) return; if (mode === 'focus' && sel) { var S0 = SIDE(); look = clamp(look - dx / Math.max(90, sel.sr * 1.9), -1.9 - S0, 1.9 - S0); lookP = clamp(lookP + dy / Math.max(140, sel.sr * 3), -0.2, 0.75); return; } if (mode === 'sys') { tilt = clamp(tilt + dy * 0.0032, Wd > H ? -0.30 : -0.36, Wd > H ? 0.55 : 0.40); spinT = null; /* front of the disc follows the finger; behind the Storm Planet it goes the other way, like a real wheel */ var s = ptr.sy < SP.sy - SP.sr * 0.6 ? 1 : -1, v = s * dx / (Math.max(200, Math.min(Wd, H)) * 0.42); spin += v; var tt = performance.now(), dl = Math.max(8, tt - (ptr.lt || tt - 16)); ptr.lt = tt; ptr.v = ptr.v * 0.6 + v / dl * 1000 * 0.4; } });
  function up(e) { if (!ptr.m[e.pointerId]) return; delete ptr.m[e.pointerId]; var two = ptr.n >= 2; ptr.n = Object.keys(ptr.m).length; clearTimeout(ptr.h); if (ptr.n) return; ptr.drag = false; ptr.pd = 0; ptr.yaw = 0; if (holding) { if (mode === 'intro' && charge < 0.36) { setTimeout(function () { hold(false); }, 800); return; } hold(false); return; } if (two) return; if (ptr.moved) { if (mode === 'sys') spinV = performance.now() - (ptr.lt || 0) < 80 ? clamp(ptr.v, -5, 5) : 0; if (mode === 'focus') { var dx = e.clientX - ptr.sx, dy = e.clientY - ptr.sy; /* a quick swipe flies on, a slow drag only turns the planet */ if (performance.now() - ptr.t < 420 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { var nx = around(dx < 0 ? 1 : -1); nx.yaw = dx < 0 ? 0.55 : -0.55; go('focus', nx); } } return; } if (e.type === 'pointercancel') return; var h = hit(e.clientX, e.clientY); if (h === SP) { if (mode === 'sys') { snd.tap(); ground(false); } } else if (h) { if (mode === 'focus' && h === sel) go('land', sel); else if (mode !== 'intro') go('focus', h); } else if (mode === 'focus') go('sys'); }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  root.addEventListener('wheel', function (e) { e.preventDefault(); zoomBy(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0016), e.clientX, e.clientY); }, { passive: false });
  el.wmLand.addEventListener('touchmove', function (e) { if (e.touches.length === 2) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (el.ld) zoomBy(d / el.ld, 0, 0); el.ld = d; } }, { passive: true }); el.wmLand.addEventListener('touchend', function () { el.ld = 0; });
  root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  el.wmBack.onclick = function () { snd.tap(); back(); }; el.wmHome.onclick = function () { snd.tap(); close(); };
  el.wmPrev.onclick = function () { go('focus', around(-1)); }; el.wmNext.onclick = function () { go('focus', around(1)); };
  window.addEventListener('keydown', function (e) { if (!isOpen()) return; var k = e.key; if (k === 'Escape') { back(); e.stopPropagation(); } else if (mode === 'focus' && (k === 'ArrowRight' || k === 'ArrowLeft')) go('focus', around(k === 'ArrowRight' ? 1 : -1)); else if (mode === 'sys' && (k === 'ArrowRight' || k === 'ArrowLeft')) { spinT = null; spinV = clamp(spinV + (k === 'ArrowRight' ? -0.9 : 0.9), -4, 4); } else if (k === 'Enter' && !(e.target.closest && e.target.closest('button'))) { if (mode === 'focus') go('land', sel); else if (mode === 'sys') go('focus', W.slice().sort(function (a, b) { return a.z - b.z; })[0]); else if (el.wmLand.onclick) el.wmLand.onclick(e); } });
  document.addEventListener('visibilitychange', function () { last = 0; if (document.hidden) snd.charge(false); });
}
function pd() { var k = Object.keys(ptr.m), a = ptr.m[k[0]], b = ptr.m[k[1]]; return a && b ? Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) : 0; }
function back() { if (mode === 'land') go('focus', sel); else if (mode === 'focus') go('sys'); else close(); }

/* ---------- sound: small synth, follows the game's own mute switch ---------- */
var snd = (function () { var A = null, m = null, ch = null; function off() { try { return localStorage.getItem('pinstorm7-mute') === '1' || localStorage.getItem('pinstorm7-mute') === 'true'; } catch (e) { return false; } }
  function ctx() { if (off()) return null; if (!A) { var K = window.AudioContext || window.webkitAudioContext; if (!K) return null; try { A = new K(); } catch (e) { return null; } m = A.createGain(); m.gain.value = 0.5; m.connect(A.destination); } return A; }
  function noise(d) { var b = A.createBuffer(1, A.sampleRate * d, A.sampleRate), a = b.getChannelData(0); for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; var s = A.createBufferSource(); s.buffer = b; return s; }
  function tone(f, d, v, ty, f2, at) { if (!ctx() || A.state !== 'running') return; var t = A.currentTime + (at || 0), o = A.createOscillator(), g = A.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(m); o.start(t); o.stop(t + d + 0.05); }
  function hiss(d, v, f1, f2) { if (!ctx() || A.state !== 'running') return; var t = A.currentTime, s = noise(d), q = A.createBiquadFilter(), g = A.createGain(); q.type = 'lowpass'; q.frequency.setValueAtTime(f1, t); q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(q); q.connect(g); g.connect(m); s.start(t); }
  return { wake: function () { var a = ctx(); if (a && a.state === 'suspended') a.resume(); }, tap: function () { tone(520, 0.09, 0.16, 'triangle', 760); }, whoosh: function () { hiss(0.6, 0.16, 300, 1800); tone(300, 0.4, 0.06, 'sine', 620); }, land: function () { hiss(0.9, 0.2, 2400, 160); }, ping: function (i) { var S = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568]; tone(S[i % 9], 0.7, 0.13, 'sine'); tone(S[i % 9] * 2, 0.35, 0.05, 'triangle'); }, boom: function () { hiss(2.2, 0.75, 1500, 50); tone(110, 1.5, 0.6, 'sine', 30); hiss(0.18, 0.5, 6000, 900); },
    charge: function (on) { if (!on) { if (ch) { try { ch.g.gain.setTargetAtTime(0, A.currentTime, 0.04); ch.o.stop(A.currentTime + 0.25); ch.p.stop(A.currentTime + 0.25); } catch (e) {} ch = null; } return; } if (!ctx() || A.state !== 'running' || ch) return; ch = { o: A.createOscillator(), p: A.createOscillator(), g: A.createGain() }; ch.o.type = 'sawtooth'; ch.p.type = 'sine'; ch.o.frequency.value = 48; ch.p.frequency.value = 96; var q = A.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = 420; ch.g.gain.value = 0; ch.o.connect(q); ch.p.connect(q); q.connect(ch.g); ch.g.connect(m); ch.o.start(); ch.p.start(); },
    level: function (v) { if (!ch) return; ch.g.gain.setTargetAtTime(0.07 + v * 0.26, A.currentTime, 0.05); ch.o.frequency.setTargetAtTime(48 + v * 90, A.currentTime, 0.05); ch.p.frequency.setTargetAtTime(96 + v * 330, A.currentTime, 0.05); } }; })();

STORY.snd = snd;
/* ---------- open and close ---------- */
var OPT = {};
function isOpen() { return !!(root && root.classList.contains('show')); }
function open(o) { OPT = o || {}; ST = load(); ST.healed = ST.healed || {}; build(); loadArt(); root.classList.add('show'); document.documentElement.classList.toggle('wmOpen', root.parentNode === document.body); size(); last = 0; frames = 0; hold(false); charge = 0; shards = []; bolts = []; shock.on = false; shock.a = 0; zoom = 1; spinV = 0; spinT = null; spin = 0; camK = 3.2;
  var l = o && o.world || ST.last, w = W.filter(function (q) { return q.d.id === l; })[0];
  if ((!ST.intro && !(o && o.direct)) || (o && o.intro)) { W.forEach(function (q) { q.lit = 0; q.pop = 0; }); ground(true); }
  else { W.forEach(function (q) { q.lit = 1; q.pop = 1; }); mode = 'sys'; if (w) spin = Math.PI / 2 - w.a; target(); ['x', 'y', 'z', 'd', 'p', 'cx', 'cy'].forEach(function (k) { C[k] = T[k]; }); C.d *= 0.45; go('sys'); if (o && o.world && w && o.land) { go('focus', w); target(); ['x', 'y', 'z', 'd', 'p', 'cx', 'cy'].forEach(function (k) { C[k] = T[k]; }); go('land', w, true); } else if (o && o.world && w) go('focus', w); else if (!ST.tip) { ST.tip = 1; save(); setTimeout(function () { if (mode === 'sys') hint('Spin the storm', 'Drag to turn it. Tap a world to fly there.', 6500); }, 1300); } }
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
function close(quiet) { if (!isOpen()) return; root.classList.remove('cine'); hold(false); mode = 'off'; undive(); unspot(); root.classList.remove('show'); document.documentElement.classList.remove('wmOpen'); el.wmLand.classList.remove('on'); landed = false; cancelAnimationFrame(raf); raf = 0; if (!quiet && OPT.onClose) OPT.onClose(); }
window.COTS_WORLDS = { snd: snd, open: open, close: close, back: back, isOpen: isOpen, worlds: D.worlds,
  heal: function (id, on) { if (!isOpen()) ST = load(); ST.healed = ST.healed || {}; if (on === false) delete ST.healed[id]; else ST.healed[id] = 1; save(); }, healed: function (id) { if (!isOpen()) ST = load(); return !!(ST.healed && ST.healed[id]); },
  go: function (m, id) { var w = W.filter(function (q) { return q.d.id === id; })[0]; if (m === 'ground') ground(false); else go(m, w); },
  /* for tests: advance the clock without waiting */
  _gl: function () { return gl; }, _qual: function (q, d, on) { lv = q; frames = on ? 0 : -1e9; if (d) DPR = d; cv.width = Math.round(Wd * DPR); cv.height = Math.round(H * DPR); sizeGL(); }, _step: function (n, dt) { for (var i = 0; i < n; i++) { step(dt || 0.033); if (i > n - 14) render(i === n - 13 ? 0.7 : dt || 0.033); } }, _hold: hold, _tilt: function (v) { tilt = v; }, _state: function () { return { mode: mode, sel: sel && sel.d.id, glS: glS, qual: QUAL, tilt: tilt, dpr: DPR, gl: !!gl, zoom: zoom, spin: spin, slow: slow, ms: ms, lv: lv, hz: Math.round(1 / vs), div: div, look: look, lookP: lookP, cpu: cpu, W: W.map(function (w) { return [w.d.id, Math.round(w.sx), Math.round(w.sy), Math.round(w.sr), +w.lit.toFixed(2)]; }), SP: [Math.round(SP.sx), Math.round(SP.sy), Math.round(SP.sr)] }; } };
})();
