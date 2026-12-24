/* ================= Children of the Storm: the crystal boards of the world stories (24-12) =================
   Every board is 13 rows of text, so anybody can read and change it:
     o crystal   . nothing   t place for a pickup (window, berry, lantern ...)   m crystal that carries a mark   d crystal of the blocked door
   Even rows have 9 places (x = 40 + 44 * i), odd rows 8 (x = 62 + 44 * i); rows are 44 apart, the first one at y = 262.
   lines = the drawing behind the crystals, in the same units. The world itself is the background (b_<world>.webp).
   Only the campaign uses these boards: Training, Battle, the Daily and online duels keep their own maps. */
(function () {
'use strict';
if (typeof MAPX === 'undefined' || !window.TEST) return;
var Y0 = 262, DY = 44, ROWS = 13;
function X(r, i) { return (r % 2 ? 62 : 40) + 44 * i; }
var B = {
  /* Frostveil: snowed-in houses, one above the other */
  snowman_a: { w: 'snowman', col: '#bfeaff', rows: [
    '. . . . o . . . .',
    ' . o . o o . o .',
    'o . . o t o . . o',
    ' o . o o o o . o',
    '. o . o . o . o .',
    ' o o o . . o o o',
    'o t o . o . o t o',
    ' o o . o o . o o',
    'o . o o t o o . o',
    ' t o . o o . o t',
    'o o . o . o . o o',
    ' o . t o o t . o',
    'o . o . o . o . o'],
    lines: [[[128, 392], [216, 244], [304, 392]], [[150, 392], [150, 446], [282, 446], [282, 392]], [[18, 546], [84, 452], [150, 546]], [[282, 546], [348, 452], [414, 546]], [[128, 640], [216, 540], [304, 640]], [[150, 640], [150, 700], [282, 700], [282, 640]]] },
  /* Frostveil: the slope that wants to come down */
  snowman_b: { w: 'snowman', col: '#bfeaff', rows: [
    'o o . . o . . . .',
    ' o o o . . o . .',
    '. o o o . . . o .',
    ' . . o o o . . o',
    'o . . o o o . . .',
    ' o o . . o o o .',
    '. o o o . . o o o',
    ' . . o o o . . o',
    'o . . o o o o . .',
    ' o o . . o o o .',
    'o o o o . . o o o',
    ' o o o o . . o o',
    '. o . o o o . o .'],
    lines: [[[10, 236], [140, 300], [250, 380], [420, 470]], [[10, 420], [150, 500], [260, 580], [420, 660]], [[10, 610], [150, 690], [260, 760], [420, 800]]] },
  /* Emberdeep: the volcano, and the door he was locked out with */
  magma_a: { w: 'magma', col: '#ffb070', rows: [
    '. . . o . o . . .',
    ' . . o . . o . .',
    'o . o o . o o . o',
    ' o . o o o o . o',
    '. o o d d d o o .',
    ' . o d d d d o .',
    'o . d o . o d . o',
    ' o o d . . d o o',
    '. o d o . o d o .',
    ' o o o o o o o o',
    'o . o o . o o . o',
    ' o o . o o . o o',
    '. o . o . o . o .'],
    lines: [[[150, 246], [128, 330], [60, 520], [20, 700]], [[282, 246], [304, 330], [372, 520], [412, 700]], [[118, 640], [118, 520], [160, 440], [216, 420], [272, 440], [314, 520], [314, 640]]] },
  /* Emberdeep: the mine shaft with the two ladders */
  magma_b: { w: 'magma', col: '#ffb070', rows: [
    'o . o . o . o . o',
    ' o o . . . . o o',
    'o . o . o . o . o',
    ' o o . o o . o o',
    'o . o . o . o . o',
    ' o o . . . . o o',
    'o . o o . o o . o',
    ' o o . o o . o o',
    'o . o . o . o . o',
    ' o o . . . . o o',
    'o . o . o . o . o',
    ' o o . o o . o o',
    'o . o . o . o . o'],
    lines: [[[28, 246], [28, 806]], [[140, 246], [140, 806]], [[292, 246], [292, 806]], [[404, 246], [404, 806]]], rungs: [[28, 140], [292, 404]] },
  /* Wildheart: the big tree */
  druid_a: { w: 'druid', col: '#a8f08a', rows: [
    '. . o o . o o . .',
    ' . o o t o o o .',
    '. o t o o o t o .',
    ' o o o . . o o o',
    'o t o o t o o t o',
    ' o o . o o . o o',
    '. o o . o . o o .',
    ' . t . o o . t .',
    'o . . o o o . . o',
    ' o . . o o . . o',
    '. o t o . o t o .',
    ' o o o . . o o o',
    'o . o . o . o . o'],
    lines: [[[190, 800], [196, 640], [170, 540], [90, 470]], [[242, 800], [236, 640], [262, 540], [342, 470]], [[216, 640], [216, 380]]], blob: [216, 400, 200, 160] },
  /* Wildheart: two banks and the river between them */
  druid_b: { w: 'druid', col: '#a8f08a', rows: [
    'o o o . . . o o o',
    ' o o . o o . o o',
    'o o o . o . o o o',
    ' o o o . . o o o',
    '. o o o . o o o .',
    ' o o . o o . o o',
    'o . o o . o o . o',
    ' o o o . . o o o',
    '. o o . o . o o .',
    ' o o . o o . o o',
    'o o o . . . o o o',
    ' o o . o o . o o',
    'o . o . o . o . o'],
    lines: [[[176, 240], [150, 380], [196, 520], [150, 660], [186, 806]], [[256, 240], [282, 380], [236, 520], [282, 660], [246, 806]]] },
  /* Nightbloom: bamboo, with lanterns between the stalks */
  ninja_a: { w: 'ninja', col: '#f0a8ff', rows: [
    'o . o . o . o . o',
    ' o . o . o . o .',
    'o t o . o t o . o',
    ' o . o . o . o .',
    'o . o t o . o t o',
    ' o . o . o . o .',
    'o t o . o t o . o',
    ' o . o . o . o .',
    'o . o t o . o t o',
    ' o . o . o . o .',
    'o t o . o t o . o',
    ' o . o . o . o .',
    'o . o . o . o . o'],
    lines: [[[51, 236], [51, 806]], [[139, 236], [139, 806]], [[227, 236], [227, 806]], [[315, 236], [315, 806]], [[392, 236], [392, 806]]], nodes: 88 },
  /* Nightbloom: the pagoda */
  ninja_b: { w: 'ninja', col: '#f0a8ff', rows: [
    '. . . o o o . . .',
    ' . . o o o o . .',
    'o o . . o . . o o',
    ' . . . o o . . .',
    '. . o o o o o . .',
    ' . o o . . o o .',
    'o o . . o . . o o',
    ' . . o o o o . .',
    '. o o o . o o o .',
    ' o o o . . o o o',
    'o . . o o o . . o',
    ' . . o o o o . .',
    'o o . o . o . o o'],
    lines: [[[96, 356], [140, 330], [216, 244], [292, 330], [336, 356]], [[52, 532], [110, 500], [216, 412], [322, 500], [380, 532]], [[12, 712], [76, 676], [216, 588], [356, 676], [420, 712]]] },
  /* Driftstone: islands that hang in the air */
  graviton_a: { w: 'graviton', col: '#c9bcff', rows: [
    '. o o . o . o o .',
    ' o o o . . o o o',
    '. o o . o . o o .',
    ' . . . o o . . .',
    'o . o o o o o . o',
    ' o . . o o . . o',
    'o o . . o . . o o',
    ' o o . o o . o o',
    '. o . o o o . o .',
    ' . o . o o . o .',
    'o o o . . . o o o',
    ' o o . o o . o o',
    '. o . o . o . o .'],
    lines: [[[40, 340], [106, 392], [172, 340]], [[260, 340], [326, 392], [392, 340]], [[106, 470], [216, 548], [326, 470]], [[18, 590], [62, 640], [106, 590]], [[326, 590], [370, 640], [414, 590]], [[140, 640], [216, 706], [292, 640]]] },
  /* Driftstone: houses on ropes; they hang high, so you have to fall up to reach them */
  graviton_b: { w: 'graviton', col: '#c9bcff', rows: [
    'o . t . o . t . o',
    ' o o . o o . o o',
    '. t o . o . o t .',
    ' o . o o o o . o',
    'o . o . t . o . o',
    ' o t . o o . t o',
    'o t o o . o o t o',
    ' o o t o o t o o',
    't o o . o . o o t',
    ' o . o o o o . o',
    'o o . o . o . o o',
    ' . o o . . o o .',
    'o . o . o . o . o'],
    lines: [[[128, 274], [128, 806]], [[304, 274], [304, 806]], [[84, 362], [84, 806]], [[348, 362], [348, 806]], [[216, 450], [216, 806]]] },
  /* Redmoon: the moon that will not set */
  vampire_a: { w: 'vampire', col: '#ffb0bd', rows: [
    '. . . o o o . . .',
    ' . . o o o o . .',
    'o . o o . o o . o',
    ' . o o . . o o .',
    '. o o . o . o o .',
    ' o o . o o . o o',
    '. o o . o . o o .',
    ' . o o . . o o .',
    'o . o o . o o . o',
    ' . . o o o o . .',
    'o o . o o o . o o',
    ' o . o . . o . o',
    'o . o . o . o . o'],
    lines: [[[10, 806], [10, 700], [40, 670], [70, 700], [70, 806]], [[362, 806], [362, 700], [392, 670], [422, 700], [422, 806]]], ring: [216, 460, 186] },
  /* Redmoon: a bat as wide as the sky */
  vampire_b: { w: 'vampire', col: '#ffb0bd', rows: [
    '. . o . . . o . .',
    ' o . . o o . . o',
    'o o . o o o . o o',
    ' o o o o o o o o',
    'o o o . o . o o o',
    ' . o o o o o o .',
    'o . o . o . o . o',
    ' o . . o o . . o',
    '. o . o . o . o .',
    ' o o . o o . o o',
    'o . o . o . o . o',
    ' o o o . . o o o',
    '. o . o o o . o .'],
    lines: [[[216, 330], [190, 290], [180, 330], [110, 300], [20, 330], [40, 440], [100, 420], [140, 480], [180, 450], [216, 530], [252, 450], [292, 480], [332, 420], [392, 440], [412, 330], [322, 300], [252, 330], [242, 290], [216, 330]]] },
  /* Longwatch: peaks, and far too many lights */
  sniper_a: { w: 'sniper', col: '#e6f59a', rows: [
    '. . o . . . o . .',
    ' . o o . . o o .',
    'o . o . o . o . o',
    ' o o . o o . o o',
    'o . o . o . o . o',
    ' o . o m o o . o',
    '. m . o . o . m .',
    ' o o . m o . o o',
    'm . o o . o o . m',
    ' o . m o o m . o',
    '. o o . m . o o .',
    ' m o . o o . o m',
    'o . o m . m o . o'],
    lines: [[[10, 560], [62, 400], [128, 246], [190, 400], [230, 520]], [[200, 520], [250, 400], [304, 246], [366, 400], [422, 560]], [[90, 760], [216, 520], [342, 760]]] },
  /* Longwatch: rope bridges, and the low lights at the bottom */
  sniper_b: { w: 'sniper', col: '#e6f59a', rows: [
    'o . . o . o . . o',
    ' . o . o o . o .',
    '. o . . o . . o .',
    ' o . o . . o . o',
    'o . o . o . o . o',
    ' . o . o o . o .',
    '. o . o . o . o .',
    ' o . o . . o . o',
    'o . o . o . o . o',
    ' . o . o o . o .',
    'o o o o o o o o o',
    ' o o o o o o o o',
    'o o o o o o o o o'],
    lines: [[[10, 330], [110, 372], [216, 384], [322, 372], [422, 330]], [[10, 500], [110, 542], [216, 554], [322, 542], [422, 500]], [[10, 670], [422, 670]]] },
  /* Stillwind: the mill that stopped */
  gasmask_a: { w: 'gasmask', col: '#dff59a', rows: [
    'o o . . . . . o o',
    ' o o . o o . o o',
    '. o o . t . o o .',
    ' . o o . . o o .',
    't . o o . o o . t',
    ' . . o o o o . .',
    'o t . o o o . t o',
    ' . . o o o o . .',
    't . o o . o o . t',
    ' . o o . . o o .',
    '. o o . t . o o .',
    ' o o . o o . o o',
    'o o . t . t . o o'],
    lines: [[[30, 250], [402, 790]], [[402, 250], [30, 790]], [[60, 236], [420, 760]], [[372, 236], [12, 760]]], ring: [216, 526, 26] },
  /* Stillwind: two chambers with the old tunnel between them */
  gasmask_b: { w: 'gasmask', col: '#dff59a', rows: [
    'o o . o o o . o o',
    ' o o o . . o o o',
    'o . . o . o . . o',
    ' o . o o o o . o',
    '. o . o . o . o .',
    ' o o . o o . o o',
    'o o o . o . o o o',
    ' . o . o o . o .',
    'o . o . o . o . o',
    ' o . o . . o . o',
    '. o . o o o . o .',
    ' o o . o o . o o',
    'o . o . o . o . o'],
    lines: [[[10, 520], [150, 520], [170, 560], [150, 600], [10, 600]], [[422, 520], [282, 520], [262, 560], [282, 600], [422, 600]]] },
  /* Pulsehaven: the heart of the town */
  doctor_a: { w: 'doctor', col: '#ffc0bb', rows: [
    '. o o . . . o o .',
    ' o m o . . o m o',
    'o o o o . o o o o',
    ' o . m o o m . o',
    'm o o . o . o o m',
    ' o o . o o . o o',
    '. o m o . o m o .',
    ' . o o o o o o .',
    '. . o . m . o . .',
    ' o . o o o o . o',
    'm . . o o o . . m',
    ' o o . o o . o o',
    'o . o . o . o . o'],
    lines: [[[216, 700], [80, 560], [20, 430], [30, 320], [90, 250], [160, 256], [216, 330], [272, 256], [342, 250], [402, 320], [412, 430], [352, 560], [216, 700]]] },
  /* Pulsehaven: the heartbeat */
  doctor_b: { w: 'doctor', col: '#ffc0bb', rows: [
    'o . . o . o . . o',
    ' o o . . . . o o',
    '. o o . o . o o .',
    ' . . o o o o . .',
    'o . . o . o . . o',
    ' o o . o o . o o',
    'o o o . o . o o o',
    ' . o o . . o o .',
    'o . o o . o o . o',
    ' o . . o o . . o',
    '. o . o o o . o .',
    ' o o o . . o o o',
    'o . o . o . o . o'],
    lines: [[[10, 540], [110, 540], [140, 480], [170, 600], [206, 300], [246, 740], [280, 480], [310, 540], [422, 540]]] }
};
/* the place where the energy ball gathers, the same on every painted world */
var FIRST = 40, IDX = {}, WORLDS = [];
Object.keys(B).forEach(function (k) { var w = B[k].w; if (WORLDS.indexOf(w) < 0) WORLDS.push(w); });
WORLDS.forEach(function (w, i) { IDX[w] = FIRST + i; BG_NAMES[FIRST + i] = 'story-' + w; BG_DARK[FIRST + i] = 0; VORTEX[FIRST + i] = [216, 905, 150, 50]; });
function sky(w) { var i = IDX[w]; if (BGS[i]) return i; var im = new Image(); im.onload = function () { if (CFG.bg === i) pickBg(); }; im.onerror = function () { BGS[i] = BGS[5] || BGS[0]; if (CFG.bg === i) pickBg(); }; im.src = 'worlds/b_' + w + '.webp'; BGS[i] = im; return i; }
function parse(b) { if (b.p) return b.p; b.p = []; b.t = []; b.m = []; b.d = []; b.rows.forEach(function (row, r) { row.replace(/ /g, '').split('').forEach(function (c, i) { if (c === '.') return; var x = X(r, i), y = Y0 + r * DY; if (c === 't') { b.t.push([x, y]); return; } if (c === 'm') b.m.push(b.p.length); if (c === 'd') b.d.push(b.p.length); b.p.push([x, y, r]); }); }); return b.p; }
function lines(b, a) { cx.save(); cx.lineJoin = cx.lineCap = 'round'; cx.strokeStyle = b.col; cx.fillStyle = b.col;
  if (b.blob) { cx.globalAlpha = 0.05 * a; cx.beginPath(); cx.ellipse(b.blob[0], b.blob[1], b.blob[2], b.blob[3], 0, 0, 6.283); cx.fill(); }
  function path(w, al) { cx.globalAlpha = al * a; cx.lineWidth = w; (b.lines || []).forEach(function (l) { cx.beginPath(); l.forEach(function (p, i) { i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }); cx.stroke(); });
    if (b.ring) { cx.beginPath(); cx.arc(b.ring[0], b.ring[1], b.ring[2], 0, 6.283); cx.stroke(); }
    if (b.rungs) b.rungs.forEach(function (q) { for (var y = 284; y < 800; y += 44) { cx.beginPath(); cx.moveTo(q[0], y); cx.lineTo(q[1], y); cx.stroke(); } });
    if (b.nodes) (b.lines || []).forEach(function (l) { for (var y = 284; y < 800; y += b.nodes) { cx.beginPath(); cx.moveTo(l[0][0] - 7, y); cx.lineTo(l[0][0] + 7, y); cx.stroke(); } }); }
  path(9, 0.10); path(2.2, 0.34); cx.restore(); }
Object.keys(B).forEach(function (k) { var b = B[k];
  MAPX['st_' + k] = {
    make: function (seed) { layout(); var pins = []; parse(b).forEach(function (q) { pins.push({ x: q[0], y: q[1], gold: false, alive: true, row: q[2] }); });
      pins.kind = 'st_' + k; pins.story = k; L.rows = ROWS; L.y0 = Y0; L.yLast = Y0 + (ROWS - 1) * DY; EXIT_Y = L.yLast + 70; placeGold(pins, CFG.gold, rng(seed || 7)); return pins; },
    draw: function (pins, _dp) { lines(b, 1); _dp(pins); } }; });
/* the map switch knows the boards: same crystals and bounce for every world, the world itself behind it */
var _ap = TEST.apply; TEST.apply = function () { var m = TEST.map; if (!m || m.indexOf('st_') !== 0) return _ap.apply(this, arguments);
  var b = B[m.slice(3)]; if (!b) { TEST.map = ''; return _ap.apply(this, arguments); }
  _ap.apply(this, arguments); CFG.gold = 12; CFG.bounce = 78; layout(); L.rows = ROWS; L.y0 = Y0; var i = sky(b.w); if (CFG.bg !== i) { CFG.bg = i; pickBg(); } };
window.COTS_BOARDS = { B: B, id: function (k) { return B[k] ? 'st_' + k : k; }, get: function (k) { var b = B[k]; if (b) parse(b); return b; }, sky: sky, X: X, Y0: Y0, DY: DY };
})();
