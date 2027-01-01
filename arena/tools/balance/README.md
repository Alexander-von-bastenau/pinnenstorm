# Balance check of Children of the Storm

**The rule (Jeffrey, 24-12-2026):** every time something in the game changes, we check the balance, and the balance goes back to the line. The line is where Jeffrey and David find it good.

## When
| Change | Check |
|---|---|
| Damage, health, crystals, gold, bounce, ball size, aim line, Ultimate, hero power, map, turn order, match length | full check before AND after, before it goes live |
| New hero or new map | full check, plus its own row in `line.json` |
| Matchmaking, who plays which map, rewards | short check (which heroes and maps meet each other changes too) |
| Pictures, sound, texts, menus | no matches needed, but say so in the report |

If you are not sure: check.

## How
```
python3 -I balance.py run --minutes 12      # about 1,200 matches, enough to see big changes
python3 -I balance.py run --minutes 50      # about 5,000 matches, for a decision or a new reference
```
`OFF THE LINE` = outside the agreed range by more than the margin of the measurement. `MOVED` = clearly different from `reference` in `line.json`, the last measurement of the live game. A change may not add a line to either list. What is already off the line today waits for a decision on the Council card 'Balance of heroes and maps'.

## Hero levels (`arena/level_cn.js`, 24-12-2026)
```
python3 -I balance.py levels --minutes 28 --pairs 5-6s,6-5s,5-6     full matches; 8-3 = two equal players, 5-6s = the better player has level 5 and his rival 6
python3 -I economy.py                                               90 days of six kinds of players: how fast they level up and how big the lead in a normal Battle is
```
Checked again on 25-12-2026: the 8% limit did not hold for a team with one low hero (levels 10, 10 and 1 against 1, 1 and 1 was worth 13%). It does now; teams with three equal levels did not change. `--pairs 10.10.1-1` measures such a team. Measured (767 matches): both level 8: 8.9 shots, 21.0% per shot, first player wins 52.7% (5.0). 10-10-1 against 1-1-1, two equal players: 58.9% (4.9). The rules themselves are tested in `arena/tools/levels/`.
Storm Cores open by damage since 25-12-2026, not by crystals. Crystals per player and match, measured: 68 on Frost Anchor, 241 on Eye of the Storm. What the loser takes from his rival's health: 61 to 75% on every map. The 90-day simulation used 120 to 230 crystals, so on the newer maps the live game was two to three times slower than simulated; with damage it is what was simulated.

Three rules that must stay true:
1. Two equal teams of level 8 play the same match as two teams of level 1 (shots and % of health per shot).
2. In a normal Battle the lead stays around zero, so the level does not decide who wins (rule of Jeffrey and David, 27-11). The AI rivals take care of that: they train along with the number of Battles you played (`PAR`).
3. Nobody gets stuck: the next level opens by rank or by Battles played (`PLAY`). Neither can be bought.

Measured on 24-12-2026 (8,179 matches):

| | Shots per match | % of health per shot | Better player wins |
|---|---|---|---|
| Level 1 (reference) | 8.8 | 21.0 | 71.5 (2.3) |
| Both level 8 | 8.7 | 21.2 | 71.4 (3.0) |
| Better player one level lower | 9.1 | 19.2 | 68.8 (2.6) |
| Better player one level higher | 9.2 | 19.2 | 70.3 (2.5) |
| Better player 3, rival 8, limit 12% | 9.3 | 19.2 | 61.5 (3.4) |
| Better player 3, rival 8, limit 8% | 9.2 | 19.2 | 62.5 (4.9) |

So a normal Battle (lead between -4 and +5%, simulated) is about on the line. The biggest possible lead is not, but that is now only possible between two real players with the same trophies and a very different number of Battles. Between two equal players the biggest lead gives 55 to 57%, one level 53%. How much a lead may be worth is for Jeffrey and David (Council card Hero levels). Change `STEP`, `SOFT`, `PLAY`, `PAR`, the costs or the health rule = run both again. A normal `run` measures without levels.

## Damage per map (1-1-2027, yes of Jeffrey and David)
On four maps a shot did too much damage, so a match was over before anybody had an Ultimate. `TEST.ms` in index.html holds the scale per map, `TEST.p2` the extra health of the second player there, `TEST.uk` the Ultimate. They only count in matches of two players: the Daily and the campaign keep their own numbers (`arena/tools/play/map_scale.py` checks that). 6,910 matches in three rounds:

| Map | Scale | Shots | % of health per shot | Matches with an Ultimate | First player wins | Better player wins |
|---|---|---|---|---|---|---|
| Shattered Crown | 0.80 | 7.8 to 9.0 | 24 to 20 | 63 to 88% | 53 (4) | 71 (6) |
| Spore-Lung Canopy | 0.72 | 7.8 to 9.1 | 24 to 19 | 50 to 70% | 51 (4) | 64 (6) |
| Hungry Caldera | 0.73 | 7.5 to 9.5 | 27 to 20 | 11 to 49% | 51 (4) | 74 (5) |
| Frost Anchor | 0.68 | 6.3 to 8.4 | 32 to 24 | 3 to 33% | 49 (4) | 68 (6) |

With a full Ultimate the better player won only 64% on these maps: a guaranteed hit then weighs too much. With `TEST.uk` 0.85 it is 69%. `balance.py measure --maps crown,glacier` measures only some maps.

## Back to the line, in this order
1. The change itself: make it weaker or stronger until the numbers are back.
2. The map: a map that favours a hero is changed, the hero is not (standing rule, 27-11).
3. The hero's own power.
4. The hero's damage number.
5. Last: the extra health of the second player. Always look at it again after 1 to 4.

Never with a ceiling on a big shot (principle: a good shot is never held back) and never with extra luck.

## Moving the line
Only when Jeffrey and David both say yes. Then change `target` in `line.json` and save the measurement under `approved`. As long as `approved` is empty, new numbers are compared with `reference`: the live game of 24-12-2026, which is only how it is today.

## The ruler
`players.json` and `harness.js` hold the two test players. Never change them: old and new numbers could no longer be compared. A new map gets its own row in `players.json` (function LEARNF, 2,500 shots).

Computer matches are not people. When there are enough matches of testers in Storm Lab, compare them with these numbers.

After a balance change, also measure the 60 AI rivals again: `arena/rivals/tools/measure.py`.
