/* ================= Children of the Storm: a campaign on every world (24-12) =================
   Tap a world on the Storm Map and land: you see its own campaign path, talk to its hero, and play five steps there:
   duel the hero · his ball power · his map power · his Ultimate · together against another Storm Child. Then he comes with you.
   Texts and numbers live in stories_data.js, the crystal boards in stories_boards.js, who is on your team in team.js.
   This file only adds: outside a story level every function below hands over to the normal game untouched.
   Progress: localStorage cots-story (per world: n = steps done, st = stars, f = misses, s = scenes seen); a finished world is
   "healed" in cots-worlds, and that is also what makes its hero yours. */
(function () {
'use strict';
var S = window.COTS_STORIES_DATA, WD = window.COTS_WORLD_DATA, BO = window.COTS_BOARDS, CW = window.COTS_WORLDS;
if (!S || !WD || !BO || !CW || typeof newGame !== 'function') return;
var K = 'cots-story', BASE = 'worlds/', LAY = null, API = null, CUR = null, PEND = null, SAVE = null, RED = false;
try { RED = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
function $(i) { return document.getElementById(i); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
function load() { try { var o = JSON.parse(localStorage.getItem(K) || '{}'); return fresh(o && typeof o === 'object' && !Array.isArray(o) ? o : {}); } catch (e) { return fresh({}); } }
/* 24-12: the talks were written anew. What you still have to play is told again in the new words */
function fresh(o) { if ((o.v | 0) >= 3) return o; o.v = 3; var a = o.w && typeof o.w === 'object' ? o.w : {}; Object.keys(a).forEach(function (k) { var w = a[k], n = w && w.n | 0; if (!w || !w.s || n >= 5) return; if (!n) delete w.s.a; if (n === 1) delete w.s.p; for (var i = Math.max(1, n); i < 5; i++) delete w.s['q' + i]; }); return o; }
var P = load();
function save() { P.ts = Date.now(); try { localStorage.setItem(K, JSON.stringify(P)); } catch (e) {} }
function W(id) { P.w = P.w || {}; var w = P.w[id] || (P.w[id] = {}); w.n = Math.max(0, Math.min(5, w.n | 0)); ['st', 'f', 's'].forEach(function (k) { if (!w[k] || typeof w[k] !== 'object' || Array.isArray(w[k])) w[k] = {}; }); return w; } /* objects, not lists: the cloud save combines two phones key by key */
function world(id) { return WD.worlds.filter(function (w) { return w.id === id; })[0]; }
function open9() { try { return localStorage.getItem('cots-open-all') === '1'; } catch (e) { return false; } }
/* which world has to be helped first (null = come in) */
function needs(id) { if (open9()) return null; var o = S.order, i = o.indexOf(id), n = i < 0 ? o.length : i; for (var k = 0; k < n; k++) if (!CW.healed(o[k])) return o[k]; return null; }
/* the world where you are busy ('' = none: since 25-12 every world is open and nobody tells you where to go) */
function busy() { var a = WD.worlds.filter(function (w) { return S.worlds[w.id] && !CW.healed(w.id) && W(w.id).n > 0; }).sort(function (a, b) { return W(b.id).n - W(a.id).n; }); return a[0] ? a[0].id : ''; }
/* one world to name when a hero is missing: the order in stories_data.js first, then the one you already started, then the rest */
function next() { var all = WD.worlds.map(function (w) { return w.id; }).filter(function (id) { return S.worlds[id] && !CW.healed(id); }), a = S.order.filter(function (id) { return all.indexOf(id) >= 0; });
  if (a.length) return a[0]; var b = all.filter(function (id) { return W(id).n > 0; }); return b[0] || all[0] || ''; }
/* the other Storm Child of a story is one of the fixed rivals of Battle (same portrait, own colours): then he has that name everywhere */
function rname(id) { var r = S.worlds[id].rival, x = (window.RIVALS || []).filter(function (q) { var a = q.av || {}; return a.k === r.id && !a.hc && !a.ec && !a.cc; })[0]; return x ? x.n : r.name; }
function heroImg(id) { try { if (typeof HERO_FULL !== 'undefined' && HERO_FULL[id]) return HERO_FULL[id]; } catch (e) {} return BASE + 'h2_' + id + '.webp'; }
function ball(id) { return (typeof BALL_V4_ICON !== 'undefined' && BALL_V4_ICON[id]) || (typeof BALL_IMG !== 'undefined' && BALL_IMG[id]) || ''; }
function kid(id) { return 'kids/' + id + '.webp'; }
function me() { try { if (KIDIMG[0] && KIDIMG[0].src) return KIDIMG[0].src; } catch (e) {} return (typeof STORM_KIDS !== 'undefined' && STORM_KIDS[0]) || ''; }
function snd(f) { try { f(); } catch (e) {} }
function hideAll() { document.querySelectorAll('.ov').forEach(function (o) { o.classList.remove('show'); }); }

/* ---------- looks ---------- */
var css = [
'#wmLand .csTop{position:absolute;left:64px;right:64px;top:calc(12px + env(safe-area-inset-top,0px));text-align:center;pointer-events:none;z-index:3}',
'#wmLand .csTop b{display:block;font:400 clamp(24px,7.4vw,34px)/1 "Lilita One",system-ui;-webkit-text-stroke:6px #1b0f4a;paint-order:stroke fill;filter:drop-shadow(0 0 12px var(--c))}',
'#wmLand .csTop span{display:block;margin-top:3px;font-weight:900;font-size:14.5px;color:#fff;text-shadow:0 1px 0 #0b0726,0 0 8px #0b0726,0 0 8px #0b0726}',
'#wmLand .csWay{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}',
'#wmLand .csDots{fill:none;stroke:#fff;stroke-width:5;stroke-linecap:round;stroke-dasharray:.1 13;opacity:.5;filter:drop-shadow(0 1px 1px #000)}#wmLand .csDots.on{stroke:var(--c);stroke-width:7;opacity:1}',
/* a step = a crystal: purple while the storm is in it, in the colour of the hero once it is done */
'#ovWorlds #wmLand .csN{position:absolute;width:72px;height:72px;min-height:0!important;margin:-36px 0 0 -36px!important;padding:0!important;z-index:2;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important}',
'#wmLand .csN i{position:absolute;inset:9px;border-radius:15px;transform:rotate(45deg);background:linear-gradient(135deg,#8f5cf0,#3b1a8c 60%,#24105c);border:3px solid #c9a6ff;box-shadow:0 0 16px #8b45ff88,inset 0 0 12px #e3c8ff55}',
'#wmLand .csN img{position:absolute;left:50%;top:50%;width:46px;height:46px;transform:translate(-50%,-50%);object-fit:contain;filter:drop-shadow(0 1px 2px #0009)}#wmLand .csN img.bu{width:54px;height:58px;transform:translate(-50%,-58%)}',
'#wmLand .csN svg.ic{position:absolute;inset:18px;width:36px;height:36px;filter:drop-shadow(0 1px 2px #0009)}',
'#wmLand .csN.done i{background:linear-gradient(135deg,#fff,var(--c) 45%,color-mix(in srgb,var(--c) 55%,#1b0f4a));border-color:#fff}',
'#wmLand .csN.cur i{animation:csPulse 1.5s ease-in-out infinite}@keyframes csPulse{50%{box-shadow:0 0 34px 6px #d9b8ff,inset 0 0 16px #fff9;border-color:#fff}}',
'#wmLand .csN.lock{opacity:.78}#wmLand .csN.lock i{background:linear-gradient(135deg,#4b3a86,#221455);border-color:#8d7cc9;box-shadow:none}#wmLand .csN.lock img{filter:grayscale(1) brightness(.5)}#wmLand .csN.lock img.bu{filter:brightness(0) drop-shadow(0 0 1px #d8c8ff)}',
'#wmLand .csN.sel i{outline:3px solid #fff;outline-offset:3px}',
'#wmLand .csN em{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);display:flex;gap:1px;font-style:normal;pointer-events:none}#wmLand .csN em u{width:15px;height:15px;text-decoration:none;background:#1b0f4a;clip-path:polygon(50% 0,63% 34%,100% 36%,71% 58%,81% 95%,50% 74%,19% 95%,29% 58%,0 36%,37% 34%)}#wmLand .csN em u.on{background:#ffd23a}',
'#wmLand .csMe{position:absolute;height:74px;width:auto;margin:-104px 0 0 -30px;z-index:3;pointer-events:none;filter:drop-shadow(0 0 2px #fff) drop-shadow(0 4px 5px #000a);transition:left .9s cubic-bezier(.5,0,.3,1),top .9s cubic-bezier(.5,0,.3,1);animation:csBob 1.8s ease-in-out infinite}@keyframes csBob{50%{transform:translateY(-6px)}}',
'#wmLand .csPal{position:absolute;width:38px;height:38px;margin:-46px 0 0 26px;z-index:3;pointer-events:none;filter:drop-shadow(0 3px 4px #000a);transition:left 1.05s cubic-bezier(.5,0,.3,1),top 1.05s cubic-bezier(.5,0,.3,1)}#wmLand .csPal.roll{animation:csRoll 1.05s linear}@keyframes csRoll{to{transform:rotate(720deg)}}',
'#wmLand .csCard{text-align:center;background:linear-gradient(180deg,rgba(36,24,106,.94),rgba(17,11,56,.98));border:2px solid var(--c);border-radius:20px;padding:13px 16px 15px;box-shadow:0 0 24px -4px var(--c)}',
'#wmLand .csCard small{display:block;font-weight:900;font-size:13px;color:#d9d0ff}#wmLand .csCard h3{margin:1px 0 3px;font:400 23px/1.12 "Lilita One",system-ui}#wmLand .csCard p{margin:0;color:#e9e3ff;font-size:16px;line-height:1.32}',
'#wmLand .csCard .big{display:inline-flex;gap:4px;margin:6px 0 0}#wmLand .csCard .big u{width:24px;height:24px;background:#3b2d7a;clip-path:polygon(50% 0,63% 34%,100% 36%,71% 58%,81% 95%,50% 74%,19% 95%,29% 58%,0 36%,37% 34%)}#wmLand .csCard .big u.on{background:#ffd23a}',
/* who is talking */
'#wmLand .csCast .her{animation:none;transition:filter .25s,transform .25s;transform-origin:50% 100%}#wmLand .csCast .her.in{animation:wmIn .4s cubic-bezier(.2,1.4,.4,1) both}',
'#wmLand .csCast .her.k{height:min(30%,270px);bottom:calc(var(--bx,200px) - 12px)}',
'#wmLand .csCast .her.dim{filter:brightness(.42) saturate(.7)!important;transform:scale(.93)}',
'#wmLand .csCast.pic{display:none}#wmLand .say .csIc{position:absolute;top:-34px;left:12px;height:58px;width:auto;filter:drop-shadow(0 0 2px #1b0f4a)}#wmLand .say .csIc+.nm{left:74px}',
'#ovWorlds .csSkip{position:absolute;left:6px;bottom:6px;min-height:44px!important;padding:8px 14px!important;border-radius:12px!important;background:none!important;border:0!important;box-shadow:none!important;font:800 14px Nunito,system-ui!important;color:#a99be6!important}',
/* how far the talk is, and one line back for who taps too fast */
'#wmLand .csSeg{position:absolute;left:18px;right:18px;bottom:6px;display:flex;gap:4px;pointer-events:none}#wmLand .csSeg u{flex:1;height:3px;border-radius:2px;background:#fff2}#wmLand .csSeg u.on{background:var(--c)}#wmLand .csCast+.bx .say{padding-bottom:18px}',
'#ovWorlds .csPrev{position:absolute;left:60px;bottom:6px;min-width:44px;min-height:44px!important;padding:8px 10px!important;border-radius:12px!important;background:none!important;border:0!important;box-shadow:none!important;font:800 14px Nunito,system-ui!important;color:#a99be6!important}',
/* read again what they told you */
'#wmLand .csCard{position:relative}#ovWorlds .csTalk{position:absolute;right:4px;top:4px;width:48px;height:48px;min-width:0!important;min-height:48px!important;margin:0!important;padding:0!important;display:flex;align-items:center;justify-content:center;background:none!important;border:0!important;box-shadow:none!important}#ovWorlds .csTalk svg{width:28px;height:28px;filter:drop-shadow(0 1px 2px #0009)}',
/* an ending shows everybody: the whole width of the picture, and its ground runs on below */
'#wmLand .pic.csEnd{inset:0;transform:none!important}#wmLand .pic.csEnd i{inset:0;background-repeat:no-repeat;background-size:108% auto;background-position:50% 0;animation:none!important}',
'@media (max-aspect-ratio:2/3){#wmLand .pic.csEnd i{bottom:auto;height:162vw;-webkit-mask:linear-gradient(#000 86%,#0000);mask:linear-gradient(#000 86%,#0000)}}@media (min-aspect-ratio:2/3){#wmLand .pic.csEnd i{background-position:50% 30%}}',
/* the world is well again: the snow, the poison and the sparks in the air fade away */
'#wmLand #wmLc{transition:opacity 1.8s}#wmLand .pic.csEnd~#wmLc{opacity:0}',
/* on a computer: the picture stands in the middle, the same picture, soft and dark, fills the sides */
'@media (min-aspect-ratio:1/1){#wmLand .pic.csEnd:before{content:"";position:absolute;inset:-6%;background:var(--e) 50% 40%/cover;filter:blur(22px) brightness(.5)}#wmLand .pic.csEnd i{background-size:auto 112%;background-position:50% 0;-webkit-mask:linear-gradient(90deg,#0000 calc(50% - 37vh),#000 calc(50% - 30vh),#000 calc(50% + 30vh),#0000 calc(50% + 37vh));mask:linear-gradient(90deg,#0000 calc(50% - 37vh),#000 calc(50% - 30vh),#000 calc(50% + 30vh),#0000 calc(50% + 37vh))}}',
'#wmLand .pic.csEnd i{transition:filter .5s}#wmLand.csOnPath .pic.csEnd i{filter:brightness(.6) saturate(.8)}', /* the steps stay readable on the picture of the ending */
/* he joins you */
'#wmLand .csJoin{position:absolute;inset:0;z-index:5;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 14px calc(16px + env(safe-area-inset-bottom,0px));background:radial-gradient(90% 60% at 50% 36%,color-mix(in srgb,var(--c) 55%,#1b0f4a) 0,#1b0f4a 60%,#0b0730 100%)}',
'#wmLand .csJoin .ray{position:absolute;left:50%;top:34%;width:210vmax;height:210vmax;margin:-105vmax 0 0 -105vmax;background:repeating-conic-gradient(#fff2 0 9deg,#fff0 9deg 18deg);-webkit-mask:radial-gradient(circle,#000 0,#0000 46%);mask:radial-gradient(circle,#000 0,#0000 46%);animation:csSpin 60s linear infinite}@keyframes csSpin{to{transform:rotate(360deg)}}',
'#wmLand .csJoin .who{position:relative;flex:1 1 0;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center;padding-top:calc(58px + env(safe-area-inset-top,0px))}#wmLand .csJoin .who img{height:100%;max-height:480px;max-width:88%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 0 3px #1b0f4a) drop-shadow(0 14px 18px #0009);animation:csLand .8s cubic-bezier(.2,1.5,.4,1) both}@keyframes csLand{from{opacity:0;transform:translateY(-60px) scale(.6)}}',
'#wmLand .csJoin h2{position:relative;margin:8px 0 2px;font:400 clamp(28px,8.6vw,46px)/1.02 "Lilita One",system-ui;text-align:center;-webkit-text-stroke:7px #1b0f4a;paint-order:stroke fill;filter:drop-shadow(0 0 14px var(--c))}',
'#wmLand .csJoin p{position:relative;margin:0 0 8px;font-size:16px;color:#fff;text-align:center}',
'#wmLand .csJoin ul{position:relative;list-style:none;margin:0;padding:0;width:min(480px,100%);display:grid;gap:6px}#wmLand .csJoin li{display:flex;gap:10px;align-items:baseline;text-align:left;padding:7px 12px;border-radius:12px;background:#120a3ccc;font-size:14.5px;line-height:1.28}#wmLand .csJoin li b{flex:0 0 74px;font:400 15px "Lilita One",system-ui;color:var(--c)}',
'#wmLand .csJoin .row{position:relative;width:min(480px,100%)}',
/* friends on the Storm Map */
'#csWith{position:absolute;left:64px;right:64px;top:calc(16px + env(safe-area-inset-top,0px));z-index:5;display:flex;justify-content:center;flex-wrap:wrap;gap:2px;opacity:0;transition:opacity .4s;pointer-events:none}#ovWorlds[data-m="sys"] #csWith{opacity:1}#csWith img{width:30px;height:30px;filter:drop-shadow(0 2px 3px #000a)}',
/* in a level */
'#csGoal{position:fixed;left:50%;z-index:60;width:min(330px,84vw);transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:16px;background:linear-gradient(180deg,#24186af2,#110b38f7);border:2px solid var(--c,#8b5cff);box-shadow:0 0 20px -2px var(--c,#8b5cff);color:#fff;font:800 16px/1.25 Nunito,system-ui,sans-serif;pointer-events:none;transition:opacity .25s,transform .3s cubic-bezier(.2,1.7,.4,1)}#csGoal.hide{opacity:0;transform:translateX(-50%) translateY(-12px)}#csGoal canvas{flex:0 0 44px;width:44px;height:44px}#csGoal img{flex:0 0 44px;height:44px;width:44px;object-fit:contain}',
'#bar #bUlti.csCall{animation:csCall .7s ease-in-out infinite;box-shadow:0 0 0 5px #ffd23a99,0 0 40px #ffd23a!important}@keyframes csCall{50%{transform:scale(1.13)}}',
'#ovStep{z-index:26;gap:6px;background:radial-gradient(80% 50% at 50% 26%,color-mix(in srgb,var(--c,#8b5cff) 45%,#1b0f4a) 0,#120a3c 62%,#0b0730 100%)!important;color:#fff;text-align:center;font:800 16px/1.4 Nunito,system-ui}',
'#ovStep .s3{display:flex;gap:6px;align-items:flex-end;justify-content:center;min-height:76px}#ovStep .s3 u{width:58px;height:58px;background:#3b2d7a;clip-path:polygon(50% 0,63% 34%,100% 36%,71% 58%,81% 95%,50% 74%,19% 95%,29% 58%,0 36%,37% 34%)}#ovStep .s3 u:nth-child(2){width:76px;height:76px}#ovStep .s3 u.on{background:linear-gradient(180deg,#fff3a8,#ffb31a);animation:csStar .5s cubic-bezier(.2,1.8,.4,1) both}@keyframes csStar{from{transform:scale(0) rotate(-50deg)}}',
'#ovStep .s3 u:nth-child(2).on{animation-delay:.18s}#ovStep .s3 u:nth-child(3).on{animation-delay:.36s}',
'#ovStep h2{margin:4px 0 0;font:400 34px/1.08 "Lilita One",system-ui;text-shadow:0 3px 0 #1b0f4a}#ovStep .big2{font:400 26px "Lilita One",system-ui;color:#ffd23a}#ovStep p{margin:2px auto 10px;max-width:320px;color:#ded6ff}#ovStep p small{font-size:14px;color:#ffe27a}#ovStep .who{height:min(24vh,190px);filter:drop-shadow(0 0 3px #1b0f4a) drop-shadow(0 8px 12px #000a)}#ovStep .who.sad{filter:drop-shadow(0 0 3px #1b0f4a) saturate(.75) brightness(.85)}',
'@media (max-height:640px){#wmLand .csN{transform:scale(.86)}#wmLand .csMe{height:62px;margin:-90px 0 0 -26px}#wmLand .csCard h3{font-size:20px}#wmLand .csCard p{font-size:14.5px}#wmLand .csJoin li{padding:5px 10px;font-size:13px}#wmLand .csJoin p{margin-bottom:5px;font-size:14px}}',
'body.csTrial #sideR{display:none!important}',
'@media (max-height:480px) and (orientation:landscape){#csGoal{display:none}#ovStep .who{display:none}#ovStep .s3{min-height:40px}#ovStep .s3 u{width:30px;height:30px}#ovStep .s3 u:nth-child(2){width:40px;height:40px}#ovStep h2{font-size:22px}#ovStep p{margin:0 auto 4px;font-size:13px}#ovStep .big2{font-size:18px}}',
'@media (max-height:480px){#wmLand .bx:has(.csCard){left:auto;right:12px;transform:none;width:min(360px,46%)}}',
'@media (prefers-reduced-motion:reduce){#wmLand .csMe,#wmLand .csN.cur i,#wmLand .csJoin .ray,#wmLand .csPal.roll,#bar #bUlti.csCall{animation:none!important}#wmLand .csMe,#wmLand .csPal{transition:none}}'
].join('\n');
var sty = document.createElement('style'); sty.id = 'csCss'; sty.textContent = css; document.head.appendChild(sty);

/* ================= on the ground of a world ================= */
function A() { return LAY.querySelector('.act'); }
function fit() { API.fit(A()); }
/* a helped world shows its new picture: the snow has stopped, the volcano sleeps ... */
var GROUND = {'snowman': '#031161', 'magma': '#11113b', 'druid': '#011d18', 'ninja': '#0a0f29', 'graviton': '#0d0f41', 'vampire': '#070a30', 'sniper': '#060d3c', 'gasmask': '#1c4211', 'doctor': '#041f44'};
function setPic(id, end) { var p = LAY.querySelector('.pic'), i = p && p.querySelector('i'), u = 'url("' + BASE + (end ? 'e_' : 'l_') + id + '.webp")'; if (!p || p._u === u) return; p._u = u;
  if (!end) { p.classList.remove('csEnd'); p.style.backgroundImage = u; p.style.backgroundColor = ''; if (i) i.style.backgroundImage = ''; return; }
  var im = new Image(); im.onload = function () { if (!LAY || !LAY.contains(p) || p._u !== u) return; p.classList.add('csEnd'); p.style.backgroundImage = 'none'; p.style.backgroundColor = GROUND[id] || '#0b0730'; p.style.setProperty('--e', u); if (i) i.style.backgroundImage = u; }; im.src = BASE + 'e_' + id + '.webp'; }
function preload(id) { try { ['e_' + id + '.webp', 'b_' + id + '.webp', 'tokens.webp'].forEach(function (f) { var i = new Image(); i.src = BASE + f; }); var k = new Image(); k.src = kid(S.worlds[id].rival.id); } catch (e) {} }
function land(d, layer, api) { var id = d.id, sd = S.worlds[id]; if (!sd) return false; LAY = layer; API = api; CUR = id; P = load(); var w = W(id), pe = PEND; PEND = null; preload(id);
  setPic(id, CW.healed(id) && w.s.e); snd(function () { if (!pe) heroSay(heroById(id), 'select'); });
  var nd = needs(id); if (nd && !w.n) { wait(id, nd); return true; }
  if (!w.s.a) scene(id, sd.arrive, function () { w.s.a = 1; save(); path(id); });
  else if (w.n >= 1 && !w.s.p) scene(id, sd.after, function () { w.s.p = 1; save(); path(id, 0); });
  else if (w.n >= 5 && !w.s.e) ending(id);
  else path(id, pe && pe.win && pe.id === id && pe.n + 1 === w.n ? pe.n : null, pe && pe.id === id ? pe.n : null);
  return true; }
/* David's order: the first worlds come one after the other */
function wait(id, nd) { var d = world(id), f = world(nd); LAY.onclick = null;
  A().innerHTML = '<img class="her l" alt="" src="' + heroImg(id) + '"><div class="bx"><div class="say" style="--c:' + d.col + '"><div class="nm l">' + esc(d.hero) + '</div>Not yet, Storm Child. ' + esc(f.name) + ' is worse off than we are. Go there first.</div><div class="row"><button class="go2" id="csBack">Look around</button><button class="go" id="csTo">Fly to ' + esc(f.name) + '</button></div></div>'; fit();
  $('csBack').onclick = function (e) { e.stopPropagation(); API.snd.tap(); API.go('sys'); }; $('csTo').onclick = function (e) { e.stopPropagation(); API.snd.tap(); API.fly(nd); }; }

/* a line with a third word belongs to one case: 'magma' = he already travels with you, '-magma' = he does not */
function fits(l) { return !l[2] || (l[2].charAt(0) === '-' ? !CW.healed(l[2].slice(1)) : !!CW.healed(l[2])); }
/* speech: the hero stands left and you right; when the other Storm Child is there, your side stands left and he stands right.
   v = a voice: somebody you hear but do not see yet. With pic the people are already in the picture. */
function scene(id, lines, done, o) { o = o || {}; lines = (lines || []).filter(fits); LAY.classList.remove('csOnPath'); var d = world(id), sd = S.worlds[id], i = 0, slot = {}, a = A(); if (!lines || !lines.length) { done && done(); return; }
  var duo = lines.some(function (l) { return l[0] === 'r'; });
  var WHO = { h: { n: d.hero, c: d.col, im: heroImg(id), s: 'l' }, r: { n: rname(id), c: '#c9a8ff', im: kid(sd.rival.id), s: 'r', k: 1 }, y: { n: 'You', c: '#7fe6ff', im: me(), s: duo ? 'l' : 'r', k: 1 }, v: { n: 'A voice', c: '#c9a8ff', im: '', s: 'r' } };
  a.innerHTML = '<div class="csCast' + (o.pic ? ' pic' : '') + '"></div><div class="bx"><div class="say"></div><button class="csSkip">Skip</button><button class="csPrev" aria-label="One line back">Back</button></div>'; var cast = a.querySelector('.csCast'), box = a.querySelector('.say'), prev = a.querySelector('.csPrev');
  function fin() { LAY.onclick = null; done && done(); }
  function put(w) { var q = WHO[w], im = slot[q.s]; if (!im || im._w !== w) { if (im) im.remove(); im = document.createElement('img'); im.alt = ''; im._w = w; im.className = 'her ' + q.s + (q.k ? ' k' : '') + ' in'; im.src = q.im; slot[q.s] = im; cast.appendChild(im); } return im; }
  if (lines[0][0] !== 'h' && lines.some(function (l) { return l[0] === 'h'; })) put('h'); /* he is there and listens */
  function show() { var l = lines[i], q = WHO[l[0]], im = q.im ? put(l[0]) : null;
    Object.keys(slot).forEach(function (k) { slot[k].classList.toggle('dim', slot[k] !== im); if (slot[k] !== im) slot[k].classList.remove('in'); });
    box.style.setProperty('--c', q.c);
    box.innerHTML = (o.pic && q.k ? '<img class="csIc" alt="" src="' + q.im + '">' : '') + '<div class="nm ' + (o.pic ? 'l' : q.s) + '">' + esc(q.n) + '</div>' + esc(l[1]) + '<span class="nx">Tap to continue</span><div class="csSeg">' + lines.map(function (_, k) { return '<u' + (k <= i ? ' class="on"' : '') + '></u>'; }).join('') + '</div>';
    prev.style.visibility = i ? 'visible' : 'hidden'; fit(); }
  a.querySelector('.csSkip').onclick = function (e) { e.stopPropagation(); API.snd.tap(); fin(); };
  prev.onclick = function (e) { e.stopPropagation(); API.snd.tap(); if (i) { i--; show(); } };
  LAY.onclick = function () { API.snd.tap(); i++; if (i >= lines.length) fin(); else show(); }; show(); }
/* what they have told you at a step so far: for reading it again */
function told(id, i) { var w = W(id), sd = S.worlds[id]; return i ? (w.s['q' + i] || i < w.n ? sd.levels[i].say || [] : []) : w.s.a ? sd.arrive.concat(w.n ? sd.after : []) : []; }
var TALK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 3.5h15a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5H12l-5 4.2v-4.2H4.500A2.500 2.500 0 0 1 2 14V6a2.500 2.500 0 0 1 2.500-2.500z" fill="#fff" stroke="#1b0f4a" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.500 8h11M6.500 12h7" stroke="#6a55c8" stroke-width="1.8" stroke-linecap="round"/></svg>';

/* the campaign path: five crystals from your feet up to the big one */
var WAY = [[0.27, 0.655], [0.66, 0.575], [0.29, 0.47], [0.62, 0.37], [0.76, 0.225]], LEFT = { ninja: 1, graviton: 1 };
/* floor = where the card begins: on a small phone the path moves up, so no step hides behind the card */
var FLOOR = {};
function spots(id) { var r = LAY.getBoundingClientRect(), w = r.width, h = r.height, low = h <= 480 && w > h /* phone on its side: the card stands right, the path left */, m = low ? w * 0.52 : Math.min(w, 560), x0 = low ? 6 : (w - m) / 2, f = FLOOR[id + w + 'x' + h], y1 = h * WAY[0][1], y0 = Math.max(h * WAY[4][1], 104), k = f && f - 50 < y1 ? Math.max(0.5, (f - 50 - y0) / (y1 - y0)) : 1;
  return WAY.map(function (p) { var x = LEFT[id] ? 1 - p[0] : p[0], y = h * p[1]; return [x0 + x * m, Math.max(y0, y0 + (y - h * WAY[4][1]) * (y1 - y0) / (y1 - h * WAY[4][1]) * k)]; }); }
function floorOf(id, show) { var r = LAY.getBoundingClientRect(), key = id + r.width + 'x' + r.height, c = LAY.querySelector('.csCard'); if (FLOOR[key] || !c || r.width > r.height) return false; var t = 1e9; for (var i = 0; i < 5; i++) { show(i); t = Math.min(t, c.getBoundingClientRect().top - r.top); } FLOOR[key] = t; return t - 50 < r.height * WAY[0][1]; }
var ICO = { map: '<svg class="ic" viewBox="0 0 36 36"><path d="M18 3 27 14 18 33 9 14Z" fill="#fff" stroke="#1b0f4a" stroke-width="2" stroke-linejoin="round"/><path d="M9 14h18M18 3v30" stroke="#1b0f4a" stroke-width="1.6" opacity=".5"/><path d="M4 22l3 5-3 6-2-6zM32 22l3 5-3 6-2-6z" fill="#fff" stroke="#1b0f4a" stroke-width="1.6"/></svg>', ult: '<svg class="ic" viewBox="0 0 36 36"><path d="M21 2 7 20h9l-3 14 16-19h-9z" fill="#ffd23a" stroke="#1b0f4a" stroke-width="2.2" stroke-linejoin="round"/></svg>' };
function stars(n, c) { var o = ''; for (var i = 0; i < 3; i++) o += '<u' + (i < n ? ' class="on"' : '') + '></u>'; return '<' + c + '>' + o + '</' + c.split(' ')[0] + '>'; }
function path(id, from, sel) { LAY.classList.add('csOnPath'); var d = world(id), sd = S.worlds[id], w = W(id), a = A(), sp = spots(id), cur = Math.min(4, w.n), done = w.n >= 5, at = from != null ? from : cur; LAY.onclick = null;
  function way(k) { var p = 'M' + sp[0].join(' '); for (var i = 1; i <= k; i++) { var q = sp[i - 1], r = sp[i], my = (q[1] + r[1]) / 2; p += 'C' + q[0] + ' ' + my + ' ' + r[0] + ' ' + my + ' ' + r[0] + ' ' + r[1]; } return p; }
  var h = '<div class="csTop"><b>' + esc(d.name) + '</b><span>' + esc(done ? d.hero + ' is with you' : sd.title) + '</span></div><svg class="csWay"><path class="csDots" d="' + way(4) + '"/>' + (cur ? '<path class="csDots on" d="' + way(done ? 4 : cur) + '"/>' : '') + '</svg>';
  sd.levels.forEach(function (l, i) { var c = i < w.n ? 'done' : i === w.n ? 'cur' : open9() ? '' : 'lock';
    var ic = i === 0 ? '<img class="bu" alt="" src="' + heroImg(id) + '">' : i === 1 ? '<img alt="" src="' + ball(id) + '">' : i === 2 ? ICO.map : i === 3 ? ICO.ult : '<img class="bu" alt="" src="' + kid(sd.rival.id) + '">';
    h += '<button class="csN ' + c + '" data-i="' + i + '" aria-label="Step ' + (i + 1) + '" style="left:' + sp[i][0] + 'px;top:' + sp[i][1] + 'px"><i></i>' + ic + (i < w.n ? stars(w.st[i] | 0, 'em') : '') + '</button>'; });
  h += (w.n >= 1 ? '<img class="csPal" alt="" src="' + ball(id) + '">' : '') + '<img class="csMe" alt="" src="' + me() + '"><div class="bx"><div class="csCard"></div></div>';
  a.innerHTML = h; var m = a.querySelector('.csMe'), pal = a.querySelector('.csPal'), card = a.querySelector('.csCard');
  function put(k) { [m, pal].forEach(function (e) { if (e) { e.style.left = sp[k][0] + 'px'; e.style.top = sp[k][1] + 'px'; } }); }
  function show(i) { var l = sd.levels[i], lock = i > w.n && !open9() /* makers: every step is open */, tl = told(id, i); a.querySelectorAll('.csN').forEach(function (b, k) { b.classList.toggle('sel', k === i); });
    card.innerHTML = (tl.length ? '<button class="csTalk" aria-label="Read the talk again">' + TALK + '</button>' : '') + '<small>Step ' + (i + 1) + '</small><h3>' + esc(l.name) + '</h3><p>' + (lock ? 'First: ' + esc(sd.levels[w.n].name) : esc(goal(id, i))) + '</p>' + (i < w.n ? stars(w.st[i] | 0, 'div class="big"').replace('</div class="big">', '</div>') + ((w.st[i] | 0) < 3 ? '<small>3 stars: ' + (l.kind === 'hero' || l.kind === 'rival' ? 'keep half your health' : 'keep 2 balls') + '</small>' : '') : '') +
      '<div class="row">' + (done || open9() ? '<button class="go2" id="csEnd">See the ending</button>' : '') + (lock ? '<button class="go2" id="csPrev">Show me</button>' : '<button class="go" id="csGo">' + (i < w.n ? 'Play again' : 'Play') + '</button>') + '</div>'; fit();
    var b = card.querySelector('.csTalk'); if (b) b.onclick = function (e) { e.stopPropagation(); API.snd.tap(); var end = CW.healed(id) && w.s.e; if (end) setPic(id, 0); scene(id, tl, function () { if (end) setPic(id, 1); path(id, null, i); }); };
    b = $('csGo'); if (b) b.onclick = function (e) { e.stopPropagation(); API.snd.tap(); start(id, i); }; b = $('csPrev'); if (b) b.onclick = function (e) { e.stopPropagation(); API.snd.tap(); show(w.n); }; b = $('csEnd'); if (b) b.onclick = function (e) { e.stopPropagation(); API.snd.tap(); setPic(id, 1); a.innerHTML = ''; scene(id, sd.end, function () { path(id); }, { pic: 1 }); }; }
  a.querySelectorAll('.csN').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); API.snd.tap(); show(+b.dataset.i); }; });
  if (floorOf(id, show)) return path(id, from, sel); /* measured once per screen size */
  put(at); show(sel != null && from == null ? (open9() ? sel : Math.min(sel, w.n)) : cur);
  if (from != null && !done) setTimeout(function () { if (!a.contains(m)) return; if (pal) pal.classList.add('roll'); put(cur); API.snd.ping(cur); }, 650); }
function goal(id, i) { var l = S.worlds[id].levels[i], n = need(id, i); return l.goal.replace('{n}', fmt(n)).replace('{r}', rname(id)); }

function start(id, i) { var l = S.worlds[id].levels[i], w = W(id); if (window.ONLINE_BUSY && ONLINE_BUSY()) return;
  if (l.say && !w.s['q' + i]) { scene(id, l.say, function () { w.s['q' + i] = 1; save(); begin(id, i); }); return; } begin(id, i); }

/* the last scene, and then he comes with you */
function ending(id) { var w = W(id); setPic(id, 1); setTimeout(function () { if (CUR !== id || !LAY) return; scene(id, S.worlds[id].end, function () { w.s.e = 1; P.last = id; save(); CW.heal(id); join(id); }, { pic: 1 }); }, 350); A().innerHTML = ''; }
function short(t) { t = String(t || ''); var i = t.indexOf(':'); return [i > 0 && i < 34 ? t.slice(0, i) : '', (i > 0 && i < 34 ? t.slice(i + 1) : t).trim()]; }
var JOIN = {
  snowman: ['Leaves a road of ice that slows your rival down.', 'Snow piles that freeze the crystals around them.', 'Freezes what you hit into one big wall.'],
  magma: ['Melts ice, vines and any crystal you hit twice.', 'Lava pits: what you hit after them burns away for good.', 'What you hit stays red hot and hurts your rival.'],
  druid: ['Every fourth crystal throws you up again.', 'Flowers that tie your last crystals into a wall of vines.', 'Vines throw you back up twice. After that, everything counts double.'],
  ninja: ['Spinning blades that also cut the crystals next to you.', 'Training dummies that send out a shadow ball.', 'Tap while you fall: come back to that spot for a second run.'],
  graviton: ['Starts slow and gets faster with every few crystals.', 'Gravity wells: down becomes up for two seconds.', 'A zone that speeds you up and slows your rival down.'],
  vampire: ['Every crystal you hit heals you.', 'Bats that lend you their wings.', 'A blood moon: you heal twice as much and more bats come.'],
  sniper: ['Your aiming line looks much further ahead.', 'Targets that make the last three rows count double.', 'Your first crystal fires a bullet through everything on its way.'],
  gasmask: ['Leaves a poison cloud that hurts your rival.', 'An old tunnel: in below, out above.', 'Every crystal you hit is poisoned for the rest of the match.'],
  doctor: ['Heals a little with every crystal.', 'Pills that make you stronger for the whole match.', 'Heals you with the damage you do.'] };
function join(id) { var d = world(id), h = heroById(id), j = JOIN[id] || ['', '', ''], n = next(), f = n && world(n); LAY.onclick = null; snd(function () { AU.win(); }); setTimeout(function () { snd(function () { heroSay(h, 'ulti'); }); }, 500);
  A().innerHTML = '<div class="csJoin"><div class="ray"></div><div class="who"><img alt="" src="' + heroImg(id) + '"></div><h2>' + esc(d.hero) + ' joins you!</h2><p>At your side in every Battle.</p><ul><li><b>Ball</b><span>' + esc(j[0]) + '</span></li><li><b>Map</b><span>' + esc(j[1]) + '</span></li><li><b>Ultimate</b><span>' + esc(j[2]) + '</span></li></ul><div class="row"><button class="go" id="csOn">Into the storm</button></div></div>';
  $('csOn').onclick = function (e) { e.stopPropagation(); API.snd.tap(); A().innerHTML = ''; friends(); point(); API.go('sys'); setTimeout(function () { API.hint(f ? d.name + ' can breathe again.' : 'The storm is quiet tonight.', f ? 'Where to next? Every world is open.' : 'You helped them all.', 6000); }, 1200); }; }

/* ---------- Storm Map: friends, the next world, Orvan ---------- */
function point() { WD.beacon = busy(); }
function friends() { var r = $('ovWorlds'); if (!r) return; var b = $('csWith'); if (!b) { b = document.createElement('div'); b.id = 'csWith'; r.appendChild(b); } b.innerHTML = WD.worlds.filter(function (w) { return S.worlds[w.id] && CW.healed(w.id); }).map(function (w) { return '<img alt="' + esc(w.hero) + '" src="' + ball(w.id) + '">'; }).join(''); }
var _open = CW.open; CW.open = function (o) { P = load(); point(); var r = _open.call(CW, o); point(); friends(); return r; };
function orvan() { if (!next()) return 'It is quiet tonight. Don\'t worry. It never lasts.'; var s = P.last && S.worlds[P.last]; return s && s.orvan || ''; }

/* ================= playing a step ================= */
var T2N = 13; /* how close the ball has to come to a pickup, plus its own size */
/* after two misses the storm gives way a little, after four a little more: nobody gets stuck */
function ease(id, i) { var f = W(id).f[i] | 0; return W(id).n > i ? 0 : f >= 5 ? 3 : f >= 3 ? 2 : f >= 2 ? 1 : 0; }
function need(id, i) { var l = S.worlds[id].levels[i]; if (!l.need) return 0; var k = [1, 0.85, 0.7, 0.55][ease(id, i)], n = l.need * k; return l.need >= 1000 ? Math.round(n / 500) * 500 : Math.max(1, Math.round(n)); }
var TOK = { ice: 'window', berry: 'berries', lantern: 'lantern', house: 'house', cloud: 'cloud' }, MARK = { light: 'lamp', heart: 'heart' };
var SEED = {};
function seedOf(id, i) { var k = id + i; if (!SEED[k]) SEED[k] = 1 + Math.floor(Math.random() * 2e9); return SEED[k]; }
function mb(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function board(k) { var m = BO.id(k); TEST.map = m; try { ORB.on = m === 'canopy'; } catch (e) {} TEST.apply(); }
function begin(id, i) { var sd = S.worlds[id], l = sd.levels[i], d = world(id), duel = l.kind === 'hero' || l.kind === 'rival', ez = ease(id, i);
  CW.close(true); hideAll(); goalOff(); CUR = id; try { COTS_RANKED.cancel(); } catch (e) {} /* a rival who was still waiting in Battle goes home */
  if (!SAVE) SAVE = { lvl: CFG.cpuLvl, map: TEST.map || '', jp: CFG.jackpot };
  CFG.cpuLvl = duel ? l.cpu || 'normal' : 'rookie'; CFG.jackpot = duel && l.kind === 'rival' ? SAVE.jp : 0; board(l.board);
  var sp = ['spark', 'spark', 'spark'], us = l.kind === 'hero' ? sp : [id, id, id], them = l.kind === 'hero' ? [id, id, id] : l.kind === 'rival' ? sd.rival.team : sp;
  /* a new try gets the same board, so you can improve the shot you just tried */
  var R = Math.random; Math.random = mb(seedOf(id, i)); try { SERIES.done = true; newGame('cpu', [us.slice(), them.slice()]); } finally { Math.random = R; }
  ['FX3', 'VINES', 'parts', 'floats', 'RINGS'].forEach(function (k) { if (Array.isArray(window[k])) window[k].length = 0; }); /* no ice or fire of the last step on a fresh board */
  var t = { w: id, n: i, l: l, kind: l.kind, duel: duel, need: need(id, i), one: l.one ? 1 : 0, ult: l.one ? 1 : 0, tot: 0, best: 0, cur: 0, tk: null, mk: null, ez: ez, res: -1, t0: NOW };
  G.ranked = null; G.camp = { i: -1, daily: 1, st: t, rv: duel ? (l.kind === 'hero' ? 'st_h_' + id : 'st_k_' + sd.rival.id) : 'st_crystal' };
  CAMP_ART[G.camp.rv] = CAMP_ART[G.camp.rv] || (duel ? (l.kind === 'hero' ? BASE + 'r2_' + id + '.webp' : kid(sd.rival.id)) : BASE + 'crystal.webp');
  G.names = ['You', duel ? (l.kind === 'hero' ? d.hero : rname(id)) : l.unit]; var HP = 80000;
  G.hp = [HP, HP]; G.mx = [HP, HP];
  if (duel) { var e = [1, 0.92, 0.84, 0.76][ez], h2 = Math.round(l.hp * e / 1000) * 1000; G.hp[1] = G.mx[1] = h2; G.camp.k = [1, l.k * [1, 0.88, 0.76, 0.64][ez]]; }
  else { G.balls[1] = []; G.hp[1] = G.mx[1] = 1e9; /* balls: spread over the three places of the dock */ var keep = [0, 2, 4, 1, 3, 5].slice(0, l.balls); G.balls[0].forEach(function (b, k) { b.used = keep.indexOf(k) < 0; }); setup(t); }
  document.body.classList.toggle('csTrial', !duel); G.turn = 0; startTurn(); fitOK(); goalOn(t, d); wake(); }
function fitOK() { try { fit0(); } catch (e) {} } function fit0() { if (typeof window.fit === 'function') window.fit(); }
function setup(t) { var b = BO.get(t.l.board), k = t.kind, id = t.w;
  if (TOK[k] && b) t.tk = b.t.map(function (q) { return { x: q[0], y: q[1], on: 0, ph: q[0] * 0.13 + q[1] * 0.07 }; });
  if (MARK[k] && b) { t.mk = {}; b.m.forEach(function (i) { t.mk[i] = 1; G.pins[i].gold = false; }); }
  if (k === 'door' && b) { t.door = b.d.slice(); t.door.forEach(function (i, n) { var p = G.pins[i]; p.gold = false; p.door = n % 3 === 2 ? 2 : 1; }); }
  if (k === 'drain' || k === 'heal') G.hp[0] = Math.round(G.mx[0] * 0.35); t.h0 = G.hp[0]; }
/* the door is his: it stays shut until Magmaniac has walked through every block of it */
function shut(t) { if (!t.door) return; HZ.walls = []; var A1 = [], V = []; t.door.forEach(function (i) { var p = G.pins[i]; if (!p || !p.door || !p.alive) return; p.fz = 1; p.fzNew = 1; p.vine = p.door === 2 ? 1 : 0; p.block = p.vine ? 0 : 1; (p.vine ? V : A1).push(i); }); if (A1.length > 1) linkWalls(G.pins, A1, 1, 'ice'); G.pins._b = null; }
function st() { return typeof G !== 'undefined' && G && G.camp && G.camp.st ? G.camp.st : null; }
function single() { var a = G.balls[0], h = a[0] && a[0].h.id; return a.every(function (b) { return b.h.id === h; }); }
function turn(t) { if (!t || G.turn !== 0 || G.phase !== 'aim') return; t.cur = 0; t.h0 = G.hp[0]; t.hits = 0; shut(t);
  if (t.ult) { G.ultiUsed[0] = false; G.meter[0] = CFG.ulti; try { updBar(); } catch (e) {} }
  if (single()) setTimeout(function () { if (st() === t && G.turn === 0 && G.phase === 'aim' && !G.lock[0]) { lockBall(0); if (t.kind === 'tunnel') doors(); } }, t.shots ? 180 : 420); t.shots = (t.shots || 0) + 1; }
/* the old tunnel has more than one door: two extra entrances, all of them lead to the same way out */
function doors() { var f = [], have = [], R = L.pinR + 8; G.pins.forEach(function (q, i) { if (!q.alive || q.wall) return; if (q.sp === 'tunA' && q.spOwn === 0) have.push(q); else if (!q.sp && !q.gold && !q.jack && q.fz == null && q.row >= 5 && q.row <= 9) f.push(i); });
  for (var n = 0; n < 2 && f.length; n++) { var best = -1, bd = -1; f.forEach(function (i) { var q = G.pins[i], d = 1e9; have.forEach(function (h) { d = Math.min(d, Math.hypot(q.x - h.x, q.y - h.y)); }); if (d > bd) { bd = d; best = i; } }); if (best < 0) break; setSp(best, 'tunA', 0, { solid: true, r: R }); have.push(G.pins[best]); } G.pins._b = null; }
if (typeof drawTunnelLinks === 'function') { var _tl = drawTunnelLinks; drawTunnelLinks = function (pins) { var t = st(); if (!t || t.kind !== 'tunnel') return _tl.apply(this, arguments); var o = pins.filter(function (q) { return q.alive && q.sp === 'tunB'; }); pins.forEach(function (q) { if (q.alive && q.sp === 'tunA') _tl([q].concat(o)); }); }; }
/* pills, targets and pits never land on a crystal that already carries a heart, a lamp or a block of the door */
if (typeof freePins === 'function') { var _fp = freePins; freePins = window.freePins = function () { var f = _fp.apply(this, arguments), t = st(); if (!t || t.duel || !(t.mk || t.door)) return f; return f.filter(function (i) { return !(t.mk && t.mk[i] === 1) && !G.pins[i].door; }); }; }
/* how much you have so far */
function elig(i) { var p = G.pins[i]; return p && !p.wall && !p.gold && !p.jack && !p.sp && p.fz == null; }
function live(t) { var lv = G.live, k = t.kind; if (k === 'drain' || k === 'heal') return Math.max(0, G.hp[0] - t.h0);
  if (!lv || lv.p !== 0 || t.fixed === lv) return t.cur; var s = lv.s, a = lv.mid ? s.hit.slice(lv.mid.n) : s.hit;
  if (k === 'vine') return s.flower ? Math.min(T2.vineMax, s.hit.filter(elig).length) : 0;
  if (k === 'iceage' || k === 'hot') return lv.ulti ? Math.min(k === 'hot' ? T2.hotMax : T2.iceAgeMax, a.filter(elig).length) : 0;
  if (k === 'tox') return lv.ulti ? a.filter(elig).length : 0; return t.cur; }
function value(t) { return t.one ? (G.live ? live(t) : Math.max(t.best, t.cur)) : t.tot + live(t); }
/* one crystal was hit: does it count for this step? */
function inc(t, s, p, i, b) { if (p.wall) return 0; switch (t.kind) {
  case 'door': return p.door && p.fz === 1 ? 1 : 0;
  case 'burn': return p.melt && b.lavaT > 0 && (t.bn || 0) < T2.burnMax ? 1 : 0;
  case 'all': return b.ulti ? 1 : 0;
  case 'clone': return b.clone ? 1 : 0;
  case 'swap': return b.replDone && !b.clone && !b.log ? 1 : 0;
  case 'fast': return b.gk >= 1.12 ? 1 : 0;
  case 'zone': return b.inZone === 1 ? 1 : 0;
  case 'wings': return b.wingT > 0 ? 1 : 0;
  case 'kta': return s.ktaOn && p.row >= L.rows - T2.ktaRows ? 1 : 0;
  case 'light': case 'heart': return t.mk[i] === 1 ? 1 : 0;
  case 'tunnel': return b.tun > 0 ? 1 : 0;
  case 'pill': return p.sp === 'pill' && p.spOwn === b.att ? 1 : 0; } return 0; }
var SIM = null; /* only for measuring the levels: counts the shots that are tried out in the head */
function ping(t, x, y, n) { t.cur += n; t.pop = 1; t.fx = t.fx || []; t.fx.push({ x: x, y: y, t: 0, n: n }); snd(function () { SND.hit && SND.hit(2); }); }
var _ap = addPin; addPin = function (s, pins, i, b) { var t = st(); if (t && !t.duel && b && pins === G.pins) { var p = pins[i];
    if (b.pv) { if (SIM) SIM.c += inc(t, s, p, i, b); }
    else if (G.live && s === G.live.s) { var n = inc(t, s, p, i, b); if (n) { if (t.mk) t.mk[i] = 2; if (t.kind === 'door') p.door = 0; if (t.kind === 'burn') t.bn = (t.bn || 0) + 1; ping(t, p.x, p.y, n); } } }
  return _ap.apply(this, arguments); };
var _ph = pinHit; pinHit = function (ctx, b, i) { var r = _ph.apply(this, arguments), t = st(); if (t && t.kind === 'shot' && b.ulti && ctx.s.hs && !ctx.s.cs && ctx.pins === G.pins) { ctx.s.cs = 1; var n = ctx.s.hs.n + 1; if (b.pv) { if (SIM) SIM.c += n; } else ping(t, b.x, b.y, n); } return r; };
var _sb = snowBlast; snowBlast = function (b, pins, x, y) { var n = _sb.apply(this, arguments), t = st(); if (t && t.kind === 'freeze' && pins === G.pins && n) { if (b.pv) { if (SIM) SIM.c += n; } else ping(t, x, y, n); } return n; };
/* pickups lie between the crystals: the ball only has to touch them */
function grab(t, b) { if (t.kind === 'house' && !(b.revT > 0)) return; var R = T2N + (t.kind === 'lantern' && b.blade && b.t < T2.starT && !b.clone ? b.r * b.blade : b.r), R2 = R * R;
  for (var k = 0; k < t.tk.length; k++) { var q = t.tk[k]; if (q.on) continue; var dx = q.x - b.x, dy = (t.kind === 'house' ? Math.max(q.y, Math.min(q.y + 44, b.y)) /* its rope counts too */ : q.y) - b.y; if (dx * dx + dy * dy > R2) continue;
    if (b.pv) { if (SIM && !SIM.g[k]) { SIM.g[k] = 1; SIM.c++; } continue; } q.on = 1; q.t0 = NOW; q.b = b; ping(t, q.x, q.y, 1); snd(function () { burst(q.x, q.y, '#fff3c0', 22, 220); RINGS.push({ x: q.x, y: q.y, t: 0, gold: true, big: 1 }); navigator.vibrate && navigator.vibrate(14); }); } }
var _st = stepBall; stepBall = function (b, pins, dt, cb) { var r = _st.apply(this, arguments), t = st(); if (t && t.tk && pins === G.pins && b.alive && !b.log && (!b.pv || SIM)) grab(t, b); return r; };
/* what stays on the board after the shot is counted exactly, not guessed */
var _hr = heroes2Resolve; heroes2Resolve = function (lv, s, p, o, dmg, crys) { var t = st(), r = _hr.apply(this, arguments); if (!t || t.duel || p !== 0) return r; var k = t.kind;
  if (k === 'iceage' || k === 'vine' || k === 'hot' || k === 'tox') { var n = 0, a = lv.mid && k !== 'vine' ? crys.filter(function (i) { return s.hit.indexOf(i) >= lv.mid.n; }) : crys; a.forEach(function (i) { var q = G.pins[i]; if (k === 'iceage' ? q.fz === 0 && q.fzNew && lv.ulti && q.block : k === 'vine' ? q.fz === 0 && q.vine && q.fzNew : k === 'hot' ? q.hot === 0 && lv.ulti : q.tox === 0 && lv.ulti) n++; }); t.cur = n; t.fixed = lv; if (n) t.pop = 1; }
  G.hp[1] = 1e9; for (var f = floats.length - 1; f >= 0; f--) if (floats[f].big && /^-/.test(floats[f].txt) && Math.abs(floats[f].x - portrait(1).x) < 60) floats.splice(f, 1); return r; };
function settle(t) { t.cur = live(t); t.best = Math.max(t.best, t.cur); if (!t.one) t.tot += t.cur; t.cur = 0; t.h0 = G.hp[0]; t.bn = 0; }
var _nt = nextTurn; nextTurn = function () { var t = st(); if (!t || t.duel) return _nt.apply(this, arguments); if (t.fin) return; settle(t); if (value(t) >= t.need || !G.balls[0].some(function (b) { return !b.used; })) return finish(); G.turn = 0; startTurn(); };
var _su = startTurn; startTurn = function () { var r = _su.apply(this, arguments), t = st(); if (t && G.turn === 0) turn(t); return r; };
var _sh = shoot; shoot = window.shoot = function () { var t = st(); if (t && t.ult && G.turn === 0 && G.phase === 'aim' && !G.paused && !G.armed) { var b = $('bUlti'); if (b) { b.classList.remove('csCall'); void b.offsetWidth; b.classList.add('csCall'); } say('Tap the lightning first.'); snd(function () { SND.nope && SND.nope(); }); return; } return _sh.apply(this, arguments); };
var _eg = endGame; endGame = function () { if (st()) return finish(); return _eg.apply(this, arguments); };
/* the bar of the rival shows the job: it runs empty while you fill your count */
var _hp = window.cnHpText; cnHpText = window.cnHpText = function (p) { var t = st(); if (t && !t.duel && p === 1) return fmt(Math.min(value(t), t.need)) + ' / ' + fmt(t.need); return _hp ? _hp.apply(this, arguments) : null; };
if (typeof HPFX !== 'undefined' && HPFX.step) { var _hs = HPFX.step; HPFX.step = function (p, dt, real, max) { var t = st(); if (t && !t.duel && p === 1) return _hs.call(this, p, dt, Math.max(0, t.need - value(t)), t.need); return _hs.apply(this, arguments); }; }
/* no knock-out camera in a trial: there is nobody to knock out */

function finish() { var t = st(); if (!t || t.fin) return; t.fin = 1; G.phase = 'over'; try { updBar(); } catch (e) {} goalOff(); var w = W(t.w), win, n, f;
  if (t.duel) { win = G.hp[0] > G.hp[1]; f = G.hp[0] / G.mx[0]; n = win ? (f >= 0.5 ? 3 : f >= 0.25 ? 2 : 1) : 0; }
  else { f = G.balls[0].filter(function (b) { return !b.used; }).length; win = value(t) >= t.need; n = win ? (f >= 2 ? 3 : f === 1 ? 2 : 1) : 0; }
  t.res = win ? 0 : 1; t.stars = n; w.try = (w.try | 0) + 1;
  if (win) { w.st[t.n] = Math.max(w.st[t.n] | 0, n); if (w.n === t.n) { w.n = t.n + 1; if (w.n === 5) { CW.heal(t.w); P.last = t.w; } } } else w.f[t.n] = (w.f[t.n] | 0) + 1;
  save(); if (win) delete SEED[t.w + t.n]; snd(function () { win ? AU.win() : AU.lose(); SND.say(win ? 'Victory!' : 'So close!', 4, 0.4); });
  var g = G; setTimeout(function () { if (G === g) result(t, win); }, win ? 1000 : 750); }
var ov = document.createElement('div'); ov.id = 'ovStep'; ov.className = 'ov'; ($('ovEnd') ? $('ovEnd').parentNode : document.body).appendChild(ov);
function result(t, win) { var d = world(t.w), l = t.l, sd = S.worlds[t.w]; hideAll(); ov.style.setProperty('--c', d.col); var again = !win && ease(t.w, t.n) > t.ez, line, v = value(t);
  if (win) line = esc(l.won || (t.duel ? rname(t.w) + ' gives up.' : 'With balls to spare.')); /* what this step changed for the people here */
  else line = again ? 'The storm gives way a little. ' + (t.duel ? 'Your rival is getting tired.' : fmt(need(t.w, t.n)) + ' ' + esc(l.unit) + ' is enough now.') : t.duel ? 'Same crystals. You know them now.' : 'Same crystals, same chance. Try another way in.';
  ov.innerHTML = '<div class="s3">' + [1, 2, 3].map(function (i) { return '<u' + (i <= t.stars ? ' class="on"' : '') + '></u>'; }).join('') + '</div><img class="who' + (win ? '' : ' sad') + '" alt="" src="' + heroImg(t.w) + '"><h2>' + (win ? 'You did it!' : t.duel || v >= t.need * 0.7 ? 'So close!' : 'Not yet') + '</h2>' + (t.duel ? '' : '<div class="big2">' + fmt(v) + ' / ' + fmt(t.need) + ' ' + esc(l.unit) + '</div>') + '<p>' + line + (win && t.stars < 3 ? '<br><small>3 stars: ' + (t.duel ? 'keep half your health' : 'keep 2 balls') + '</small>' : '') + '</p><div class="col"><button class="big" id="csA">' + (win ? 'Continue' : 'Try again') + '</button><button id="csB">' + (win ? 'Play again' : 'Back to ' + esc(d.name)) + '</button></div>';
  ov.classList.add('show');
  $('csA').onclick = function () { if (win) back(t, true); else begin(t.w, t.n); };
  $('csB').onclick = function () { if (win) begin(t.w, t.n); else back(t, false); }; }
function clean() { goalOff(); try { setPause(false); } catch (e) {} G = null; try { ZOOM = null; SHOUT = null; FURY = null; TS.cur = 1; updBar(); pauseBtn(); } catch (e) {} restore(); }
function restore() { document.body.classList.remove('csTrial'); if (!SAVE) return; CFG.cpuLvl = SAVE.lvl; CFG.jackpot = SAVE.jp; try { TEST.setMap(SAVE.map); } catch (e) {} SAVE = null; }
/* back to the ground of the world you came from */
function back(t, win) { PEND = { id: t.w, n: t.n, win: win }; clean(); hideAll(); if (window.COTS_STORMMAP) COTS_STORMMAP.show({ direct: 1, world: t.w, land: 1 }); else CW.open({ direct: 1, world: t.w, land: 1 }); }
/* leaving through the pause menu goes back to the world, not to the main menu */
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#bQuit'), t = st(); if (!b || !t || G.phase === 'over') return; e.stopImmediatePropagation(); e.preventDefault(); back(t, false); }, true);
var _sp = setPause; setPause = window.setPause = function (on) { var r = _sp.apply(this, arguments), t = st(), q = $('bQuit'), n = $('bRestart'); if (q) { if (t && on) { if (!q._t) q._t = q.dataset.t0 || q.textContent; q.textContent = q.dataset.t0 = '↩ Back to ' + world(t.w).name; if (n) setTimeout(function () { if (!st() || !G.paused) return; n.textContent = '↻ Try again'; n.style.display = ''; }, 0); /* after the general menu wrote its own text */ } else if (q._t) { q.textContent = q.dataset.t0 = q._t; q._t = null; if (n) n.textContent = '↻ New match'; } } return r; };
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#bRestart'), t = st(); if (!b || !t || G.phase === 'over') return; e.stopImmediatePropagation(); e.preventDefault(); try { setPause(false); } catch (x) {} begin(t.w, t.n); }, true);
/* something else took over (an online duel, the home button, the back button of the phone): put the map and the computer level back */
setInterval(function () { if (!SAVE || CW.isOpen() || ov.classList.contains('show')) return; var h = $('ovTitle'); if (!st()) { goalOff(); restore(); } else if (h && h.classList.contains('show')) clean(); }, 500);
/* back button of an Android phone on the result: the same as the button that takes you back to the world */
var _cb = window.cnBack; window.cnBack = function () { if (ov.classList.contains('show')) { var a = $('csA'), b = $('csB'); setTimeout(function () { (/^Back/.test(b.textContent) ? b : a).click(); }, 40); return true; } return _cb ? _cb.apply(this, arguments) : false; };

/* ---------- the goal, said once at the start ---------- */
var chip = document.createElement('div'); chip.id = 'csGoal'; chip.className = 'hide'; document.body.appendChild(chip); var chipT = 0;
function place() { try { var c = document.querySelector('canvas'), r = cv.getBoundingClientRect(); chip.style.top = (r.top + r.height * (238 / CH)) + 'px'; } catch (e) {} }
function goalOn(t, d) { chip.style.setProperty('--c', d.col); var tk = TOK[t.kind] || MARK[t.kind]; chip.innerHTML = (tk ? '<canvas width="88" height="88"></canvas>' : '<img alt="" src="' + (t.kind === 'hero' ? ball('spark') || ball(t.w) : ball(t.w)) + '">') + '<span>' + esc(goal(t.w, t.n)) + (t.ult ? ' Tap the lightning first.' : '') + '</span>';
  if (tk) { var g = chip.querySelector('canvas').getContext('2d'); art(g, tk, 44, 44, 76, 0); if (!TI.complete) TI.addEventListener('load', function () { g.clearRect(0, 0, 88, 88); art(g, tk, 44, 44, 76, 0); }); }
  place(); chip.classList.remove('hide'); clearTimeout(chipT); chipT = setTimeout(goalOff, 7000); }
function say(s) { chip.innerHTML = '<span style="text-align:center;flex:1">' + esc(s) + '</span>'; place(); chip.classList.remove('hide'); clearTimeout(chipT); chipT = setTimeout(goalOff, 1800); }
function goalOff() { chip.classList.add('hide'); clearTimeout(chipT); }

/* ---------- drawing: pickups, marks, little numbers ---------- */
var TI = new Image(); if (typeof later === 'function') later(TI, BASE + 'tokens.webp', 1); else TI.src = BASE + 'tokens.webp'; var TP = { window: 0, berries: 1, lantern: 2, house: 3, lamp: 4, cloud: 5, heart: 6 };
function art(g, k, x, y, s, off) { if (TI.complete && TI.naturalWidth) { var c = TI.naturalWidth / 3, n = TP[k]; g.save(); if (off) g.filter = off; g.drawImage(TI, n % 3 * c, Math.floor(n / 3) * c, c, c, x - s / 2, y - s / 2, s, s); g.restore(); return; }
  g.save(); g.translate(x, y); g.fillStyle = { window: '#ffd23a', berries: '#5a7bff', lantern: '#ff8ae0', house: '#c9bcff', lamp: '#ffef6a', cloud: '#b6f03a', heart: '#ff5a6a' }[k]; g.beginPath(); g.arc(0, 0, s * 0.3, 0, 6.283); g.fill(); g.restore(); }
/* the grey, sleeping version is drawn once and kept */
var DIM = {}; function dim(k) { if (DIM[k] || !TI.complete || !TI.naturalWidth) return DIM[k]; var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); art(g, k, 64, 64, 128, 0); var im = g.getImageData(0, 0, 128, 128), q = im.data; for (var i = 0; i < q.length; i += 4) { var v = (q[i] * 0.3 + q[i + 1] * 0.5 + q[i + 2] * 0.2) * 0.62; q[i] = v * 0.72; q[i + 1] = v * 0.86; q[i + 2] = v * 1.35; } g.putImageData(im, 0, 0); return (DIM[k] = c); }
var HALO = {}, HC = { berry: '90,140,255', lantern: '255,110,235', house: '255,205,110', cloud: '215,255,90' };
function halo(k) { if (HALO[k]) return HALO[k]; var c = document.createElement('canvas'); c.width = c.height = 120; var g = c.getContext('2d'), f = g.createRadialGradient(60, 60, 6, 60, 60, 58), q = HC[k] || '255,255,255'; f.addColorStop(0, 'rgba(' + q + ',.75)'); f.addColorStop(0.55, 'rgba(' + q + ',.32)'); f.addColorStop(1, 'rgba(' + q + ',0)'); g.fillStyle = f; g.fillRect(0, 0, 120, 120); return (HALO[k] = c); }
function draw(t, dt) { var k, i, q, a, s, bob; cx.save();
  if (t.tk) { k = TOK[t.kind]; for (i = 0; i < t.tk.length; i++) { q = t.tk[i]; bob = RED ? 0 : Math.sin(NOW * 2 + q.ph) * 2; s = 36; a = q.on ? NOW - q.t0 : 0;
      if (t.kind === 'ice') { var dm = !q.on && dim(k); if (dm) cx.drawImage(dm, q.x - 18, q.y - 18, 36, 36); else { if (q.on) { cx.globalCompositeOperation = 'lighter'; var gl = cx.createRadialGradient(q.x, q.y, 2, q.x, q.y, 34); gl.addColorStop(0, 'rgba(255,205,90,0.6)'); gl.addColorStop(1, 'rgba(255,170,40,0)'); cx.fillStyle = gl; cx.beginPath(); cx.arc(q.x, q.y, 34, 0, 6.283); cx.fill(); cx.globalCompositeOperation = 'source-over'; } s = q.on && a < 0.3 ? 36 + 22 * Math.sin(a / 0.3 * 3.14) : 36; art(cx, k, q.x, q.y, s, 0); } continue; }
      if (!q.on) { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = RED ? 0.5 : 0.42 + 0.2 * Math.sin(NOW * 3.2 + q.ph); cx.drawImage(halo(t.kind), q.x - 30, q.y + bob - 30, 60, 60); cx.restore(); if (t.kind === 'house') { cx.strokeStyle = 'rgba(255,230,170,0.5)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(q.x, q.y + 12); cx.quadraticCurveTo(q.x + bob * 2, q.y + 30, q.x, q.y + 44); cx.stroke(); } art(cx, k, q.x, q.y + bob, s, 0); continue; }
      /* a poison cloud sticks to the ball and leaves with it */
      if (t.kind === 'cloud' && q.b && q.b.alive) { var n = 0; for (var j = 0; j < i; j++) if (t.tk[j].on && t.tk[j].b === q.b) n++; q.px = (q.px == null ? q.x : q.px) + (q.b.x + Math.cos(NOW * 3 + n * 1.7) * 16 - (q.px == null ? q.x : q.px)) * Math.min(1, dt * 9); q.py = (q.py == null ? q.y : q.py) + (q.b.y - 10 + Math.sin(NOW * 3 + n * 1.7) * 14 - (q.py == null ? q.y : q.py)) * Math.min(1, dt * 9); cx.globalAlpha = 0.85; art(cx, k, q.px, q.py, 30, 0); cx.globalAlpha = 1; q.t1 = NOW; continue; }
      if (t.kind === 'cloud' && q.t1) { a = NOW - q.t1; q.x = q.px; q.y = q.py; }
      if (a < 0.55) { cx.globalAlpha = 1 - a / 0.55; art(cx, k, q.x, q.y - a * 60, s * (1 + a * 1.2), 0); cx.globalAlpha = 1; } } }
  if (t.mk) { k = MARK[t.kind]; for (i in t.mk) { q = G.pins[i]; if (t.mk[i] !== 1 || !q.alive) continue; s = t.kind === 'heart' ? 34 * (1 + 0.14 * Math.pow(Math.max(0, Math.sin(NOW * 9 + i)), 3)) : 34; if (t.kind === 'light') { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = 0.35 + 0.35 * Math.sin(NOW * 7 + i * 1.3); cx.fillStyle = '#ffef8a'; cx.beginPath(); cx.arc(q.x, q.y - 3, 20, 0, 6.283); cx.fill(); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; } art(cx, k, q.x, q.y, s, 0); } }
  if (t.fx) for (i = t.fx.length - 1; i >= 0; i--) { q = t.fx[i]; q.t += dt; if (q.t > 0.8) { t.fx.splice(i, 1); continue; } if (t.kind === 'all' || t.kind === 'burn' || t.kind === 'zone' || t.kind === 'fast' || t.kind === 'wings') continue; cx.globalAlpha = 1 - q.t / 0.8; cx.font = '400 20px "Lilita One",system-ui'; cx.textAlign = 'center'; cx.lineWidth = 5; cx.lineJoin = 'round'; cx.strokeStyle = '#1b0f4a'; cx.strokeText('+' + q.n, q.x, q.y - 20 - q.t * 30); cx.fillStyle = '#ffe27a'; cx.fillText('+' + q.n, q.x, q.y - 20 - q.t * 30); }
  cx.restore(); }
var _fx = drawFx3; drawFx3 = function (dt) { var r = _fx.apply(this, arguments), t = st(); if (t && !t.duel) { try { draw(t, dt || 0.016); } catch (e) {} } return r; };
/* the lightning button calls you until it is armed */
var clk = 0; function wake() { clearInterval(clk); clk = setInterval(function () { var t = st(), b = $('bUlti'); if (!t) { clearInterval(clk); if (b) b.classList.remove('csCall'); goalOff(); return; } if (b) b.classList.toggle('csCall', !!(t.ult && G.phase === 'aim' && !G.armed && G.lock[0])); if (G.phase === 'fly') goalOff(); }, 200); }
document.addEventListener('pointerup', function () { if (chip.classList.contains('hide') || !st()) return; if (st().shots && NOW - st().t0 > 2.5) goalOff(); }, true);
window.addEventListener('resize', function () { if (!chip.classList.contains('hide')) place(); if (LAY && CUR && CW.isOpen() && LAY.querySelector('.csCard')) { var w = W(CUR); if (w.s.a) path(CUR); } });

window.COTS_STORIES = { dress: function (id, layer) { LAY = layer; setPic(id, CW.healed(id) && W(id).s.e); }, land: land, orvan: orvan, next: next, needs: needs, begin: begin, back: back, state: function () { return P; }, world: W, need: need, goal: goal, st: st, value: value, open9: open9,
  owns: function (id) { return id === 'spark' || open9() || CW.healed(id); }, count: function () { return open9() ? 9 : WD.worlds.filter(function (w) { return S.worlds[w.id] && CW.healed(w.id); }).length; },
  /* one line under the Campaign button */
  label: function () { var n = busy(); return n ? world(n).name : 'Storm Map'; }, /* only the name: longer texts are cut off on the button */
  reset: function () { P = fresh({}); save(); WD.worlds.forEach(function (w) { CW.heal(w.id, false); }); },
  _sim: function (v) { SIM = v; }, _seed: SEED, _path: path, _join: join, _scene: scene, _ending: ending, _live: live, _settle: settle };
})();
