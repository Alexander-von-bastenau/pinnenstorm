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
