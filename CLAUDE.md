# Children of the Storm: rules for every AI chat that touches this repo

The game: `arena/index.html` (one big page) plus the code files next to it. Live: https://alexander-von-bastenau.github.io/pinnenstorm/arena/
Owners: Jeffrey and David (studio Rival Kin). Several chats work here at the same time, so follow this exactly.

## How a change goes online
1. `git fetch` first. Look at what other chats pushed since your copy, and build on that. Never force-push `main`.
2. Work on the branch `test`, or on your own branch and merge it into `test`. A push to `test` that passes the **Quick check** is on the test site after 2 minutes: https://alexander-von-bastenau.github.io/pinnenstorm/test/arena/
   Add `?all` to that address to see everything at once (Chapter 1 done, all worlds, steps, heroes and levels open, full purses).
   The test site is shut in: no database, own saved data, everybody sees levels and shop there. Rankings and seasons show pretend players there. Online duels and guild sync cannot be tested there.
3. Good? Give it a new version text (`arena v1 · DD-MM HH:MM` in index.html), merge `test` into `main` and push. The **Full check** plays the game and opens it on 17 screens (about 8 minutes). Only when it is green does the game go live. Red = nothing changed for the players: read the log, repair, push again. Never switch a check off to get something through.
4. Check that https://alexander-von-bastenau.github.io/pinnenstorm/versions.json names your commit.
5. **Going back:** GitHub > Actions > Publish > Run workflow, and write `previous`, a version (`25-12 10:52`) or a commit number. The next push to `main` takes over again.

## Before you push
- `python3 arena/tools/check.py` (seconds). The same check runs on GitHub.
- Changed something in a match? `python3 arena/tools/play/play.py cpu 3`, `wild 3`, `daily 12`, `guild 2`: an automatic player with real taps looks for stuck balls, wrong aim lines, frozen turns and errors.
- Hero levels, Flux, shop: `python3 arena/tools/levels/levels_test.py rules | account | evening | guide`. Online duel: `online_test.py` with the local Firebase emulator.
- Shop, wardrobe, loose parts of looks, free pack: `python3 arena/tools/levels/shop_test.py`. Seasons (Battle month, Emperor, Daily day/week/month): `season_test.py` in the same folder, with a clock it can turn.
- The second shot (Frost Anchor, storm cannon): `python3 arena/tools/play/second_shot.py`. Damage per map: `map_scale.py`. Messages on the phone: `arena/tools/push/` (README there).
- The test site has a pretend database with pretend players (`arena/tools/site/demo_db.js`), so rankings and seasons can be seen there.
- Storm Map: `python3 arena/tools/play/worldmap.py` flies to every world and zooms in on its village. The globes are calculated in `arena/tools/globes/` (the steps stand at the top of `bake.py`).
- Layout: `python3 arena/tools/screens/screencheck.py`, and look at the pictures yourself.
- **Balance (rule of the owners):** a change that can touch damage, health, crystals or shots is measured before and after with `arena/tools/balance/balance.py`, and brought back to the line in `line.json` before it goes live. The line itself only moves when Jeffrey AND David say yes. The one who starts wins about 52%, never more than 53%.

## Never
- Tests never talk to the real Firebase project. Block every host except your own.
- Firebase rules and other security settings: only after a clear yes from Jeffrey for exactly that change.
- No keys, passwords or player data in this repo: it is public.
- No letters or words on the game board during a match. A match needs no reading.
- Heroes always look to the right, in every picture and on the ball (Jeffrey and David, 1-1-2027).
- Looks are bought or won in a special event, never taken from a rival. `COTS_SHOP.grant('<name>')` gives one.
- Paying makes you faster, never stronger. No paid packs with a chance element. Everything you can buy can also be earned.

## Pictures and speed
- Pictures are files in `arena/img/`, with a fingerprint in the name. Put a picture in as usual and run `python3 arena/tools/images/extract.py`: it moves it out of index.html.
- Load a picture with `later(img, src, k)`: 1 = right after the home is on screen, 2 = when it is quiet, 3 = only when asked for. `needNow(img)` when it is needed at once. No `new Image()` with a direct `src` at the start.
- Changed a code file? Give it a new `?v=` number, in its script line and in the preload line in the head.
- The aim line must be exact: what it shows really happens. `play.py` checks it on every shot.
