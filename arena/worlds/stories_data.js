/* ================= Children of the Storm: the story of every world (24-12) =================
   One block per world. Written by Claude with ChatGPT, Gemini and Grok on top of David's lore; every line is a
   PROPOSAL until Jeffrey and David say yes. Change a line here and it changes in the game, nothing else to touch.

   Second version, 24-12 in the morning (Jeffrey: the talks must make sense, do not make them so short that the quality suffers).
   How every story is built, so that a new player understands it at the first reading:
   - arrive: what is wrong here, since when, who made it worse, and why the hero wants a duel before he trusts you.
   - after:  what you will do together. The rule of the crystals is told once, on Frostveil (and by Orvan on the map):
             the hero hits, you get the power, the crystal goes out. When the BIG crystal goes out, that world can heal.
   - say:    what the last step changed, what is wrong now, and why this power helps. won: what this step changed for the people.
   - The other Storm Child leaves a trace early (a sneeze, a pickaxe, a song, a list) and has a reason of his own to keep the
     big crystal on. The duel decides about the crystal. At the end his real problem is solved too, and the hero comes along.

   David's rules that every story follows:
   - Step 1 duel the hero, 2 his ball power, 3 his map power, 4 his Ultimate, 5 together against another Storm Child.
     Win step 5 and the hero stays with you.
   - The crystals cause the trouble. Another Storm Child makes it worse, for a reason you can understand.
   - The people see the Storm Children as gods, but there are good gods and bad gods. Every hero first wants to know who you are.
   - The player can be any Storm Child: never "the chosen one". Never say how many worlds there are.
   - Magmaniac burns through ice and vines, so he turns up in the stories of Snowman and Druid.

   Who speaks: h = the hero, r = the rival, y = you, v = a voice (somebody you hear but do not see yet).
   The rival is one of the fixed rivals of Battle (rivals/rivals_data.js, same portrait): his name comes from there, so you meet
   the same Storm Child again later. {r} in a goal is replaced by that name.
   Keep a line under 110 characters and in simple English: most of our testers speak Dutch or Spanish.
   Level kinds: 'hero' (duel with the hero, you only have Storm Sparks), 'rival' (duel with the hero at your side),
   anything else = a trial. need = how much is enough, balls = how many balls you get, one = it has to happen in one shot,
   board = the crystal board (see stories_boards.js, or the id of an arena). {n} in a goal is replaced by the number. */
window.COTS_STORIES_DATA = {
  /* these come first and in this order (David: Snowman, Magmaniac, Druid); after that every world is free to choose */
  order: ['snowman', 'magma', 'druid'],
  worlds: {
    snowman: {
      title: 'Lights Under the Snow',
      rival: { id: 'tank', name: 'Garrun', title: 'Crystal Tank', team: ['magma', 'gasmask', 'magma'] },
      arrive: [
        ['h', 'Careful, Storm Child. You\'re standing on my neighbour\'s roof.'],
        ['y', 'A roof? I only see snow. Wait... there\'s a light down there!'],
        ['h', 'There is a whole street under you. Since the crystals fell, it never stops snowing. Nobody can get out.'],
        ['y', 'Let me help you.'],
        ['h', 'Hm. Another Storm Child came before you. He went up the mountain, and since then it snows even harder.'],
        ['h', 'You are strong and you live very long, so people here call you gods. But there are good and bad gods.'],
        ['h', 'Duel me, and I\'ll see which one you are. And please, don\'t break any windows.']],
      after: [
        ['h', 'You aimed well, and every window is still whole. All right. I trust you.'],
        ['y', 'I can\'t touch the crystals. But my people have a gift: I can turn you into a ball and aim you at them.'],
        ['h', 'Into a ball? I\'m already made of three balls. And what happens when I hit a crystal?'],
        ['y', 'Its power comes to me, and the crystal goes out, like a lamp. When the big one goes out, your snow stops.'],
        ['h', 'You get your power, and my village gets its sky back. Deal!']],
      levels: [
        { kind: 'hero', name: 'No Broken Windows', goal: 'Duel with Snowman. Win his trust.', board: 'snowman_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Snowman trusts you now.' },
        { kind: 'ice', name: 'The Road Home', goal: 'Light {n} windows. Roll close past them.', unit: 'windows', need: 5, balls: 5, board: 'snowman_a',
          won: 'The whole street is outside again.',
          say: [
            ['h', 'First my neighbours. When I roll down through the snow, I leave a road of ice, all the way back to the top.'],
            ['h', 'Roll me close past their windows. Every lamp that goes on is a family that has found our road.'],
            ['y', 'And the big crystal up on the mountain?'],
            ['h', 'People first. The mountain won\'t run away.']] },
        { kind: 'freeze', name: 'Hold the Mountain', goal: 'Hit the snow piles. Freeze {n} crystals.', unit: 'frozen', need: 7, balls: 5, board: 'snowman_b',
          won: 'The snow stays up there. That was close.',
          say: [
            ['v', 'Aaa... aaa... ACHOO!'],
            ['y', 'Bless you, Snowman.'],
            ['h', 'That wasn\'t me. A snowman can\'t catch a cold. It came from the top of the mountain.'],
            ['y', 'And it has shaken the snow loose! Look, it\'s all coming down!'],
            ['h', 'Quick, hit a snow pile! I\'ll freeze the crystals around it. They will hold the snow back, like a fence.']] },
        { kind: 'iceage', name: 'One Big Wall', goal: 'Freeze {n} crystals in one Ultimate.', unit: 'frozen', one: 1, need: 9, balls: 3, board: 'snowman_b',
          won: 'The village is safe behind the wall. Now up the mountain!',
          say: [
            ['h', 'The fence holds, but not forever. And look at the top of the mountain. That white cloud is steam!'],
            ['y', 'Then somebody has made a fire up there. On the ice!'],
            ['h', 'So that\'s it! The ice melts, the steam goes up, and the big crystal turns it into new snow.'],
            ['h', 'Before we go up, we need a real wall. My Ultimate, my strongest power, turns all I hit into one wall of ice.']] },
        { kind: 'rival', name: 'The Boy Who Hates the Cold', goal: 'Beat {r} with Snowman.', board: 'crown', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. The snow stops.',
          say: [
            ['r', 'Go away! This is the only warm spot on this whole frozen planet! A... a... ACHOO!'],
            ['h', 'So YOU are the one who sneezed! Your fire is burying my village!'],
            ['r', 'What village? I don\'t see any village!'],
            ['h', 'Because it\'s under the SNOW! Your fire makes steam, and the big crystal turns it into snow!'],
            ['r', 'But the crystal keeps my fire burning! And I carried that fire all the way from Emberdeep!'],
            ['h', 'From Emberdeep? So you took it from Magmaniac! Careful, Storm Child: it burns straight through my ice.'],
            ['r', 'Without it I\'ll freeze. I can\'t even feel my toes! The big crystal stays on!'],
            ['y', 'Then we do it Orvan\'s way, cousin: one duel, and nothing blows up. The winner decides about the crystal.']] }
      ],
      end: [
        ['y', 'Look up, Snowman. You have a sky again.'],
        ['r', 'And I have no fire. Now I\'m REALLY cold.'],
        ['h', 'Come here. Take my scarf. It\'s a bit long. My neighbours were stuck inside for weeks, so they kept knitting.'],
        ['r', 'For me? But I buried your whole village!'],
        ['h', 'You were cold. Next time, don\'t light a fire. Knock on a door.'],
        ['r', '...It\'s so warm.'],
        ['h', 'Now I know what kind of god you are, Storm Child. The kind who stays and helps.'],
        ['h', 'Take me with you to Emberdeep. Magmaniac will want to know where his fire went. And I can dig!']],
      orvan: 'The lamps of Frostveil are on again. I can see them from my doorstep, little spark.'
    },
    magma: {
      title: 'Quiet Hours',
      rival: { id: 'crown', name: 'Haldo', title: 'Broken Crown', team: ['snowman', 'druid', 'snowman'] },
      arrive: [
        ['h', 'WHO\'S THERE? Do you know what time it is?'],
        ['y', 'No. Everything is glowing here. It looks like the middle of the day.'],
        ['h', 'It\'s the middle of the NIGHT! My volcano used to sleep at night, and so did I.'],
        ['h', 'Then that big crystal fell. Now the volcano burns all night, and somebody is digging in it. Clank, clank!'],
        ['y', 'Let me help. I\'m here with Snowman. He trusts me.'],
        ['h', 'Snowman? He melts when I say hello! Hm. Show me how you aim. And make it a SHORT duel. I\'m tired.']],
      after: [
        ['h', 'Not bad. That was almost fun. Tell anyone and I melt your boots.'],
        ['y', 'When the big crystal goes out, your volcano can sleep again. I turn you into a ball, just like Snowman.'],
        ['h', 'Like SNOWMAN? I\'ll be a much better ball than Snowman!'],
        ['h', 'Come on. The way into the volcano is through my front door.']],
      levels: [
        { kind: 'hero', name: 'Make It Short', goal: 'Duel with Magmaniac. Win his trust.', board: 'magma_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Magmaniac trusts you now. A little.' },
        { kind: 'door', name: 'My Own Front Door', goal: 'Melt {n} blocks of ice and vine.', unit: 'melted', need: 7, balls: 5, board: 'magma_a',
          won: 'The door is open. A bit burned, but open.',
          say: [
            ['h', 'First a boy steals my fire, and now THIS! Ice! And vines! All over my front door!'],
            ['y', 'The boy was Garrun. But Garrun hates ice! So this was somebody else, who wants to keep you out.'],
            ['h', 'With ICE? Ice stops everybody else. Vines too. Not ME. I roll straight through, and they melt.'],
            ['h', 'Aim me at those blocks. I want my door back.']] },
        { kind: 'burn', name: 'Burn the Ladders', goal: 'Hit a lava pit, then burn {n} crystals away.', unit: 'burned', need: 11, balls: 4, board: 'magma_b',
          won: 'No more ladders. The gold stays where it is.',
          say: [
            ['h', 'Clank, clank, clank. Do you hear that? It comes from down there.'],
            ['v', 'Could you be a little quieter up there? Some people are digging for gold!'],
            ['h', 'QUIETER? ME? In my OWN volcano?'],
            ['y', 'Look, ladders! That\'s how he brings his gold up. They stand on those crystals.'],
            ['h', 'Not for long. Hit one of my lava pits. After that, every crystal I touch burns away for good.']] },
        { kind: 'hot', name: 'Too Hot to Hold', goal: 'Leave {n} crystals red hot in one Ultimate.', unit: 'red hot', one: 1, need: 8, balls: 3, board: 'magma_b',
          won: '"Ow, ow, ow!" Haldo drops his pickaxe.',
          say: [
            ['h', 'There he is. A boy with a pickaxe and half a crown on his head. And he\'s STILL digging!'],
            ['y', 'That\'s Haldo, one of my cousins. He never stops before he has what he wants.'],
            ['h', 'He\'s digging right between the crystals. My Ultimate makes every crystal I hit red hot. His pickaxe too!'],
            ['h', 'No more digging until he talks to us!']] },
        { kind: 'rival', name: 'A Crown That Never Breaks', goal: 'Beat {r} with Magmaniac.', board: 'caldera', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. The volcano yawns.',
          say: [
            ['r', 'That was very rude! I closed your door with ice and vines from other worlds, just to work in peace.'],
            ['r', 'A future king needs his crown.'],
            ['h', 'A crown? You let a whole volcano burn all night, and you keep ME awake! For a HAT?'],
            ['r', 'My old crown broke in the blast, and nobody follows a king with a broken crown. So I need a new one, of gold.'],
            ['y', 'The strongest one rules, Haldo. Not the one with the nicest hat.'],
            ['r', 'Then let us see who is strongest, cousin. I need this heat to melt gold into a crown. The crystal stays on!']] }
      ],
      end: [
        ['h', 'Listen.'],
        ['y', 'I don\'t hear anything.'],
        ['h', 'EXACTLY. No clanking. No rumbling. The volcano is asleep.'],
        ['r', 'But what about my crown?'],
        ['h', 'Mend the old one. That you can do QUIETLY.'],
        ['r', 'Yes. Of course. Shhh. Good night.'],
        ['h', 'Finally. My hammock. My silence. ...Hm. TOO much silence. Now I can\'t sleep.'],
        ['h', 'One vine from Wildheart grew over my whole door in ONE night. That\'s not normal! We go and look. After noon!']],
      orvan: 'Emberdeep went dark last night. Don\'t worry, that\'s good. It means the volcano is asleep.'
    },
    druid: {
      title: 'Every Path Home',
      rival: { id: 'wild', name: 'Hirvo', title: 'Antler Wildling', team: ['druid', 'vampire', 'ninja'] },
      arrive: [
        ['h', 'Keep your feet moving, little one, or the grass will grow around them.'],
        ['y', 'It\'s growing while I\'m looking at it!'],
        ['h', 'Since the crystals fell, the forest grows a whole year every night. In the morning, all our paths are gone.'],
        ['h', 'Yesterday our children went out to pick berries. Now they can\'t find the way back.'],
        ['y', 'Then let\'s go and look for them!'],
        ['h', 'One quick duel first. They could be behind any branch, so I must know that you aim safely.']],
      after: [
        ['h', 'You look before you shoot. Good. Now we find the children.'],
        ['y', 'And then the big crystal, so the forest can rest. But first I have to turn you into a ball.'],
        ['h', 'Small and round? I am a tree, little one. I began as a seed. I know how that feels.'],
        ['h', 'But keep Magmaniac away from my vines, please. He burns through them, even when he wants to help.']],
      levels: [
        { kind: 'hero', name: 'Ask the Forest', goal: 'Duel with Druid. Win his trust.', board: 'druid_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Druid trusts you now.' },
        { kind: 'berry', name: 'The Berry Trail', goal: 'Collect {n} berries. Every 4th crystal throws you up.', unit: 'berries', need: 7, balls: 4, board: 'druid_a',
          won: 'Every berry brings you closer to the children.',
          say: [
            ['y', 'Look! Blue berries, all the way up between the crystals!'],
            ['h', 'The children dropped them. So they came this way. Follow the berries.'],
            ['y', 'But they go up, and a ball falls down.'],
            ['h', 'This seed can jump. Every fourth crystal throws me back up.']] },
        { kind: 'vine', name: 'A Bridge of Vines', goal: 'Hit the flowers. Tie {n} crystals together.', unit: 'tied', need: 12, balls: 4, board: 'druid_b',
          won: 'The bridge holds. You\'re on the other side.',
          say: [
            ['h', 'The berries stop here. The bridge is broken, and somebody took the signpost. Forests don\'t do that.'],
            ['y', 'So somebody doesn\'t want the children to come home.'],
            ['h', 'Then we build a new bridge! Hit some crystals, then one of my flowers. My vines tie those crystals together.']] },
        { kind: 'all', name: 'Up to the Treetops', goal: 'Hit {n} crystals in one Ultimate.', unit: 'crystals', one: 1, need: 25, balls: 3, board: 'druid_a',
          won: 'You made it to the top. There\'s a treehouse!',
          say: [
            ['v', 'Ninety-eight... ninety-nine... a hundred! I\'m coming to find you!'],
            ['y', 'And children, laughing! They\'re playing hide and seek. Up there, in the treetops!'],
            ['h', 'So they are safe. But who is playing with them?'],
            ['h', 'We go up and look. When we fall, the old roots throw us back up. That is my Ultimate.'],
            ['h', 'The more crystals we hit, the higher we get.']] },
        { kind: 'rival', name: 'The Boy Who Stayed Behind', goal: 'Beat {r} with Druid.', board: 'canopy', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. The forest stops growing.',
          say: [
            ['r', 'You can\'t come in! This is our treehouse! We play all day, and nobody has to go home!'],
            ['h', 'Their mothers haven\'t slept, child. Did you break our bridge? And take our signpost?'],
            ['r', 'Yes! If they find the path, they go home. Everybody always goes home. And then I\'m alone again.'],
            ['y', 'You have a family too, Hirvo. A very big one. Us!'],
            ['r', 'All of you only fight about the throne! Nobody ever plays with me. So the forest must keep hiding the path!'],
            ['y', 'One fair duel, cousin. If we win, the crystal goes out, and the children go home.']] }
      ],
      end: [
        ['h', 'The forest is resting, and we opened the paths again. Last night, every child slept at home.'],
        ['r', 'So now I\'m alone again. I knew it.'],
        ['h', 'Are you? Turn around, Hirvo.'],
        ['r', 'They... they came back?'],
        ['h', 'A path goes both ways. They wanted to have breakfast with you.'],
        ['r', 'With PANCAKES?'],
        ['y', 'Is there a place for me too, cousin?'],
        ['h', 'There is tea for everybody. And tomorrow, little one, would you take an old tree with you?']],
      orvan: 'I hear there is a new signpost on Wildheart. It says: breakfast, this way.'
    },
    ninja: {
      title: 'You Saw Nothing',
      rival: { id: 'priest', name: 'Celuna', title: 'Storm Priestess', team: ['sniper', 'doctor', 'sniper'] },
      arrive: [
        ['h', 'You can\'t see me.'],
        ['y', 'Yes, I can. You\'re standing right in front of me.'],
        ['h', '...I know. That is the problem.'],
        ['h', 'My clan lives in the dark. Nobody ever saw us, so nobody ever fought us. For a thousand years.'],
        ['h', 'Then the big crystal fell, and the bamboo began to glow. My grandmother is hiding behind a flower pot.'],
        ['y', 'I can help you make it dark again.'],
        ['h', 'Storm Children brought the light. Why should I trust one? Duel me. Quietly.']],
      after: [
        ['h', 'You are loud. But you fight fair.'],
        ['y', 'To reach the crystals, I\'d have to turn you into a ball.'],
        ['h', 'Small. Black. Fast. ...I have waited for this all my life.'],
        ['h', 'First we make some dark corners, so my family can hide. Then the big crystal.']],
      levels: [
        { kind: 'hero', name: 'Quietly', goal: 'Duel with Ninja. Win his trust.', board: 'ninja_a', hp: 54000, k: 0.68, cpu: 'rookie',
          won: 'Ninja trusts you now. He nods. Very quietly.' },
        { kind: 'lantern', name: 'Lights Out', goal: 'Put out {n} lanterns. Your blades cut wide.', unit: 'lanterns', need: 7, balls: 4, board: 'ninja_a',
          won: 'Dark corners again. Grandmother leaves the flower pot.',
          say: [
            ['h', 'Look. There is a lantern in every corner that was still dark.'],
            ['y', 'Did the crystals do that?'],
            ['h', 'Crystals can\'t tie knots. Somebody hangs them up, every evening.'],
            ['h', 'My blades cut wide. Pass close to a lantern, and it goes out.']] },
        { kind: 'clone', name: 'One Goes Left', goal: 'Hit a dummy. Your shadow must hit {n} crystals.', unit: 'shadow hits', need: 9, balls: 4, board: 'ninja_b',
          won: 'She runs after the shadow. The way is free.',
          say: [
            ['v', 'Oh dear, another broken lantern! Somebody could fall in the dark!'],
            ['h', 'There. White robe, big lamp. For every light we put out, she hangs up two.'],
            ['y', 'She\'s standing between us and the big crystal. How do we get past her?'],
            ['h', 'We give her something else to look at. Hit a training dummy, and my shadow runs off the other way.'],
            ['h', 'Every crystal it hits makes noise. She follows the noise, and we walk past.']] },
        { kind: 'swap', name: 'Be Where You Were', goal: 'Tap while you fall. Hit {n} crystals on the second fall.', unit: 'on the second fall', one: 1, need: 5, balls: 3, board: 'ninja_b',
          won: 'She looked away. You came back.',
          say: [
            ['h', 'There is the big crystal. The ones around it are as bright as day. We must put them out first.'],
            ['y', 'But she\'s coming back! She will see us fall.'],
            ['h', 'Everybody falls only once. Then she looks away. But with my Ultimate, I fall twice.'],
            ['h', 'Tap while I fall. A moment later I\'m back at that spot, and I fall a second time.']] },
        { kind: 'rival', name: 'Nothing to Hide', goal: 'Beat {r} with Ninja.', board: 'ninja_a', hp: 90000, k: 1.35, cpu: 'normal',
          won: 'The big crystal goes out. Darkness. At last.',
          say: [
            ['r', 'That was a mean trick! Please stop putting out my lights. Light is good for you!'],
            ['h', 'We can\'t sleep. We can\'t hide. And you follow us around to hear what we whisper.'],
            ['r', 'Because our war for the throne began with whispers! Secret plans, in the dark! What are YOU planning?'],
            ['h', 'Nothing. We whisper because the children are asleep.'],
            ['r', 'Then you have nothing to hide. The big crystal stays on, and nobody will ever fight again!'],
            ['y', 'Celuna... we\'re fighting right now.']] }
      ],
      end: [
        ['r', 'It\'s so dark. Where did everybody go?'],
        ['h', 'Nowhere. They are all around you. You are standing on my uncle.'],
        ['r', 'Oh! I\'m so sorry! ...What are they whispering? Is it about me?'],
        ['h', 'Listen.'],
        ['r', '...They\'re saying good night to each other.'],
        ['h', 'Not every whisper is a secret plan.'],
        ['h', 'Storm Child. From now on I walk behind you. You won\'t see me. That is how you know I\'m there.']],
      orvan: 'There was tea on my doorstep this morning. I saw nobody. I think that was a thank you.'
    },
    graviton: {
      title: 'Please Remain Seated',
      rival: { id: 'astro', name: 'Ulo', title: 'Astronaut', team: ['graviton', 'magma', 'graviton'] },
      arrive: [
        ['h', 'Welcome to Driftstone! Please hold on to something. No, not that. That\'s leaving.'],
        ['y', 'Was that a HOUSE?'],
        ['h', 'Mrs. Umber\'s house. She always waves when she floats by.'],
        ['h', 'It\'s that big crystal. Since it fell, up and down keep changing places. So we tie our houses to the ground.'],
        ['y', 'But hers isn\'t tied to anything.'],
        ['h', 'No. Every night, somebody unties a few more. We don\'t know who, and we don\'t know why.'],
        ['h', 'You\'d like to help? Then show me in a duel that you can aim while the world turns upside down.']],
      after: [
        ['h', 'Wonderful! You didn\'t scream once. Most visitors scream.'],
        ['y', 'May I turn you into a ball? Then we can put that crystal out.'],
        ['h', 'A ball! A ball is never upside down. I\'ve dreamed of this!']],
      levels: [
        { kind: 'hero', name: 'Which Way Is Down?', goal: 'Duel with Graviton. Win his trust.', board: 'graviton_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Graviton trusts you now.' },
        { kind: 'fast', name: 'Catch That Kitchen', goal: 'Get fast, then hit {n} crystals at high speed.', unit: 'fast hits', need: 9, balls: 4, board: 'graviton_a',
          won: 'Got it! Not a drop of soup is lost.',
          say: [
            ['h', 'Oh dear. Now Mrs. Umber\'s kitchen is leaving too, with the soup still on the stove!'],
            ['y', 'It\'s much too fast for us!'],
            ['h', 'I start slow, but every few crystals I hit, I get faster.'],
            ['h', 'Keep hitting crystals at top speed. Then we can grab the rope of that kitchen.']] },
        { kind: 'house', name: 'Falling Up', goal: 'Touch a gravity well. Fetch {n} houses while you fall up.', unit: 'houses', need: 4, balls: 5, board: 'graviton_b',
          won: 'The street is back on the ground. Mrs. Umber waves.',
          say: [
            ['v', 'Passengers, please stay in your houses. We are leaving soon.'],
            ['y', 'Who said that? And look, a whole street is hanging in the sky!'],
            ['h', 'Nobody here is leaving! We fall up and get them back.'],
            ['y', 'We fall... UP?'],
            ['h', 'Touch one of my gravity wells, and for a moment down becomes up. Grab the houses while we pass them.']] },
        { kind: 'zone', name: 'One Floor That Stays', goal: 'Hit {n} crystals inside the Gravity Zone.', unit: 'in the zone', one: 1, need: 10, balls: 3, board: 'graviton_a',
          won: 'Down is down, at least here. There is the rocket.',
          say: [
            ['y', 'Graviton, somebody has tied new ropes to these houses. And they all go to the same place.'],
            ['h', 'To a ROCKET? Next to the big crystal? Somebody has tied our whole village to it!'],
            ['h', 'We must get over there. But the crystals here make us fall in every direction.'],
            ['h', 'My Ultimate makes a zone where down is down. Put out the crystals in there, and we can walk to the rocket.']] },
        { kind: 'rival', name: 'Everyone Gets a Window Seat', goal: 'Beat {r} with Graviton.', board: 'orbit', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. Down is down again.',
          say: [
            ['r', 'Attention, please! This is an emergency evacuation! Everyone gets a window seat!'],
            ['h', 'Ulo! So YOU untie our houses every night! Where are you taking us?'],
            ['r', 'Away! This planet is broken! At home I couldn\'t save anybody from the blast. This time I\'ll save you all!'],
            ['h', 'But this is our home. We want to stay!'],
            ['r', 'No time! The big crystal gives my rocket full power. Ten! Nine! Eight!'],
            ['y', 'Stop, cousin! One duel. If we win, the houses stay.'],
            ['r', '...All right. But after that I have to start again at ten.']] }
      ],
      end: [
        ['h', 'Look, my feet are on the ground! And so is every house.'],
        ['r', 'And I saved nobody. Again.'],
        ['h', 'Ulo, is that rocket heavy?'],
        ['r', 'Very heavy. Why?'],
        ['h', 'Leave it here, with the ropes. If the ground ever moves again, it will hold all our houses down.'],
        ['r', 'Like an anchor... So I can still keep them safe?'],
        ['h', 'Every day. And Mrs. Umber says you\'re too thin. The soup is ready.'],
        ['r', 'Mission complete! Next mission: soup!'],
        ['h', 'May I come along, Storm Child? Somebody should tell you where down is.']],
      orvan: 'My kettle stayed on the stove all morning. Is that your work? Thank you, little spark.'
    },
    vampire: {
      title: 'Seventeen Nights',
      rival: { id: 'witch', name: 'Virela', title: 'Crystal Witch', team: ['ninja', 'gasmask', 'vampire'] },
      arrive: [
        ['h', 'Seventeen nights. Do I look patient to you?'],
        ['y', 'You look tired.'],
        ['h', 'That is a very brave thing to say to a vampire.'],
        ['h', 'We sleep when the moon goes down and it gets dark. But since that big crystal fell, it never goes down.'],
        ['y', 'Then let\'s bring your moon down.'],
        ['h', 'Are you good, or only brave? Duel me. And don\'t bore me, or I bite.']],
      after: [
        ['h', 'Brave AND good. How annoying. All right, you may help.'],
        ['y', 'I\'ll have to turn you into a ball.'],
        ['h', 'Me? A lady, rolling around like a ball?'],
        ['y', 'It\'s the fastest way to your bed.'],
        ['h', '...Roll me. But if I get dizzy, I bite.']],
      levels: [
        { kind: 'hero', name: 'Do I Look Patient?', goal: 'Duel with Vampira. Win her trust.', board: 'vampire_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Vampira trusts you now. She didn\'t even bite.' },
        { kind: 'drain', name: 'A Sip of Strength', goal: 'Win back {n} health. Hit many crystals.', unit: 'health', need: 9000, balls: 5, board: 'vampire_a',
          won: 'Much better. Vampira is standing again.',
          say: [
            ['h', 'Wait. I have to sit down. Seventeen nights, and no strength left.'],
            ['y', 'What do you need?'],
            ['h', 'Crystals. From every one we hit, I take a little sip. The rest is for you. Think of it as breakfast.'],
            ['h', 'A big breakfast, please. And don\'t tell my bats that I sat down.']] },
        { kind: 'wings', name: 'Borrowed Wings', goal: 'Catch a bat. Hit {n} crystals with its wings.', unit: 'with wings', need: 11, balls: 4, board: 'vampire_b',
          won: 'From up here you can hear it. Somebody is singing.',
          say: [
            ['h', 'Now up to the roofs. The crystals that hold the moon hang very high.'],
            ['y', 'I can\'t fly.'],
            ['h', 'My bats can. The poor things can\'t sleep either, so they fly in circles.'],
            ['h', 'Catch one, and it lends us its wings for a moment.']] },
        { kind: 'all', name: 'My Kind of Moon', goal: 'Hit {n} crystals under one Blood Moon.', unit: 'crystals', one: 1, need: 14, balls: 3, board: 'vampire_a',
          won: 'The moon sinks a little. The singing gets louder.',
          say: [
            ['v', 'Don\'t fall asleep, don\'t fall asleep... Stay up, little moon...'],
            ['h', 'Every night the same song. I thought it was the wind.'],
            ['y', 'So somebody WANTS the moon to stay up!'],
            ['h', 'Then that moon can work for ME now. My Ultimate makes it even redder: a Blood Moon!'],
            ['h', 'I get twice as strong, and all my bats come to help. Every crystal we hit lets the moon sink a little.']] },
        { kind: 'rival', name: 'The Girl Who Holds the Moon', goal: 'Beat {r} with Vampira.', board: 'vampire_b', hp: 80000, k: 0.78, cpu: 'normal',
          won: 'The big crystal goes out. The moon starts to sink.',
          say: [
            ['r', 'Don\'t touch the big crystal! I have guarded it for seventeen nights! If it goes out, the moon goes down!'],
            ['h', 'That is the idea, child. The moon goes down, it gets dark, and everybody sleeps.'],
            ['r', 'But I don\'t WANT to sleep! When it gets dark and I close my eyes, I see the blast. Every time!'],
            ['y', 'I was in that blast too, Virela. I know.'],
            ['r', 'Then you know why the light has to stay on! You\'ll have to beat me first!']] }
      ],
      end: [
        ['r', 'It\'s getting dark... What if I see the blast again?'],
        ['h', 'Then you wake up, and you\'re not alone. My bats will sit with you all night.'],
        ['r', 'They\'re... fluffy.'],
        ['h', 'Never tell them that. They think they\'re scary.'],
        ['y', 'Vampira, look. She\'s asleep already.'],
        ['h', 'Shh. Nobody can stay awake under a warm bat.'],
        ['h', 'You may carry me, Storm Child. I can sleep anywhere now. Wake me when there\'s somebody to bite.']],
      orvan: 'The red moon went down at last. I slept like a stone. You too, I hope.'
    },
    sniper: {
      title: 'The One True Light',
      rival: { id: 'shadow', name: 'Corin', title: 'Shadow Twin', team: ['ninja', 'graviton', 'ninja'] },
      arrive: [
        ['h', 'Stop. Don\'t move. ...Good. You can stand still. Most people can\'t.'],
        ['y', 'What are all those lights on the mountains?'],
        ['h', 'On this world, a blinking light means: help me. I keep watch here, and I have never missed one.'],
        ['h', 'Then the crystals fell. Somebody called for help, and they copied that one light five hundred times.'],
        ['y', 'So somebody out there really needs help!'],
        ['h', 'And I can\'t find them. I need someone who looks before they shoot. Duel me. Show me that\'s you.']],
      after: [
        ['h', 'You looked first. Every time. You\'ll do.'],
        ['y', 'This time I aim, and you fly. As a ball.'],
        ['h', 'So I\'m the bullet. I\'ve always wondered what that\'s like.'],
        ['h', 'We put out the false lights, one by one. The light that stays on is the real one.']],
      levels: [
        { kind: 'hero', name: 'Look Before You Shoot', goal: 'Duel with Sniper. Win his trust.', board: 'sniper_a', hp: 60000, k: 0.92, cpu: 'rookie',
          won: 'Sniper trusts you now.' },
        { kind: 'light', name: 'Far Sight', goal: 'Put out {n} false lights. Follow the long line.', unit: 'lights', need: 6, balls: 4, board: 'sniper_a',
          won: 'The copies go dark. None of them was shaking.',
          say: [
            ['y', 'But they all look the same!'],
            ['h', 'Look longer. They all blink, but a copy never shakes. A real hand gets tired, and then the light shakes.'],
            ['y', 'I can\'t see that from here.'],
            ['h', 'Then use my eyes. With me, your aiming line goes much further. Follow it to the end.']] },
        { kind: 'kta', name: 'The Low Lights', goal: 'Hit a target, then {n} crystals in the last rows.', unit: 'low lights', need: 8, balls: 5, board: 'sniper_b',
          won: 'The valley is dark. Only one mountain left.',
          say: [
            ['h', 'Now the valley. See how those low lights all blink at exactly the same time?'],
            ['y', 'Real people can\'t do that. So they\'re all copies.'],
            ['h', 'You\'re learning. Hit one of my targets first. Then every hit down there puts out two copies at once.']] },
        { kind: 'shot', name: 'One Bullet', goal: 'Hit {n} crystals with one Headshot.', unit: 'in one bullet', one: 1, need: 10, balls: 3, board: 'sniper_b',
          won: 'One light is still on. And it\'s shaking.',
          say: [
            ['h', 'The last lights stand in a long line, right in front of the big crystal.'],
            ['y', 'And if one of them is the real one?'],
            ['h', 'My Ultimate is the Headshot: one bullet, straight through everything. It breaks crystals, never people.'],
            ['h', 'If a light is still on after that, it\'s real.']] },
        { kind: 'rival', name: 'The One Who Called', goal: 'Beat {r} with Sniper.', board: 'sniper_a', hp: 70000, k: 0.67, cpu: 'normal',
          won: 'The big crystal goes out. All the copies go dark.',
          say: [
            ['r', 'Stay away! Nobody was supposed to find me!'],
            ['y', 'But you called for help, Corin!'],
            ['r', 'I did. And then I saw who came to help. A Storm Child! After our war, I thought you\'d hurt me.'],
            ['h', 'So you hid behind the big crystal. It copies your light, and nobody finds the real one. Clever.'],
            ['r', 'Yes! And don\'t come closer! Only a duel, like Orvan said. If I win, you leave me alone.'],
            ['y', 'All right, cousin. If I win, the crystal goes out, and you let us help you.']] }
      ],
      end: [
        ['r', 'You won. ...And you\'re still here?'],
        ['y', 'Of course. You called.'],
        ['r', 'It\'s my foot. I fell on the first night, and I can\'t walk.'],
        ['h', 'Climb on my back. I\'ll carry you over the bridge.'],
        ['r', 'Aren\'t you angry? About all those lights?'],
        ['h', 'I have never missed a light. I wasn\'t going to start with yours.'],
        ['h', 'There are lights on other worlds too, Storm Child. You aim. I\'ll look.']],
      orvan: 'Longwatch is dark again. That\'s good news. Everybody who called for help has been found.'
    },
    gasmask: {
      title: 'Room for Everyone',
      rival: { id: 'knight', name: 'Hedra', title: 'Storm Knight', team: ['snowman', 'druid', 'doctor'] },
      arrive: [
        ['h', 'Speak softly, please. Talking costs air.'],
        ['y', 'What happened here?'],
        ['h', 'Our machines make bad air. The wind always blew it away. Then the crystals fell, and the wind stopped.'],
        ['y', 'So what do you breathe now?'],
        ['h', 'There is clean air in one last tunnel. Ninety of us live in there. So nobody may waste any.'],
        ['y', 'I can help you bring the wind back.'],
        ['h', 'Then show me in a duel. But don\'t waste a single shot.']],
      after: [
        ['h', 'Not one shot wasted. Come in. Close the door behind you.'],
        ['y', 'I\'ll turn you into a ball, if that\'s all right.'],
        ['h', 'It is. But the mask stays on.'],
        ['h', 'The big crystal is on the hill, behind the gate at the top of our tunnel. A Storm Child guards that gate.'],
        ['y', 'Why?'],
        ['h', 'To keep the last clean air inside. But now nobody can reach the crystal, and the wind can\'t come back.'],
        ['h', 'First we clean the village, so the children can breathe. Then we go and talk to her.']],
      levels: [
        { kind: 'hero', name: 'Short Breaths', goal: 'Duel with Gasmask. Win his trust.', board: 'gasmask_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Gasmask trusts you now.' },
        { kind: 'cloud', name: 'Drag It Out', goal: 'Roll past {n} poison clouds and drag them away.', unit: 'clouds', need: 7, balls: 5, board: 'gasmask_a',
          won: 'The first doors are open. Children come outside.',
          say: [
            ['h', 'Bad air hangs in front of every door. Nobody dares to come outside.'],
            ['y', 'How do we get rid of it?'],
            ['h', 'It sticks to my suit like mud. Roll me past the doors, and the clouds come with us, out of the village.']] },
        { kind: 'tunnel', name: 'The Old Tunnel', goal: 'Ride the tunnel, then hit {n} crystals.', unit: 'after the tunnel', need: 11, balls: 4, board: 'gasmask_b',
          won: 'You\'re at the top of the tunnel. There\'s the gate.',
          say: [
            ['y', 'The children are playing outside! How long can they stay?'],
            ['h', 'Five minutes. Then the bad air comes back. So now we go up the hill, through our tunnel.'],
            ['h', 'Our grandmothers dug it by hand. You go in at the bottom, and you come out at the top.'],
            ['h', 'Every crystal we hit up there brings us closer to the gate.']] },
        { kind: 'tox', name: 'Let Go of the Wind', goal: 'Poison {n} crystals in one Ultimate.', unit: 'poisoned', one: 1, need: 10, balls: 3, board: 'gasmask_a',
          won: 'Did you feel that? The air moved!',
          say: [
            ['h', 'There is a list on the gate. Forty names. "There is not enough air. Only these people may stay."'],
            ['y', 'But you are ninety! What about the others?'],
            ['h', 'They would have to go out, into the bad air. ...We don\'t need a list. We need wind.'],
            ['h', 'I think these crystals are holding the wind. And my suit is full of bad air, from all those doors.'],
            ['h', 'My Ultimate puts that poison on the crystals. When they get weak, they must let go!']] },
        { kind: 'rival', name: 'Nobody Passes My Gate', goal: 'Beat {r} with Gasmask.', board: 'gasmask_b', hp: 90000, k: 1, cpu: 'normal',
          won: 'The big crystal goes out. A first breath of wind.',
          say: [
            ['r', 'Stop! This gate stays closed. It keeps the last clean air inside.'],
            ['h', 'We felt the wind, Hedra! The crystals hold it back, and the big one is right behind your gate.'],
            ['r', 'And if you\'re wrong? I counted the air ten times. It is enough for forty. Somebody had to choose.'],
            ['h', 'Where is your own name? I can\'t find it on the list.'],
            ['r', '...I\'m not on the list. A knight goes last.'],
            ['y', 'Nobody goes last, cousin. One duel. If we win, you open the gate.']] }
      ],
      end: [
        ['h', 'Listen. The mill is turning again!'],
        ['r', 'Wind! ...Oh no, my list! It\'s blowing away!'],
        ['h', 'Let it go. There is air for everyone.'],
        ['r', 'It smells like grass. I had forgotten that smell.'],
        ['h', 'Look. They\'re taking off their masks. Go to them. You first, this time.'],
        ['r', '...Thank you.'],
        ['h', 'Other worlds need air too, Storm Child. I have packed my bag. And no. MY mask stays on.']],
      orvan: 'The wind smells like grass today. Even up here. Imagine that.'
    },
    doctor: {
      title: 'One Small Heart',
      rival: { id: 'rider', name: 'Boro', title: 'Beast Rider', team: ['vampire', 'doctor', 'druid'] },
      arrive: [
        ['h', 'Don\'t talk. Put your hand on your chest. What do you feel?'],
        ['y', 'My heart. It\'s beating really fast!'],
        ['h', 'Now look at the big crystal. It blinks just as fast. Since it fell, it sets the beat for every heart here.'],
        ['h', 'And it gets faster every day. People here are out of breath from sitting in a chair.'],
        ['y', 'Then we have to put it out!'],
        ['h', 'I tried. A Storm Child sits next to it, day and night, and lets nobody come near.'],
        ['h', 'So I need help. But first I examine you. I have never examined a god before. A duel will do.']],
      after: [
        ['h', 'Healthy. Stubborn. A bit of a show-off. Exactly what I need.'],
        ['y', 'I\'ll turn you into a ball and aim you at the crystals.'],
        ['h', 'As a doctor, I must say no. As a person, I can\'t wait.'],
        ['h', 'But my patients come first. Then the big crystal.']],
      levels: [
        { kind: 'hero', name: 'First, an Examination', goal: 'Duel with Doctor. Win his trust.', board: 'doctor_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Doctor trusts you now.' },
        { kind: 'heart', name: 'The Smallest Hearts', goal: 'Calm {n} racing hearts. Hit their crystals.', unit: 'hearts', need: 6, balls: 4, board: 'doctor_a',
          won: 'The babies are asleep. Shhh.',
          say: [
            ['h', 'We start with the smallest patients. Birds, mice, babies. Small hearts get tired first.'],
            ['y', 'What do I have to do?'],
            ['h', 'I heal a little with every crystal I touch. And every racing heart here is tied to one of them.'],
            ['h', 'Hit that crystal, and the heart calms down.']] },
        { kind: 'pill', name: 'House Calls', goal: 'Collect {n} pills.', unit: 'pills', need: 4, balls: 5, board: 'doctor_b',
          won: 'Every patient has the right medicine.',
          say: [
            ['h', 'Now the grown-ups. They need medicine until the big crystal is out.'],
            ['y', 'Where is it?'],
            ['h', 'Everywhere. My hands were shaking so much that I dropped my bag. The pills rolled all over town.'],
            ['h', 'Collect them for me, please. Every patient needs a different one. Yes, the pink one too.']] },
        { kind: 'heal', name: 'Give Them Quiet', goal: 'Heal {n} in one Ultimate.', unit: 'healed', one: 1, need: 10000, balls: 3, board: 'doctor_a',
          won: 'Your heart is strong enough now. Go and find that cub.',
          say: [
            ['h', 'Listen. The town is calmer. But one heart races faster than all the others. A small one, by the big crystal.'],
            ['y', 'I hear it too. And... something is purring!'],
            ['h', 'A cub! A baby animal! So he isn\'t alone up there. But next to that crystal is the worst place for her!'],
            ['h', 'Our hearts will race up there too. So first my Ultimate: one strong shot, and all we hit makes us healthy.']] },
        { kind: 'rival', name: 'The Boy and His Cub', goal: 'Beat {r} with Doctor.', board: 'doctor_b', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. Every heart slows down.',
          say: [
            ['r', 'Leave the big crystal alone! She needs it!'],
            ['h', 'Needs it? Boro, her heart is racing. She\'s too tired to play.'],
            ['r', 'The crystals gave us Storm Children thousands of years. My cub only gets twelve! I want her to have more!'],
            ['h', 'That only works for your people, Boro. Small hearts get tired. The crystal is taking years away from her!'],
            ['r', 'That\'s not true! I won\'t lose her!'],
            ['y', 'One duel, cousin. If we win, you listen to her heart.']] }
      ],
      end: [
        ['r', 'Her heart is so slow... Is she...?'],
        ['h', 'She\'s asleep. Listen. She\'s snoring.'],
        ['r', 'I only wanted her to live longer. Can\'t you give her more years, Doctor?'],
        ['h', 'No. No doctor can, and no crystal either. But I know what she wants to do with the years she has.'],
        ['r', 'What?'],
        ['h', 'Play with you. Look, she\'s waking up.'],
        ['h', 'And you get hit a lot, Storm Child. You need a doctor. Don\'t argue. I\'m coming along.']],
      orvan: 'My old heart beats at its own speed again. Slow, the way I like it.'
    }
  }
};
