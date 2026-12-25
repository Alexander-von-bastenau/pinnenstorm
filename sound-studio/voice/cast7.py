# auditions for the 30 other Storm Children: the way they look and are, with their own words
import sys,os,time; sys.path.insert(0,'/home/claude/voice')
from tts import say; import soundfile as sf
C={
'astro':("Nerdy teenage boy, bright light tenor voice, fast, amazed by everything, smiling, slightly breathless","Gravity and I have an arrangement. Special crystals spotted."),
'astro2':("Fearless teenage test pilot girl, clear voice with a husky edge, brisk, grinning, radio calm","Is that Stormheart as close as it looks? One small bounce."),
'crown':("Melancholic teenage prince, soft low voice, tired, noble, gentle, elegant British accent, slow","One opportunity can change the whole match. Let us make every crystal count."),
'crown2':("Melancholic young noblewoman, soft dark voice, graceful, slow, a little sad, elegant British accent","Perhaps the Stormheart will smile upon us. Every little gain has lasting value."),
'dancer':("Joyful teenage girl, light musical voice, springy rhythm, laughing, free, slight Spanish accent","Which way shall we twirl? Shall we dance around the edges?"),
'dancer2':("Carefree teenage boy, light breezy voice, springy, playful, laughing, slight Spanish accent","The walls are my friends. The long way is more fun."),
'inventor':("Hyperactive teenage inventor boy, cracking high voice, very fast, excited, giggling","That Stormheart needs a closer inspection. Let's test my latest adjustment."),
'inventor2':("Precise teenage girl mechanic, dry raspy lower voice, clipped, confident, tongue in cheek","Click, click. That should work. Every tool has its moment."),
'jester':("Teenage jester boy, sing-song voice jumping high and low, sly, laughing, theatrical","Watch closely. Actually, watch over there. Fancy a little surprise at the end?"),
'jester2':("Deadpan teenage magician girl, smooth quiet voice, straight face, tiny smile on the last word","Hello, lovely little Stormheart. Keep an eye on that moving star."),
'knight':("Brave teenage knight girl, firm clear voice, noble, warm, sure of herself, British accent","Careful steps make a strong finish. Every golden crystal has a purpose."),
'knight2':("Very serious teenage squire boy, stiff formal voice, earnest, precise, British accent","Ready precisely when you are. Straight ahead. Nice and simple."),
'monk':("Calm teenage monk boy, very slow, soft low voice, warm, peaceful, hint of a smile","Take your time. I certainly will. Nothing needs to be hurried."),
'monk2':("Calm young woman monk, slow quiet alto voice, serene, wise, gentle smile","The nicest things arrive slowly. Notice where the bounce will end."),
'pirate':("Cheeky teenage pirate boy, rough scratchy voice, laughing, bold, West Country accent","Gold ahead, full speed. There should be gold beyond that corner."),
'pirate2':("Sharp teenage pirate captain girl, low salty voice, deliberate, bargaining, Irish accent","Let's fill those golden pockets. A good captain knows when to wait."),
'priest':("Gentle mysterious young priestess, airy whispery voice, very slow, kind, otherworldly","A little help goes a long way. Even a difficult start can bloom."),
'priest2':("Sunny teenage boy, warm clear tenor voice, easy pace, delighted, neat, kind","The middle seems rather inviting today. Let's collect a little sunshine first."),
'punk':("Street punk teenage boy, low raspy lazy voice, bored cool, slow drawl, New York accent","Big prize. Quick shot. Ready? Gold first. Thinking comes later."),
'punk2':("Street punk teenage girl, husky gritty voice, fast, rhythmic, fearless, chewing gum, American accent","Let's make some noise. Quick quick. Gold won't wait."),
'rider':("Confident teenage boy from the far north, warm low voice, quiet, kind, Scandinavian accent","My cub likes those special crystals. Look carefully. The clues are there."),
'rider2':("Fierce teenage big sister from the far north, soft hushed voice, focused, tender, Scandinavian accent","Soft steps, clever crystals. We're saving something special for later."),
'shadow':("Mysterious hooded teenage boy, cold whisper, very quiet, slow, secretive","Wait until everything falls quiet. Watch the reflection, not the obvious path."),
'shadow2':("Mysterious hooded teenage girl, cool precise voice, brisk, quiet, superior, puzzle solver","The obvious path isn't always best. Find the pattern before it changes."),
'tank':("Grumpy strong teenage boy, gruff deep voice, blunt, annoyed, short sentences","Hide those crystals before they freeze. No detours. Down the middle."),
'tank2':("Grumpy strong teenage girl, hard low voice, impatient, blunt, annoyed","Why are those crystals still standing? A poor start needn't decide the ending."),
'wild':("Wild forest teenage boy, scratchy growling voice, excited, laughing, untamed","Watch this enormous whirly shot. Round we go, looking for gold."),
'wild2':("Wild forest teenage girl, raspy lively voice, laughing, untamed, full of energy","Time to shake the whole garden. There are treasures hiding among these branches."),
'witch':("Sly teenage witch girl, silky calm voice, slow, teasing, smug, mysterious","The right crystal changes everything. Even chance has a shape."),
'witch2':("Adventurous teenage alchemist boy, bouncy fizzy voice, light rasp, curious, mischievous","Which crystal makes the biggest surprise? Something interesting is brewing."),
}
C2=dict(C); C2.update({   # second call, calmer words: a shout in the first sentence makes the whole voice shout
'dancer':("Teenage girl dancer, light airy medium voice, gentle, smiling, musical, relaxed","It is a quiet morning, and the wind is soft. I hear music in it."),
'inventor2':("Teenage girl mechanic, dry low raspy voice, calm, exact, ironic","Two screws, one hairpin, and a steady hand. That is all I need."),
'knight2':("Freckled teenage boy, light clean voice, polite, stiff, careful, a little nervous, British accent","I have checked the list twice. The boots are clean, and the gate is closed."),
'punk':("Teenage boy, low lazy raspy voice, bored, cool, slow, New York accent","I was here first. Nice shoes. Come back when you can do that twice."),
'tank':("Big teenage boy, very deep gravelly voice, slow, calm, deadpan, few words","I do not move. Things move around me. It is easier that way."),
'tank2':("Strong teenage girl, low hoarse voice, grumpy, dry, impatient, calm","I am not angry. This is my face. Now, can we please begin."),
'witch':("Teenage witch girl, low silky voice, slow, smug, amused, close","I know where you hid it. I will wait until you look there."),
'astro2':("Fearless teenage test pilot girl, clear low voice with a husky edge, dry, relaxed, radio calm","Tower, this is me. All green up here. I will be home before dinner."),
'jester2':("Deadpan teenage magician girl, smooth low quiet voice, straight face, unhurried","This is an ordinary coin. It was in your pocket. Please do not check."),
'knight':("Teenage knight girl, firm clear low voice, noble, warm, calm, British accent","I keep this gate. I kept it yesterday, and I will keep it tomorrow."),
'pirate':("Teenage pirate boy, rough scratchy low voice, cheeky, relaxed, West Country accent","There is gold under that rock. I know, because I put it there."),
'priest':("Gentle teenage seer girl, airy low voice, slow, kind, otherworldly","I saw this morning in a dream. You wore the same coat."),
'priest2':("Teenage boy, warm clear tenor voice, easy pace, friendly, neat","The light comes in here at noon. I moved the chair a little. Better."),
'punk2':("Street punk teenage girl, husky low voice, relaxed, rhythmic, cool, American accent","I hear a beat in everything. Your shoes, that door, the rain."),
'wild':("Wild forest teenage boy, scratchy low voice, grinning, restless, breathy","I slept in a tree last night. The owl says hello. Come, I know a way."),
'wild2':("Teenage girl, sixteen, low warm raspy voice, relaxed, amused, country accent","I have mud on my boots, and I like it that way. Come and see my garden."),
'pirate2':("Teenage girl, pirate captain, clear feminine voice with a light rasp, medium pitch, sly, relaxed, Irish accent","I count the coins twice, and then I count my friends. In that order."),
})
if __name__=='__main__':
    os.makedirs('cast7',exist_ok=True); a,b=[int(v) for v in (sys.argv[1] if len(sys.argv)>1 else '1-3').split('-')]; F=sys.argv[2:]
    for sd in range(a,b+1):
        for i,(k,(d,t)) in enumerate((C2 if sd>9 else C).items()):
            p=f'cast7/{k}~{sd}.wav'
            if F and k not in F or os.path.exists(p): continue
            try: x,sr,w=say(t,d,seed=sd*977+i*31,steps=8,n=90)
            except Exception as e: print('fail',p,e,flush=True); continue
            sf.write(p,x,sr); print(time.strftime('%T'),p,'%.1fs (%.0fs)'%(len(x)/sr,w),flush=True)
    print('DONE',flush=True)
