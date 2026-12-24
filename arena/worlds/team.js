/* ================= Battle only with heroes who joined you (Jeffrey 23-12) =================
   - Every world you help on the Storm Map gives you its hero. In Battle (trophies) you can only choose those.
   - Fewer than three heroes yet? Storm Sparks fill the empty places, and your AI rival (rivals/battle.js) leaves the same number at home:
     he brings his favourites and fills up with Sparks, so nobody starts with less.
   - Training, the Daily Challenge, 2 players and duels with a friend keep all heroes: there you can try everyone.
   - Jeffrey and David can open everything: Settings > Developer settings, or ?unlock in the address. */
(function () {
'use strict';
var ST = window.COTS_STORIES, CW = window.COTS_WORLDS; if (!ST || !CW || typeof openPick !== 'function') return;
function $(i) { return document.getElementById(i); }
try { if (/[?&]unlock(=|&|$)/.test(location.search)) localStorage.setItem('cots-open-all', '1'); } catch (e) {}
var ON = false, HOME = {};
function pend() { try { return COTS_RANKED.pend() || null; } catch (e) { return null; } }
function fill(t, n) { var o = (t || []).slice(0, n); while (o.length < 3) o.push('spark'); return o; } COTS_WORLD_DATA.worlds.forEach(function (w) { HOME[w.id] = w; });
function mine() { return HEROES.map(function (h) { return h.id; }).filter(ST.owns); }
var css = document.createElement('style'); css.textContent = [
'#pk3 .c.csNo{border-color:#5a4a9c!important;box-shadow:none!important;background:#120c3a!important}#pk3 .c.csNo .po{filter:grayscale(1) brightness(.4)}#pk3 .c.csNo .bl{opacity:.25;filter:grayscale(1)}#pk3 .c.csNo .n{color:#a99be6!important}',
'#pk3 .c.csNo:after{content:"";position:absolute;left:50%;top:42%;width:44px;height:44px;transform:translate(-50%,-50%);background:url(worlds/tokens.webp) 100% 100%/300% 300%;filter:drop-shadow(0 2px 3px #000)}',
'#pk3 .c.csNo.csNext{border-color:#ffd23a!important;border-style:dashed!important}#pk3 .c.csNo.csNext .po{filter:brightness(.62)}#pk3 .c.csNo.csNext .n{color:#ffe27a!important}',
'#csTeam{margin:0 auto 6px;max-width:360px;font:800 13.5px/1.3 Nunito,system-ui;color:#d9d0ff;text-align:center}#csTeam b{color:#ffd23a}',
'.csSpk{opacity:.95;position:relative}.csNote{font:800 13.5px/1.3 Nunito,system-ui;color:#ffe27a}',
'.cnHc{position:relative}.cnHc.csOff:after{content:"";position:absolute;right:5px;top:5px;width:26px;height:26px;background:url(worlds/tokens.webp) 100% 100%/300% 300%;filter:drop-shadow(0 1px 2px #000)}.csLives{margin:10px 0 2px;font:800 14px/1.35 Nunito,system-ui;color:#ffe27a;text-align:center}.csLives button{display:block;margin:8px auto 0;min-height:44px;padding:6px 18px;border-radius:14px}'
].join('\n'); document.head.appendChild(css);
/* the hero choice belongs to Battle when a ranked rival is waiting */
var _op = openPick; openPick = window.openPick = function (mode) { ON = mode === 'cpu' && !!pend() && mine().length < HEROES.length; return _op.apply(this, arguments); };
var _sp = showPick; showPick = window.showPick = function () { var ps = pickState; if (!ON || !ps || ps.mode !== 'cpu') { var x = $('csTeam'); if (x) x.remove(); return _sp.apply(this, arguments); }
  var own = mine(), a = ps.picks[0], full = Math.min(3, own.length); for (var i = a.length - 1; i >= 0; i--) if (own.indexOf(a[i]) < 0) a.splice(i, 1);
  if (own.length <= 3 && !ps.csAuto) { ps.csAuto = 1; own.forEach(function (id) { if (a.indexOf(id) < 0) a.push(id); }); } if (!ps.focus) ps.focus = own[0] || ST.next() || HEROES[0].id;
  var r = _sp.apply(this, arguments), g = $('pkG'), T = $('pickTitle'); if (T) T.textContent = own.length ? 'Your heroes' : 'No heroes yet';
  if (g) [].forEach.call(g.children, function (c, k) { var h = HEROES[k]; if (!h || own.indexOf(h.id) >= 0) return; c.classList.add('csNo'); if (h.id === ST.next()) c.classList.add('csNext'); c.onclick = function () { ps.focus = h.id; showPick(); }; if (h.id === ps.focus) { var p = $('pkP'); if (p) p.innerHTML = '<div class="t"><b style="color:' + h.col + '">' + h.name + '</b></div><p>' + h.name + ' lives on ' + HOME[h.id].name + '. Help that world and ' + h.name + ' joins you.</p><p><button class="go2" id="csFly" style="min-height:44px;padding:6px 16px;border-radius:12px">Fly to ' + HOME[h.id].name + '</button></p>'; var f = $('csFly'); if (f) f.onclick = function () { fly(h.id); }; } });
  var sl = $('pkSl'); if (sl) [].forEach.call(sl.children, function (d, k) { if (a[k]) return; if (k >= full) { d.className = 'f csSpk'; d.innerHTML = '<img alt="Storm Spark" src="' + BALL_IMG.spark + '">'; d.onclick = null; } });
  var n = $('csTeam'); if (!n) { n = document.createElement('div'); n.id = 'csTeam'; var at = sl && sl.parentNode ? sl : null; if (at) at.insertAdjacentElement('afterend', n); }
  if (n) { var nx = ST.next(); n.innerHTML = own.length >= 3 ? 'Choose 3. More heroes wait on the <b>Storm Map</b>.' : 'Storm Sparks fill the empty places, for your rival too.' + (nx ? ' Win <b>' + HOME[nx].hero + '</b> on ' + HOME[nx].name + '.' : ''); }
  var ok = $('bPickOk'); if (ok) ok.disabled = a.length !== full; return r; };
function fly(id) { try { COTS_RANKED.cancel(); } catch (e) {} $('ovPick').classList.remove('show'); document.querySelectorAll('.ov').forEach(function (o) { o.classList.remove('show'); }); if (window.COTS_STORMMAP) COTS_STORMMAP.show({ direct: 1, world: id }); }
/* Heroes page: a small padlock on everybody who has not joined you yet, and where he lives */
document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.cnHc[data-h]'); if (!c) return; var id = c.getAttribute('data-h'), h = heroById(id), w = HOME[id]; if (!h || !w || ST.owns(id) || CAMP.prog() < CAMP.nodes.length) return;
  setTimeout(function () { var s = $('cnSheet'); if (!s || !s.children.length || s.querySelector('.csLives')) return; var d = document.createElement('div'); d.className = 'csLives'; d.innerHTML = h.name + ' lives on ' + w.name + '. Help that world and ' + h.name + ' joins you.<button class="go2">Fly to ' + w.name + '</button>'; s.appendChild(d); d.querySelector('button').onclick = function () { var x = s.querySelector('.x,.cnX,[aria-label="Close"]'); if (x) x.click(); fly(id); }; }, 30); });
var HB = $('cnHBody'); if (HB) { var marks = function () { var ok = false; try { ok = CAMP.prog() >= CAMP.nodes.length; } catch (e) {} HB.querySelectorAll('.cnHc[data-h]').forEach(function (c) { c.classList.toggle('csOff', ok && !ST.owns(c.getAttribute('data-h'))); }); }; new MutationObserver(marks).observe(HB, { childList: true }); document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#cnTab')) setTimeout(marks, 60); }, true); marks(); }
/* same number of heroes on both sides; the rest are Storm Sparks */
var _ng = newGame; newGame = window.newGame = function (mode, picks) { if (ON && mode === 'cpu' && picks && picks[0] && pickState && picks === pickState.picks) { var n = picks[0].filter(function (x) { return x !== 'spark'; }).length, p = pend(); ON = false;
    if (n < 3 && p && p.rv) p.rv = Object.assign({}, p.rv, { team: fill(p.rv.team, n) }); return _ng.call(this, mode, [fill(picks[0], n), fill(picks[1], n)]); } return _ng.apply(this, arguments); };
/* the card of the rival says so before you choose */
var RO = $('ovRival'); if (RO) new MutationObserver(function () { var n = mine().length, m = RO.querySelector('.rvMain'), g = m && m.querySelector('.rvGo'), nm = m && m.querySelector('.rvNm'); if (!g || !nm || n >= 3 || m.querySelector('.csNote')) return; var d = document.createElement('div'); d.className = 'csNote'; d.textContent = n ? 'You have ' + n + (n > 1 ? ' heroes' : ' hero') + ', so ' + nm.firstChild.nodeValue + ' brings ' + n + ' too.' : 'No heroes yet: you both play with Storm Sparks.'; g.insertAdjacentElement('beforebegin', d); }).observe(RO, { childList: true });
if (typeof BALL_IMG !== 'undefined' && !BALL_IMG.spark && typeof BALL_V4_ICON !== 'undefined') BALL_IMG.spark = BALL_V4_ICON.spark;
/* switch for the two makers (the block itself is only visible for them) */
function dev() { var d = document.querySelector('#ovSet details.cnDev'); if (!d || $('csOpen')) return; var l = document.createElement('label'); l.className = 'cnTog'; l.style.marginTop = '8px'; l.innerHTML = '<input type="checkbox" id="csOpen"> Open every world and hero (testing)'; d.appendChild(l); var c = $('csOpen'); try { c.checked = localStorage.getItem('cots-open-all') === '1'; } catch (e) {} c.onchange = function () { try { localStorage.setItem('cots-open-all', c.checked ? '1' : '0'); } catch (e) {} };
  var b = document.createElement('button'); b.className = 'ghost'; b.style.marginTop = '8px'; b.textContent = 'Start the world stories again'; var arm = 0; b.onclick = function () { if (!arm) { arm = 1; b.textContent = 'Sure? Tap again'; setTimeout(function () { arm = 0; b.textContent = 'Start the world stories again'; }, 3000); return; } ST.reset(); b.textContent = 'Done'; }; d.appendChild(b); }
dev(); setTimeout(dev, 2500); var os = $('ovSet'); if (os) new MutationObserver(function () { if (os.classList.contains('show')) dev(); }).observe(os, { attributes: true, attributeFilter: ['class'] });
window.COTS_TEAM = { mine: mine, on: function () { return ON; } };
})();
