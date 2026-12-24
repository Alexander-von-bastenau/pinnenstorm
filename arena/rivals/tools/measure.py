"""Measures how strong the 60 AI rivals are, with whole matches on the real game code (no drawing, virtual clock).
Run it again after every balance change: damage, health, heroes, maps or rivals_brain.js. Otherwise the ranking no longer fits.

  python3 measure.py play 900 a.jsonl          plays 15 minutes (about 1,700 matches; start a second one at the same time with b.jsonl)
  python3 measure.py fit a.jsonl b.jsonl       shows the new strengths and what changes, writes nothing
  python3 measure.py fit a.jsonl b.jsonl --write   puts s (strength) and t (trophies) into ../rivals_data.js

2,000 matches or more give a usable result. Needs Python with playwright and numpy, and Google Chrome.
First used on 23-12: 3,880 matches, the strongest is Haldo (610), the weakest Nuvia (30)."""
import sys, os, re, json, time, random
HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, '..', '..', 'index.html')
DATA = os.path.join(HERE, '..', 'rivals_data.js')
LOW, PER = 30, 145   # trophies = LOW + PER * strength


def rivals():
    t = open(DATA, encoding='utf-8').read()
    return json.loads(t[t.index('window.RIVALS=[') + 14: t.rindex('];') + 1])


def play(secs, out):
    from playwright.sync_api import sync_playwright
    B = rivals(); N = len(B); rng = random.Random(); t0 = time.time(); n = 0
    JS = "(L)=>L.map(function(x){var r=__match(RIVALS[x[0]],RIVALS[x[1]],x[2],x[3]);return [r.w,r.t,r.sh,r.err.length,r.ul[0]+r.ul[1]];})"
    order = sorted(range(N), key=lambda i: B[i]['s'])
    with sync_playwright() as p:
        chrome = '/usr/bin/google-chrome'
        b = p.chromium.launch(executable_path=chrome if os.path.exists(chrome) else None, args=['--no-sandbox', '--allow-file-access-from-files'])
        c = b.new_context(viewport={'width': 402, 'height': 874})
        c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'firebase')) else r.continue_())
        pg = c.new_page()
        pg.add_init_script(open(os.path.join(HERE, 'harness.js'), encoding='utf-8').read())
        pg.add_init_script("localStorage.setItem('cots-tut','1');localStorage.setItem('cots-seen','1');localStorage.setItem('cots-nick','Tester');localStorage.setItem('cots-gate','legacy');localStorage.setItem('cots-tnote','1');")
        pg.goto('file://' + os.path.abspath(GAME)); pg.wait_for_timeout(6000)
        pg.add_script_tag(content=open(os.path.join(HERE, 'arena.js'), encoding='utf-8').read())
        pg.evaluate('__prep()')
        with open(out, 'a') as f:
            while time.time() - t0 < secs:
                L = []
                while len(L) < 10:                       # neighbours on the ladder say the most, a few far ones keep the scale honest
                    i = rng.randrange(N); j = i + rng.choice([-1, 1]) * rng.choice([1, 2, 3, 5, 8, 12, 16, 22])
                    if not 0 <= j < N: continue
                    a, d = order[i], order[j]; L.append([a, d, rng.randrange(2), B[rng.choice([a, d])]['map']])
                for k, r in zip(L, pg.evaluate(JS, L)): f.write(json.dumps([*k, *r]) + '\n'); n += 1
                f.flush()
        b.close()
    print(n, 'matches in', round(time.time() - t0), 's')


def fit(files, write):
    import numpy as np
    B = rivals(); N = len(B); R = [json.loads(l) for f in files for l in open(f)]
    bad = sum(r[7] > 0 for r in R); R = [r for r in R if r[7] == 0]
    W = np.zeros((N, N)); M = np.zeros((N, N))
    for a, c, first, mp, w, *_ in R:
        M[a, c] += 1; M[c, a] += 1
        if w == 0: W[a, c] += 1
        elif w == 1: W[c, a] += 1
        else: W[a, c] += .5; W[c, a] += .5
    old = np.array([b['s'] for b in B]); r = old.copy()
    for _ in range(400):                                 # who beats whom, with a weak pull to the strength we already had
        P = 1 / (1 + np.exp(-(r[:, None] - r[None, :])))
        r += .7 * ((W - M * P).sum(1) - 0.6 * (r - old - (r - old).mean())) / ((M * P * (1 - P)).sum(1) + .6)
    r = np.maximum(0, r + old.mean() - r.mean()); t = np.round(LOW + PER * r).astype(int)
    print(len(R), 'matches,', bad, 'broken; first shooter wins', round(np.mean([x[4] == x[2] for x in R]), 2), '; seconds', round(np.mean([x[5] for x in R])), '; shots', round(np.mean([x[6] for x in R]), 1))
    for i in sorted(range(N), key=lambda i: -t[i]): print(f"{t[i]:4d}  {t[i] - B[i]['t']:+4d}  {B[i]['n']}")
    if not write: return print('nothing written (add --write)')
    s = open(DATA, encoding='utf-8').read()
    for i, b in enumerate(B):
        a = f'{{"n":{json.dumps(b["n"], ensure_ascii=False)},'; k = s.index(a); e = s.index('\n', k); line = s[k:e]
        new = re.sub(r'"s":[0-9.]+,"t":\d+', f'"s":{round(float(r[i]), 2)},"t":{t[i]}', line, count=1); s = s[:k] + new + s[e:]
    open(DATA, 'w', encoding='utf-8').write(s); print('written to rivals_data.js')


if __name__ == '__main__':
    if sys.argv[1:2] == ['play']: play(float(sys.argv[2]), sys.argv[3])
    elif sys.argv[1:2] == ['fit']: fit([a for a in sys.argv[2:] if not a.startswith('--')], '--write' in sys.argv)
    else: print(__doc__)
