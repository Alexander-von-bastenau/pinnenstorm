# Messages on the phone

Two messages: "Your free pack is ready" and "Nova passed you in the Daily". Only for players who tapped yes, between 8:00 and 22:00 Brussels time, and at most three "passed you" messages a day.

**What works without any setup:** messages while the game is open or still alive in the background (`arena/home4_cn.js`).
**For a closed game** three things are needed, once, by Jeffrey:

1. Open `arena/tools/push/keys.html` on a computer and press the button. Put the secret in GitHub (Settings, Secrets and variables, Actions, name `COTS_PUSH_KEY`). Nobody else ever needs it.
2. Give the public part to Claude: it goes into `PUB` at the top of `home4_cn.js`.
3. Add this rule to the database (Firestore, Rules), only after a clear yes:

```
    // push/{uid}: may we send this phone a message? x = address of the phone, locked with a key only the sender has
    match /push/{uid} {
      function okn() {
        let d = request.resource.data;
        return d.keys().hasOnly(['x', 'd', 'f', 'ts']) && d.keys().hasAll(['x', 'd', 'f', 'ts'])
          && d.x is string && d.x.size() <= 1600 && d.d is bool && d.f is int && d.f >= 0 && d.ts is int && d.ts <= request.time.toMillis() + 600000;
      }
      allow read: if true;
      allow create, update: if request.auth != null && request.auth.uid == uid && okn();
      allow delete: if request.auth != null && request.auth.uid == uid;
    }
```

`.github/workflows/push.yml` runs `send.py` every 15 minutes, but only from `main`. GitHub can be some minutes late. An iPhone only allows messages when the game stands on the home screen (iOS 16.4 or newer).
Test: `python3 test_send.py`.

## A second small rule for the seasons
At the end of a month trophies are halved. The rule for `trophies/{uid}` allows at most 50 down per match, so the public row walks down in steps (the phone itself and every list show the right number for players who did not play yet). To let it fall at once, in `allow update` of `trophies/{uid}` leave out the two lines that start with `resource.data.t - request.resource.data.t` and `resource.data.h - request.resource.data.h`. Going down gives a player no advantage.
