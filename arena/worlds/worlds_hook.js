/* ================= Storm Map inside the game (23-12) =================
   - Finishing Chapter 1 opens the way: first button on the reward screen is "Storm Map".
   - From then on the Campaign button opens the Storm Map at once: the worlds, with the storm in the middle.
     The Storm Planet leads to Orvan, and from him back to Chapter 1 or into the opening scene.
   - "Try the arena" starts a normal training match on that world's map (no trophies) and puts the
     Training map back afterwards.
   Nothing here changes damage, HP or the rules of a match. */
(function () {
'use strict';
if (!window.COTS_WORLDS || !window.CAMP) return;
var $ = function (i) { return document.getElementById(i); };
function done() { try { return CAMP.prog() >= CAMP.nodes.length; } catch (e) { return false; } }
function hideAll() { document.querySelectorAll('.ov').forEach(function (o) { o.classList.remove('show'); }); }
function title() { hideAll(); var t = $('ovTitle'); if (t) t.classList.add('show'); }
function busy() { try { return !!(window.ONLINE_BUSY && ONLINE_BUSY()); } catch (e) { return false; } }
var BACKMAP = null;
function show(o) {
  if (busy()) return; hideAll();
  /* iPhone app: the page can report a height below the glass, so use the height the game itself measured */
  COTS_WORLDS.open(Object.assign({
    orvan: window.CAMP_ART && CAMP_ART.orvbust,
    onClose: title,
    onChapter1: function () { CAMP.show(); },
    onArena: function (w) {
      if (!w.map || busy()) return false;
      try { if (BACKMAP == null) BACKMAP = (window.TEST && TEST.map) || ''; TEST.setMap(w.map); } catch (e) {}
      hideAll(); try { SERIES.done = true; } catch (e) {} openPick('cpu');
    }
  }, o || {}));
}
/* the Training map goes back once the player is on the home screen again */
setInterval(function () { if (BACKMAP == null || COTS_WORLDS.isOpen()) return; var t = $('ovTitle'); if (t && t.classList.contains('show')) { try { TEST.setMap(BACKMAP); } catch (e) {} BACKMAP = null; } }, 700);
/* Campaign button */
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#bCamp'); if (!b || !done()) return; e.stopImmediatePropagation(); e.preventDefault(); show({ direct: 1 }); }, true);
function label() { var b = $('bCamp'); if (!b || !done()) return; var s = b.querySelector('.cnS') || b.querySelector('small'); var t = window.COTS_STORIES ? COTS_STORIES.label() : 'Storm Map'; if (s && s.textContent !== t) s.textContent = t; }
setInterval(label, 900);
/* reward screen after the duel with Orvan */
var R = $('ovReward'); if (R) new MutationObserver(function () { var bt = $('cpBattle'); if (!bt || $('cpWorlds')) return;
  var t = R.querySelector('.cpTease'); if (t) t.innerHTML = 'The other Storm Children are out there already.<br><b>The way into the storm is open.</b><br><b>Now unlocked:</b> Storm Map, Battle, Daily Challenge, Online';
  var b = document.createElement('button'); b.id = 'cpWorlds'; b.className = 'big'; b.textContent = 'Into the storm'; b.onclick = function () { show(); }; bt.classList.remove('big'); bt.parentNode.insertBefore(b, bt); }).observe(R, { childList: true, subtree: true });
/* Android back button: one step back inside the map */
window.addEventListener('popstate', function () { if (COTS_WORLDS.isOpen()) setTimeout(function () { COTS_WORLDS.back(); }, 0); });
window.COTS_STORMMAP = { show: show };
})();
