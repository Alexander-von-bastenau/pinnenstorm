# The 30 other Storm Children (24-12-2026). Characters and lines: ChatGPT wrote, Grok and Gemini criticised, Claude decided with the majority.
# * = this text was already in the game (the 15 keepers of the guild maps). Order: start, ult, low, high, win, lose
B={
'astro':("Space nerd who'd lose twice for a better look",["I built this for science!*","Does it bounce in space?"],["Launch sequence, go!","Lights are green!"],"My orbit's shrinking!","You're losing altitude!",["Fascinating. Try again!*","I'm naming that bounce after me."],["Wow. Do that again!*","Wait, I need a pencil!"]),
'astro2':("Fearless test pilot who loves a rough ride",["Helmets on. I fly fast.","Window seat's yours."],["Boosters lit. Hold tight!","Cleared for takeoff!"],"Bit of a shake!","Bumpy ride back there?",["You can open your eyes now.","We made it! How's my hair?"],["Where'd you learn to fly?","Okay, you fly. I'll wave."]),
'crown':("A lonely king who remembers every face in his hall",["This was a kingdom once.*","Do you remember the music?"],["The throne calls again.","My power has returned."],"I have lost more.","Crowns are heavy, no?",["It still is mine.*","The hall will sing again."],["Then wear it better than I did.*","I'd follow you."]),
'crown2':("Elegant collector who saves a piece of every duel",["I kept a place for you.","Even broken gold shines."],["Look. It shines again.","Gold in every seam."],"Easy. Small stitches.","A thread's come loose.",["That one's worth keeping.","A perfect fit, this crown."],["A page for you, too.","I'll press a flower for you."]),
'dancer':("Generous partner who can coax anyone onto the floor",["Let the wind carry you!*","Here, take my hand!"],["Feel that wind rise!","Watch this spin!"],"Back on my toes!","Careful with that turn!",["Dance with it, not against it.*","We made the sky dance!"],["What a dance!*","You can lead the next one."]),
'dancer2':("Daredevil who sees a springboard in every wall",["How high do you dare?","I bet I can jump that."],["Double flip coming up!","I've got the height!"],"Still got my balance!","Mind the drop!",["Landed on both feet!","Who needs a floor anyway?"],["Teach me that flip!","I meant to land sitting down."]),
'inventor':("Brilliant builder with no idea what that noise was",["Every part does something. Probably.*","Ignore the funny smell."],["Needle's past the red!","Big button's glowing!"],"That sounded expensive.","So that's its job!",["It works! It works!*","Quick, write down what I did!"],["You broke my machine. Brilliant!*","Can I borrow that idea?"]),
'inventor2':("Precise mechanic who fixes everything with a hairpin",["Pass me that tiny screw.","Lens clean. Hands steady."],["Locked into place.","All gears are singing."],"I can fix that.","Found a weak spot.",["Fixed it with one hand.","And one screw left over."],["So that's where that goes.","I need a smaller screwdriver."]),
'jester':("Loud little showman willing to fall for a laugh",["Left is right and up is funny!*","I brought my own applause!"],["Drumroll, please!","Wait for the punchline!"],"Who moved the floor?","There's the funny face!",["Hee hee! Again, again!*","I give myself a ten!"],["Oh! The joke is on me.*","Even my hat fell over!"]),
'jester2':("Deadpan magician who plants surprises in your pockets",["Check your pockets before we start.","Pick a hand. Any hand."],["I've saved one trick.","Watch my sleeve."],"Who took my star?","Missing something yet?",["That's where your star went.","Go on. Check your pocket."],["How'd you get that in there?","I winked. You switched hands."]),
'knight':("Gatekeeper who treats every challenger with grave courtesy",["Nobody passes my gate.*","State your name, challenger."],["Sword drawn.","My blade is awake."],"Hold the line.","Your guard is slipping.",["The gate holds.*","My watch continues."],["Well fought. You may pass.*","I'll open it myself."]),
'knight2':("Earnest cadet desperate to get every detail right",["Boots polished. Helmet straight. Ready!","Do we salute first?"],["Permission to be awesome?","Sir, I'm glowing!"],"Chin up. Chin up.","Clean hit, I think!",["That earns a medal, right?","That's going in my report!"],["I forgot to breathe again.","I salute you!"]),
'monk':("Quiet competitor who can hear his own heartbeat slow",["Breathe. Then aim.*","Listen between the beats."],["Stillness. Now the lightning.","I feel perfectly still."],"Let it pass.","Find your breath.",["The storm stays calm.*","My heart never raced."],["You found your centre.*","You made me hold my breath."]),
'monk2':("Patient observer who spots the first ripple before anyone else",["See that little curve?","Water remembers every touch."],["The wave has risen.","Here comes the tide."],"Ripples reach me too.","Watch the ripples spread.",["Right where the water settles.","I knew from the first ripple."],["I read that curve backwards.","One ripple did that?"]),
'pirate':("Treasure hunter whose eyes are bigger than his ship",["My treasure, my rules!*","Race you to the gold!"],["Wind in every sail!","All hands on deck!"],"We've sprung a leak!","You're taking on water!",["Better luck next tide!*","Gold up to my ears!"],["Blast! Take the gold, then.*","At least leave me the map."]),
'pirate2':("Sharp captain who counts every coin and feeds everyone first",["How much for that crown?","We split it. I get more."],["Time to cash in.","Gold to the brim!"],"There goes lunch.","That'll cost you.",["The crew eats well tonight!","I'll need both pockets for this."],["We can share the last biscuit.","Keep it. I like your style."]),
'priest':("Kind seer who quietly roots for a surprise ending",["The crystals already know how this ends.*","I dreamt of this duel."],["The crystals are singing.","My vision is clear."],"This part gets dark.","Your light flickers.",["As it was foretold.*","Just like my dream."],["Even the storm is surprised.*","I like your ending better."]),
'priest2':("Sunny perfectionist who straightens things wherever the light falls",["Stand here. The light's better.","That sun looks a little crooked."],["The light lines up.","Sun's at its peak!"],"Just a passing cloud.","You're in my shade.",["Look at that perfect line!","There's my patch of sunshine!"],["Even the sun leans your way.","I'll straighten your crown."]),
'punk':("Cool kid who secretly wants someone to impress him",["Bet you can't.*","Impress me."],["Spark hits hard!","Careful. I'm charged."],"Okay, I'm listening.","Feeling that yet?",["Yeah, thought so.*","Didn't even tie my shoes."],["Okay. That was sick.*","Teach me that. Seriously."]),
'punk2':("Restless drummer who hears the duel through her headphones",["Headphones on. Count me in.","Can you keep a beat?"],["Drop hits now!","Bass turned up!"],"My heart skipped!","Hear that bass kick?",["That's how you end a show!","Still tapping? Me too."],["I'm stealing that rhythm.","Run that last bit back!"]),
'rider':("Fearless tracker who takes orders from a tiny cub",["Gently. She bites.*","She's got your scent."],["Her fur's standing up.","Hear that growl?"],"Easy, girl. I'm fine.","She's closing in.",["Good girl.*","All right, you get my dinner."],["She likes you.*","Hey, whose side are you on?"]),
'rider2':("Fierce big sister conducting a duel at bedtime",["Quiet, we're on the last page.","One duel before bed."],["Even her whiskers glow.","Softly now. Big magic."],"Shh! She moved.","Getting sleepy over there?",["And they won. The end.","She slept through all that!"],["I'll tell her who won.","One more story, then a rematch."]),
'shadow':("A vanishing act who secretly hopes someone notices",["Look away.","Behind you."],["My shadow's awake.","Dark enough now."],"You heard that?","There you are.",["You never saw it coming.*","Gone before you blinked."],["You saw me.*","What gave me away?"]),
'shadow2':("Puzzle solver who lets you walk into the answer",["Which corner did you miss?","There's a pattern. Find it."],["Every piece is here.","Last piece found."],"A piece is missing.","See it now?",["You looked where I pointed.","It was right under your thumb."],["You're my new favourite puzzle.","Show me where it changed."]),
'tank':("Stone faced tough guy who collects dents with pride",["Go on. Hit me.*","Pick a shoulder."],["Stand back. Really.","Now the heavy one."],"Nice dent.","Heavy enough?",["Didn't feel a thing.*","Armour's fine. Floor isn't."],["Ow. Respect.*","Best dent yet."]),
'tank2':("Impatient fighter who repairs every crack and comes back swinging",["I've got places to be.","Try and crack this."],["Finally! I'm boiling!","Now we break things!"],"Cracks can be fixed.","Starting to crack?",["There. Now I can sit down.","What crack? I fixed it."],["Hand me the glue.","Give me five minutes. Maybe two."]),
'wild':("Breathless forest racer who never stops to pick a trail",["Run with the wind!*","Last one up gets pinecones!"],["Antlers all lit up!","Wind's behind me!"],"Branches in my face!","Can you keep up?",["Too slow, too tame!*","First to the top!"],["Ha! You run wild too.*","Same race back?"]),
'wild2':("Cheerful gardener with a wild streak and muddy boots",["Hope those boots are old.","Let's see what grows here."],["Everything's blooming at once!","Roots are stirring!"],"Try pulling me out!","Look at you sway!",["Ha! Look what I grew!","Gold grows on trees after all!"],["I planted that one upside down.","You get first pick."]),
'witch':("Smug weaver who hides secrets in plain sight",["I hid the best crystals where you never look.*","Which colour are you afraid of?"],["My spell is complete.","Last knot tied."],"A little tangled.","You're in my web.",["Told you so.*","You followed the wrong colour."],["Hmm. You looked.*","Where did you learn that knot?"]),
'witch2':("Adventurous brewer who tastes everything before checking the label",["Do you like bubbles?","Was that six stirs or seven?"],["Seventh stir. Perfect!","It's bubbling over!"],"That's a bit strong!","A little too fizzy?",["I'm bottling that one!","Seven stirs. Never fails!"],["Never drink the purple one.","Can I have your recipe?"]),
}
import json,os
MOOD=dict(start='inviting a rival to a duel',ult='power is rising, excited',low='just took a hit, keeps the spirit',high='teasing the rival',win='happy, proud',lose='good loser, amused',hi='greeting a rival',wi='pleased after winning',lo='lighthearted after losing',re='meeting an old rival again')
RV=os.environ.get('RIVALS','/home/claude/repo/arena/rivals/rivals_data.js')   # the own words of the 60 AI rivals stand in the game: never typed again here
def rivals():
    t=open(RV,encoding='utf8').read(); return json.JSONDecoder().raw_decode(t[t.index('window.RIVALS=')+14:].lstrip())[0]
def kid_lines(said=('wi','lo','hi')):
    o=[]
    for k,(p,s,u,lo,hi,w,l) in B.items():
        for m,vs in (('start',s),('ult',u),('low',[lo]),('high',[hi]),('win',w),('lose',l)):
            for i,t in enumerate(vs): o.append((k,f'{m}.{i+1}',t.rstrip('*'),MOOD[m],t.endswith('*')))
    try: R=rivals()
    except OSError: R=[]
    for m in said:
        for r in R:
            k=r['av'].get('k')
            if k: o.append((k,f"{m}-{r['n'].lower()}",r[m],MOOD[m],True))
    return o
SECOND={}   # the second rival with the same portrait: a slightly other size of voice
def order():
    seen={}
    for r in rivals():
        k=r['av'].get('k')
        if k: seen.setdefault(k,[]).append(r['n'].lower())
    return seen
if __name__=='__main__':
    import sys,re; sys.path.insert(0,'/home/claude/voice/lines'); from collections import Counter; import lines as L
    old={l[2].lower().strip(' .!?') for l in L.all_lines() if l[0] not in B}; n=0; C=Counter(); W=Counter()
    for k,(p,s,u,lo,hi,w,l) in B.items():
        for m,vs in (('start',s),('ult',u),('low',[lo]),('high',[hi]),('win',w),('lose',l)):
            for t in vs:
                f=t.endswith('*'); t=t.rstrip('*'); n+=1; C[t.lower().strip(' .!?')]+=1; c=len(t.split()); mx=6 if m in('start','win','lose') else 4
                if c>mx and not f: print('too long',k,m,t)
                if t.lower().strip(' .!?') in old: print('exists already',k,m,t)
                for x in ('cousin','crown','storm','full power','ready'): W[x]+=x in t.lower()
    print(n,'lines','double:',[t for t,c in C.items() if c>1],dict(W))
