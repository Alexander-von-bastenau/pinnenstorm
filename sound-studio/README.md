# Sound studio of Children of the Storm

Everything that is needed to change the music and the sound effects, or to make them for a new map or hero.
Nothing in this folder is loaded by the game. The game only uses `arena/sound_cn.js` and `arena/music/`.

## What is what
| Place | What it does |
|---|---|
| `studio/t_<piece>.py` | one piece of music each (notes, instruments, mix) in four layers: bed, groove, hook, storm |
| `studio/heroes.py` | the nine hero voices: instrument and short motif in scale steps, plus the storm call (1 1 2 3 5) |
| `studio/fx_core.py`, `fx_hero.py`, `fx_map.py`, `fx_world.py` | the sound effects: everywhere, per hero, per map, per world without a map |
| `studio/inst.py`, `kit.py`, `song.py`, `studio.py`, `dsp.c` | instruments, drums, notation, synthesisers, mixing |
| `studio/export.py` | cuts everything into small packs for the game (Ogg Opus and MP3) |
| `build/sound_src.js` | the player in the browser: loading, layers, crystals, ducking, volume |
| `build/game_src.js` | the hooks into the game: which music, when, and which sound for which moment |
| `build/soundtrack_src.html` | the listening page (`arena/soundtrack.html`) |
| `build/make.py` | puts the player, the hooks and the tempo and key of every piece in one file: `sound_cn.js` |
| `build/integrate.py` | the only three edits in `arena/index.html`; can be run again on every newer version |
| `build/test_*.py` | tests in the real game with Chrome and WebKit |

## Set it up in an empty workspace
The scripts expect these places: `/home/claude/studio`, `/home/claude/build`, `/home/claude/smp`, `/home/claude/repo`.
```
cp -r sound-studio/studio /home/claude/studio; cp -r sound-studio/build /home/claude/build
cd /home/claude/studio && gcc -O3 -march=native -ffast-math -shared -fPIC dsp.c -o libdsp.so -lm
pip install numpy scipy soundfile pyloudnorm playwright        # ffmpeg must be there too
mkdir -p /home/claude/smp && cd /home/claude/smp
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/VCSL vcsl
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/VSCO-2-CE vsco
for r in vcsl vsco; do (cd $r; git sparse-checkout init --no-cone; cp /home/claude/repo/sound-studio/samples/$r.txt .git/info/sparse-checkout; git checkout HEAD); done
```

## Change or add something
1. Write or change `t_<piece>.py`, then `python3 t_<piece>.py` (about a minute, prints loudness per layer).
2. `python3 score.py <piece>` must report 0 notes to look at, or only notes that are meant (blue notes, passing notes).
3. `python3 export.py <piece>` (new piece: add it to `MAPS` and `WIN` in `export.py`). Effects: `python3 fx_run.py fx_core`, then `python3 export.py fx` (worlds: `fx_world` and `worlds_fx`).
4. New map: add its `pins.kind` to `MAPT` in `build/game_src.js`. World of a hero: change `WORLD` there. Rain and wind: `AMB` in `build/sound_src.js`. New hero: add motif and voice in `heroes.py`, effects in `fx_hero.py`.
5. `python3 make.py <version>`: raise the version every time the sound files change, otherwise phones keep the old ones.
6. Copy `music/`, `sound_cn.js` and `soundtrack.html` to `arena/`, run `SV=<version> python3 integrate.py /home/claude/repo/arena/`, then the tests over a local web server (opened from disk the game plays the classic sound on purpose).

## Rules we agreed on
- A map decides the key, the tempo and the band. A hero is an instrument and a motif that plays in the key of the map.
- The music never changes piece per turn. Aiming is calm, the ball falling brings the band, the end of the match brings the storm.
- Every crystal hit sounds at once and in tune. At most 24 sounds at the same time, the least important one goes first.
- Loudness of a match about -18 LUFS (a measure of how loud people hear it). Check it with the phone filter (everything under 220 Hz removed).
- Every important sound also has a picture: many people play without sound.
- Classic must keep working: Settings, Sound style.

## Rights
Instrument samples: VS Chamber Orchestra Community Edition and VCSL, both by Versilian Studios, both CC0 1.0 (free, also for paid games).
All other sound comes from our own code. The music was composed by an AI (Claude): in many countries it is not certain that such music can be protected by copyright, so ask a lawyer before a big release.
