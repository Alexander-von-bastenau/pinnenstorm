# Loose parts of the hero looks (1-1-2027)

Every hero has three drawings (original and two looks). `polys.py` says where to cut each one into head, torso, legs and gear (weapon, bag, cape, wings). `cut.py` and `layers.py` cut and fill what was hidden behind something, `bake.py` writes `arena/skins/parts/<hero>[_look]_<layer>.webp` and `meta.json`, `full.py` writes the whole pictures, all looking to the right. `comp.py` puts a mix together exactly like the game does (`layers()` in `arena/shop_cn.js`); `zoom.py` shows mixes big.

The cuts were measured on the drawings of commit b7303b4 (before they were turned to the right): `git worktree add /tmp/before b7303b4`, then run with `SRC=/tmp/before/arena`. The numbers of `meta.json` stand in `shop_cn.js` as `PM`.

Layers: `h` head, `t` torso, `l` legs, `g0` and `g1` gear. `z`: gear behind everything (0), between legs and torso (1), in front (2). `w` waist, `hd` hands, all measured from the neck.

A new look for a hero: one full drawing in the same pose, add its cuts to `polys.py`, bake, add it to `SK` in `shop_cn.js`. Legs, torso and gear are matched at waist and hands, so it mixes with everything that hero already has.
