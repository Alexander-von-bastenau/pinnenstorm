# Children of the Storm

A portrait mobile duel game by **Rival Kin** · Jeffrey & David

[Play Children of the Storm](https://alexander-von-bastenau.github.io/pinnenstorm/arena/) · [Open the game source](arena/index.html)

Choose three heroes and take turns firing their balls through a field of crystals. Every shot deals damage to your rival. Do you take the clear line through gold crystals to charge your Ultimate, or bank a shot off the wall for a chance at the moving **Stormheart**?

## Your first duel

Start with **Chapter 1 — Awakening**. On the Storm Planet, Orvan teaches you to break training constructs, collect gold and strike the Stormheart. After four challenges, you face him in a duel.

In a standard battle, each player gets two shots per hero. Pick a hero ball, drag to aim, then tap the board to fire. Watch how the board changes during your rival’s turn. Knock their HP down to zero or finish with more HP when the shots run out.

## Ways to play

| Mode | What to expect |
| --- | --- |
| Campaign | Learn the game across five levels in Chapter 1. |
| Battle vs computer | Choose Rookie, Normal, Hard or Master. |
| Two players | Take turns on one device. |
| Online duel | Challenge a friend on another device. |
| Daily Trial | Take three shots with the assigned hero. Retry to improve your best result. |

## Heroes and arenas

The nine heroes are **Ninja, Snowman, Sniper, Doctor, Graviton, Gasmask, Magmaniac, Vampira** and **Druid**. Each brings a different ball ability, map ability and Ultimate.

| Arena | What to watch for |
| --- | --- |
| Storm Arena | Learn bank shots and line up the Stormheart. |
| Event Horizon | Break the last seal to trigger a Supernova. |
| Shattered Crown | Aim your first hit to steer the spreading crack. |
| Spore-Lung Canopy | The flowers can catch your ball and launch it back up. |
| Hungry Caldera | Watch which vents are charged before you shoot. |
| Shifting Glacier | Check the angle of the ice shelves before each turn. |

## Run locally

Download and extract the repository or clone it. From the folder containing `arena/`, start a static server with Python 3.

**Windows**

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

**macOS or Linux**

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000/arena/](http://localhost:8000/arena/) on the same computer. Stop the server with Ctrl+C. This command serves the game only on that computer. For phone play, use the hosted game link above.

## Repository guide

The repository still uses the original name `pinnenstorm`. Work on the current game in [`arena/`](arena/). The root [`index.html`](index.html) is the older prototype.

| File | Purpose |
| --- | --- |
| [`arena/index.html`](arena/index.html) | Game loop, physics, heroes, modes, UI and online integration |
| [`arena/arena_bg.js`](arena/arena_bg.js) | Arena backgrounds |
| [`arena/sw.js`](arena/sw.js) | Service worker and offline caching |
| [`arena/stats.html`](arena/stats.html) | Storm Lab dashboard for the development team |
| [`arena/rivals/`](arena/rivals/) | The 60 AI rivals: names, looks, way of playing, league and ranking. After a balance change, run [`tools/measure.py`](arena/rivals/tools/measure.py) to measure their strength again |

**Backend and playtesting.** The game uses browser storage and Firebase for features including account sync, online duels, trial results and playtest analytics. Running a local web server leaves the configured online services connected. Use a separate Firebase test project for development that writes data. Verify the active Firestore and Realtime Database rules before deployment.

## Report a playtest issue

Include your device, OS, browser or home-screen mode, game mode, arena and hero. Describe what you did, what you expected and what happened. For an online duel, include what each player saw and whether either device lost connection. Leave account details and private room codes out of screenshots.

## For makers

- **Test site** (own saved data, no rankings or online duels): https://alexander-von-bastenau.github.io/pinnenstorm/test/arena/
- **What is online now**, and what was online before: https://alexander-von-bastenau.github.io/pinnenstorm/versions.json
- Every push is checked by itself: the game is played by automatic players and opened on 17 screens. Only a green check goes live.
- **Something broken?** Actions > Publish > Run workflow > `previous` puts the version before it back in about 2 minutes.
- Working with an AI chat? It must read [CLAUDE.md](CLAUDE.md) first.
