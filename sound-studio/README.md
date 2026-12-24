# Sound studio of Children of the Storm

Everything that is needed to change the music and the sound effects, or to make them for a new map or hero.
Nothing in this folder is loaded by the game. The game only uses `arena/sound_cn.js` and `arena/music/`.

## What is what
| Place | What it does |
|---|---|
| `studio/t_<piece>.py` | one piece of music each (notes, instruments, mix) in four layers: bed, groove, hook, storm |
| `studio/heroes.py` | the nine hero voices: instrument and short motif in scale steps, plus the storm call (1 1 2 3 5) |
| `studio/fx_core.py`, `fx_hero.py`, `fx_map.py`, `fx_world.py` | the sound effects: everywhere, per hero, per map, per world without a map |
| `studio/fx_new.py`, `export_x.py` | round 3 (24-12): search, rival found, VS screen, countdown, team, Storm Route, ducks, vault, shop, challenges. `python3 fx_run.py fx_new`, then `python3 export_x.py` makes the packs `x-battle` and `x-play` |
| `studio/inst.py`, `kit.py`, `song.py`, `studio.py`, `dsp.c` | instruments, drums, notation, synthesisers, mixing |
| `studio/export.py` | cuts everything into small packs for the game (Ogg Opus and MP3) |
| `build/sound_src.js` | the player in the browser: loading, layers, crystals, ducking, volume |
| `build/game_src.js` | the hooks into the game: which music, when, and which sound for which moment |
| `build/soundtrack_src.html` | the listening page (`arena/soundtrack.html`) |
| `build/make.py` | puts the player, the hooks and the tempo and key of every piece in one file: `sound_cn.js` |
| `build/integrate.py` | the only three edits in `arena/index.html`; can be run again on every newer version |
| `build/test_*.py` | tests in the real game with Chrome and WebKit. `test_a*`: Battle flow (1), taps (3), Daily (4), team, shop and friends (5), a whole Battle (7), endings (8), a new hero wakes up (9), online duel, Stop, Voices Less and Off, Classic (10), not enough Flux and challenges (11), loudness of the new screens (12), both listening pages (13), the shared dice of an online duel (14); `test_wk4`: Battle flow in the iPhone's engine |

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
- The sound never throws the shared dice. In an online duel (and in the Daily) the game swaps `Math.random` for a seeded one, so that both phones play the same shot. Use `RND()` in `sound_src.js` and `game_src.js`, never `Math.random()`. `test_a14.py` plays the same online shot with sound on, voices off, Classic and no sound: path and number of throws must be equal.

## Rights
Instrument samples: VS Chamber Orchestra Community Edition and VCSL, both by Versilian Studios, both CC0 1.0 (free, also for paid games).
All other sound comes from our own code. The music was composed by an AI (Claude): in many countries it is not certain that such music can be protected by copyright, so ask a lawyer before a big release.

# The voices (24-12-2026)

Nine heroes, the announcer and the Storm Child (boy and girl), each with a voice and lines of his own. In the game: `arena/voice/<who>.<ogg|mp3>.bin` (one pack per speaker), played by `sound_cn.js`. Listening and voting page: `arena/voices.html`.

## What is what
| Place | What it does |
|---|---|
| `voice/lines.py` | all spoken lines with the way they are said; `*` = approved by David word for word |
| `voice/record.py` | records every line with a free voice model (VoxCPM2) on this computer, from one short reference per character |
| `voice/refs/` | the twelve references: they fix who is speaking. Keep them, otherwise a new line gets another voice |
| `voice/post.py` | cleaning, the character effect (mask, lava, space, shadow, wood, storm hall) and equal loudness |
| `voice/choose.py`, `check.py` | two speech recognisers listen to every take, also through a phone filter; the best take wins |
| `voice/pack.py` | finished clips to packs |
| `voice/setup.sh`, `rebuild.py` | build this whole voice studio again from this folder |
| `voice/takes/`, `chosen.json` | the chosen recording of every line, before the effects |
| `build/sound_src.js` | `talk(who, moment, options)`: one voice at a time, priorities, never the same line twice in a row |
| `build/game_src.js` | "who speaks when": the rules per moment |
| `build/voices_src.html` | the page with the voices and five short scenes |

## Add or change a line
1. Change or add it in `lines.py` (moment + words + how it is said). In flight at most 3 words, elsewhere at most 7.
2. In `/home/claude/voice`, with `venv/bin/python`: start the voice server (`bash srv.sh > srv.log 2>&1 &`), then `record.py 301-306 ninja/go.2`. The take number is also the dice: the same number gives the same recording again, so use numbers that were never used (1 to 139, 1110, 1210 and 1310 are gone; for boy and girl 1 to 9).
3. `choose.py ninja/go.2` listens to all takes and keeps the best one. Take 0 is the line that is in the game now. If people did not like it, remove `raw/ninja/go.2~0.wav` first, otherwise it can win again. A person who can listen may choose better: put the wanted take alone in `raw/ninja/`.
4. `pack.py /home/claude/voice/final ninja` makes the packs again, only for the speakers you name.
5. `make.py <music version> <voice version> <version of sound_cn.js>` (24-12 in the evening: `2 2 4`): raise only the voice version when only voices changed, then phones do not load all the music again.
6. Copy `voice/`, `sound_cn.js`, `voices.html` to `arena/`, run `SV=<version of sound_cn.js> STAMP=1 python3 integrate.py`, the tests, and publish.

## Set it up in an empty workspace
First the music studio (above: copy the folders and compile `dsp.c`; the instrument samples are not needed for voices). Then `bash sound-studio/voice/setup.sh`: it makes `/home/claude/voice`, downloads the free models (about 4.2 GB) and puts back the twelve references and all 324 lines. Tested on 24-12: every line comes back with the same length (within 0.01 s) and the same loudness (within 0.6 dB). One take costs about 15 seconds on two processor cores, as long as nothing else is running.

## A new speaker (a tenth hero, another child)
1. Voice: ask the server for a sentence of 6 to 10 seconds with only a description (`tts.say(text, style)` without `ref`), about ten different seeds. Calm sentences: exclamation marks make every voice shout. Choose one, cut it to about 4 seconds (`cutref.py` shows how) and save it as `ref/cut_<who>.wav`, plus a line in `ref/final.json` and a copy in `voice/refs/`.
2. His lines in `lines.py`, his basic mood in `BASE` (`record.py`), his pitch in `HOME` (`choose.py`), his size, pitch and effect in `SHAPE`, `PACE` and `FX` (`post.py`).
3. Who speaks when: `game_src.js`. A calm style for the reference and in `BASE` keeps the voice low: with 'bold, bright' the boy went up to the voice of a small child.
4. Test that people can tell the voices apart: mix the clips, let someone who does not know the names say who is who.

## The Storm Child (24-12-2026)
The player himself, a boy or a girl: the game looks at the portrait (`kidOf` in `game_src.js`; the girls among the 30 portraits are in `GIRLS`). Same 19 lines for both, the approved ones of 16-12 plus lines chosen by vote.
- David's rule: he speaks only at the start, at the end, when somebody falls below half, and when his Ultimate is ready. Always between two turns, never over a hero.
- VS screen: the bolt stands alone, then MY Storm Child speaks, never the rival's (vote of 24-12). In the match the rival's Storm Child may answer; every rival has his own size of voice (`kidSize`).
- At the end the hero or the Storm Child speaks, by turns, so there are never two of them in a row.
- A small spark sounds just before he speaks (`pre`), so you know it is you.
- One line of a Storm Child per change of turns, my Ultimate goes first. When the next ball is already on its way his line is dropped (`when`, `between()`). After a knock-out only the result is spoken (`onlyResult()`).
- Casting: the first boy failed a blind listening test (he was taken for a woman), the first girl sounded like a small child. Now: a light young male voice made 18% smaller (`formant` 1.18, home pitch 238 Hz) and a cool, dry girl made 15% smaller (1.15, 246 Hz). In later blind tests the listener (an AI, Gemini) heard a boy (12 in one test, 21 in another) and a teenage girl (16 to 19). No person has judged them yet. Two ways of directing them are used by turns (`BASE` in `record.py`): calm and close, or easygoing and cocky. Directions like 'bright' or 'hero' make them shout.
- Always test a new voice like that: mixed with other candidates, names hidden, and ask for sex, age and attitude first.

## Rules we agreed on
- One voice at a time. Result > Ultimate > Stormheart > verdict > storm > everything else. The hero speaks as much as possible, the announcer only for the big moments (David).
- A turn: you take a hero (his own words the first time) > launch > in flight the storm and his powers > the ball is gone, the announcer gives his verdict > the hit lands, a hero reacts.
- No text on the board: the voice carries the meaning. Made for 10+: no blood, no insults. A weak shot never makes the player feel bad.
- Settings, Sound: Voices All / Less / Off.

## Rights
Voices are synthetic. VoxCPM2 (OpenBMB) and Kokoro-82M (hexgrad): both Apache 2.0, also for paid games. The announcer, Snowman, Graviton and Vampira started from a Kokoro voice, the others were designed from a description. No recording of a real person was used.
Some app stores and platforms ask you to say that voices were made with AI: check that before a release.
