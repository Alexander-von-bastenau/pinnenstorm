/* ================= Children of the Storm: the story of every world (24-12, third version 25-12) =================
   One block per world, on top of David's lore; every line is a PROPOSAL until Jeffrey and David say yes.
   Change a line here and it changes in the game, nothing else to touch.

   Third version, 25-12 (Jeffrey: less childish, and no fixed order of the worlds).
   What that means for every new line:
   - Real stakes: people buried, children missing, not enough air. Said calmly, without shouting, silly noises or baby words.
   - The other Storm Child is no naughty kid. He was in the same war, and he does something wrong for a reason you understand:
     cold, ambition, left behind, guilt, too late, fear, mistrust, a choice nobody should make, a goodbye.
   - Humour is dry and comes from who somebody is (Magmaniac is tired, Vampira is proud), never from a joke for its own sake.
   - Every story must make sense as the first AND as the last one you play. A line that only fits in one case gets a third
     word: ['h', 'text', 'magma'] = only when Magmaniac already travels with you, '-magma' = only when he does not.

   How every story is built, so that a new player understands it at the first reading:
   - arrive: what is wrong here, since when, who made it worse, and why the hero wants a duel before he trusts you.
   - after:  what you will do together: the hero hits, you get the power, the crystal goes out. When the BIG one goes out, that world can heal.
   - say:    what the last step changed, what is wrong now, and why this power helps. won: what this step changed for the people.
   - The other Storm Child leaves a trace early and has a reason of his own to keep the big crystal on. The duel decides about the
     crystal. At the end his real problem is met too, and the hero comes along. The end must fit the picture worlds/e_<id>.webp.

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
  /* worlds that must be played first, in this order. [] = every world is open from the start (Jeffrey 25-12; David asked on 15-12 for
     ['snowman', 'magma', 'druid'] first: that still works, just fill it in) */
  order: [],
  worlds: {
    snowman: {
      title: 'Lights Under the Snow',
      rival: { id: 'tank', name: 'Garrun', title: 'Crystal Tank', team: ['magma', 'gasmask', 'magma'] },
      arrive: [
        ['h', 'Careful, Storm Child. You are standing on a roof.'],
        ['y', 'I only see snow. Wait... there is a light down there.'],
        ['h', 'There is a whole street down there. It has been snowing since the crystals fell, and it never stops.'],
        ['h', 'First the doors were gone, then the windows. Every day we dig, and every night the snow wins.'],
        ['y', 'Let me help you.'],
        ['h', 'The last Storm Child said that too. He went up the mountain, and since then it snows twice as hard.'],
        ['h', 'People here call your kind gods. There are good ones and bad ones. Duel me, so I know which one you are.']],
      after: [
        ['h', 'My village stood behind me the whole time, and you never risked a single window. That tells me enough.'],
        ['y', 'I can\'t touch the crystals. But I can turn you into a ball and aim you at them.'],
        ['h', 'I\'m already made of three balls. I will manage. And what happens when I hit a crystal?'],
        ['y', 'Its power goes to me, and the crystal goes out. When the big one goes out, the snow stops.'],
        ['h', 'So you get stronger, and we get our sky back. That is a fair price.']],
      levels: [
        { kind: 'hero', name: 'No Broken Windows', goal: 'Duel with Snowman. Win his trust.', board: 'snowman_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Snowman trusts you now.' },
        { kind: 'ice', name: 'The Road Home', goal: 'Light {n} windows. Roll close past them.', unit: 'windows', need: 5, balls: 5, board: 'snowman_a',
          won: 'The first families are out.',
          say: [
            ['h', 'The people first. Where I roll, the snow turns to ice. That gives them a road they can climb.'],
            ['h', 'Take me close to their windows. Every lamp that goes on is a family that has found the way out.'],
            ['y', 'And the big crystal on the mountain?'],
            ['h', 'It can wait an hour. They can\'t.']] },
        { kind: 'freeze', name: 'Hold the Mountain', goal: 'Hit the snow piles. Freeze {n} crystals.', unit: 'frozen', need: 7, balls: 5, board: 'snowman_b',
          won: 'The slope holds. For now.',
          say: [
            ['h', 'Quiet. Do you hear that?'],
            ['y', 'Thunder?'],
            ['h', 'Snow. Something warm is melting the mountain from above. The whole slope is coming loose.'],
            ['y', 'And everybody is standing in the street.'],
            ['h', 'Then we stop it here. Hit a snow pile, and I freeze the crystals around it. They will hold the slope.']] },
        { kind: 'iceage', name: 'One Big Wall', goal: 'Freeze {n} crystals in one Ultimate.', unit: 'frozen', one: 1, need: 9, balls: 3, board: 'snowman_b',
          won: 'The village is safe behind the wall. Now the mountain.',
          say: [
            ['h', 'It won\'t hold for long. Look at the top. That white cloud is steam.'],
            ['y', 'Then somebody has made a fire up there. On the ice.'],
            ['h', 'The ice melts, the steam goes up, and the big crystal turns it into new snow. So that is why it never stops.'],
            ['h', 'Before we go up, my people need a real wall. My Ultimate turns everything I hit into one wall of ice.']] },
        { kind: 'rival', name: 'Stolen Fire', goal: 'Beat {r} with Snowman.', board: 'crown', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. The snow stops.',
          say: [
            ['r', 'That is close enough. This fire is mine.'],
            ['h', 'Your fire is burying my village.'],
            ['r', 'What village? There is nothing here but snow.'],
            ['h', 'It is under the snow. Your steam goes up, and the big crystal drops it on our roofs.'],
            ['r', '...I didn\'t know. But that crystal keeps my fire alive. Without it I won\'t last one night up here.'],
            ['h', 'That fire comes from Emberdeep. You took it from Magmaniac. Careful, Storm Child: it burns through my ice.'],
            ['y', 'Orvan\'s rule, Garrun. One duel. The winner decides about the crystal.'],
            ['r', 'Then you will have to win. I know what cold is. I\'m not going back to it.']] }
      ],
      end: [
        ['y', 'Look up, Snowman. You have a sky again.'],
        ['r', 'And I have nothing. No fire, no roof. Go on, laugh.'],
        ['h', 'Nobody is laughing. Come here. My neighbours were snowed in for weeks. All they could do was knit.'],
        ['r', 'That scarf is longer than the street. ...Why would they give it to me? I buried them.'],
        ['h', 'You didn\'t know. Now you do. Next time you are cold, knock on a door.'],
        ['r', 'I didn\'t think anyone would open.'],
        ['h', 'Now I know which kind you are, Storm Child. The kind that stays until the work is done.'],
        ['h', 'Take me with you. On Emberdeep somebody is missing a fire. I would like to tell him where it went.', '-magma'],
        ['h', 'Take me with you. There are more roofs under more snow somewhere, and I know how to dig.', 'magma']],
      orvan: 'The lamps of Frostveil are on again. I can see them from my doorstep.'
    },
    magma: {
      title: 'Quiet Hours',
      rival: { id: 'crown', name: 'Haldo', title: 'Broken Crown', team: ['snowman', 'druid', 'snowman'] },
      arrive: [
        ['h', 'Who\'s there? Do you know what time it is?'],
        ['y', 'No. Everything is glowing here. It looks like noon.'],
        ['h', 'It\'s the middle of the night. This volcano used to sleep at night, and so did I.'],
        ['h', 'Then the big crystal fell. The fire never rests now, and the mountain is starting to crack.'],
        ['h', 'A volcano that can\'t sleep will break one day. And a whole town lives on this one.'],
        ['y', 'Then let me help. Snowman trusts me. Ask him.', 'snowman'],
        ['h', 'Snowman trusts everybody. That is his problem. ...All right. Show me how you aim.', 'snowman'],
        ['y', 'Then let me help.', '-snowman'],
        ['h', 'Your war sent that thing here, and now you want to help? ...All right. Show me how you aim.', '-snowman'],
        ['h', 'And make it a short duel. I\'m tired, and that makes me dangerous.']],
      after: [
        ['h', 'Not bad. Tell nobody that I enjoyed that.'],
        ['y', 'I can\'t touch the crystals. I\'ll turn you into a ball and aim you. When the big one goes out, you can sleep.'],
        ['h', 'I burn everything I touch. For once, somebody needs exactly that.'],
        ['h', 'The way into the volcano is through my own front door. Come.']],
      levels: [
        { kind: 'hero', name: 'Make It Short', goal: 'Duel with Magmaniac. Win his trust.', board: 'magma_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Magmaniac trusts you now. A little.' },
        { kind: 'door', name: 'My Own Front Door', goal: 'Melt {n} blocks of ice and vine.', unit: 'melted', need: 7, balls: 5, board: 'magma_a',
          won: 'The door is open. A bit black, but open.',
          say: [
            ['h', 'First somebody steals my fire. And now my own front door is shut. With ice. And with vines.'],
            ['y', 'Ice and vines on a volcano? Somebody brought those from other worlds to keep people out.'],
            ['h', 'That works on other people. Ice stops them. Vines stop them. I go straight through.'],
            ['h', 'Aim me at those blocks. I want my door back.']] },
        { kind: 'burn', name: 'Burn the Ladders', goal: 'Hit a lava pit, then burn {n} crystals away.', unit: 'burned', need: 11, balls: 4, board: 'magma_b',
          won: 'No more ladders. The gold stays where it is.',
          say: [
            ['h', 'Do you hear that? Iron on stone. Somebody is digging down there.'],
            ['v', 'Whoever you are, turn around. I\'m working.'],
            ['h', 'He is working. In my volcano. In the middle of the night.'],
            ['y', 'He brings his gold up on those ladders. They stand on the crystals.'],
            ['h', 'Not for long. Hit one of my lava pits. After that, every crystal I touch burns away for good.']] },
        { kind: 'hot', name: 'Too Hot to Hold', goal: 'Leave {n} crystals red hot in one Ultimate.', unit: 'red hot', one: 1, need: 8, balls: 3, board: 'magma_b',
          won: 'Haldo drops his pickaxe. Now he will have to talk.',
          say: [
            ['h', 'There he is. Half a crown on his head, and still digging. The mountain is cracking and he doesn\'t even look up.'],
            ['y', 'That\'s Haldo, one of my cousins. He was winning the war when the sky broke. He never learned how to stop.'],
            ['h', 'He is digging right between the crystals. My Ultimate makes every crystal I hit red hot. His pickaxe too.'],
            ['h', 'Let\'s see how long he can hold on to it.']] },
        { kind: 'rival', name: 'A Crown That Never Breaks', goal: 'Beat {r} with Magmaniac.', board: 'caldera', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. The volcano falls asleep.',
          say: [
            ['r', 'You burned my ladders. All I did was close a door, so I could work in peace.'],
            ['h', 'You are digging in a mountain that is about to break. For what? Gold?'],
            ['r', 'For a crown. Mine broke in the blast, and nobody follows a king with a broken crown.'],
            ['y', 'The strongest one rules, Haldo. It was never about the crown.'],
            ['r', 'That is easy to say when you never wore one. I need this heat to melt the gold. The crystal stays on.'],
            ['y', 'Then we do it Orvan\'s way. One duel. The winner decides.'],
            ['r', 'Good. Then we will see who is strongest.']] }
      ],
      end: [
        ['h', 'Listen.'],
        ['y', 'I don\'t hear anything.'],
        ['h', 'Exactly. The mountain is asleep.'],
        ['r', 'And my crown?'],
        ['h', 'Mend the old one. People sooner follow a king who has been through something.'],
        ['r', '...You may be right. Good night, Magmaniac.'],
        ['h', 'Quietly, Haldo.'],
        ['h', 'Finally. My hammock. My silence. ...Too much silence. Now I can\'t sleep.'],
        ['h', 'Those vines on my door came from Wildheart. They grew in one night. That isn\'t normal. I\'m coming with you.', '-druid'],
        ['h', 'You will need somebody who burns through walls, Storm Child. I\'m coming with you. After noon.', 'druid']],
      orvan: 'Emberdeep went dark last night. Don\'t worry, that is good news. The mountain is asleep.'
    },
    druid: {
      title: 'Every Path Home',
      rival: { id: 'wild', name: 'Hirvo', title: 'Antler Wildling', team: ['druid', 'vampire', 'ninja'] },
      arrive: [
        ['h', 'Keep walking, Storm Child. If you stand still, the grass will take your feet.'],
        ['y', 'It\'s growing while I\'m looking at it.'],
        ['h', 'Since the crystals fell, this forest grows a whole year every night. In the morning, all our paths are gone.'],
        ['h', 'Three days ago our children went out to pick berries. They haven\'t come back.'],
        ['y', 'Then why are we still standing here?'],
        ['h', 'Because they could be behind any branch. One quick duel. I must know that you look before you shoot.']],
      after: [
        ['h', 'You look before you shoot. Good. Then we go in.'],
        ['y', 'I\'ll turn you into a ball and aim you at the crystals. When the big one goes out, the forest can rest.'],
        ['h', 'I was a seed once. Small and round. I still remember how to fall.'],
        ['h', 'Keep Magmaniac away from my vines. He burns through them, even when he means well.', 'magma'],
        ['h', 'One warning. If you ever meet the fire of Emberdeep: it goes straight through my vines.', '-magma']],
      levels: [
        { kind: 'hero', name: 'Ask the Forest', goal: 'Duel with Druid. Win his trust.', board: 'druid_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Druid trusts you now.' },
        { kind: 'berry', name: 'The Berry Trail', goal: 'Collect {n} berries. Every 4th crystal throws you up.', unit: 'berries', need: 7, balls: 4, board: 'druid_a',
          won: 'Every berry brings you closer to the children.',
          say: [
            ['y', 'Blue berries. All the way up, between the crystals.'],
            ['h', 'The children have marked their way. So they came through here, and they were still thinking clearly.'],
            ['y', 'But the trail goes up, and a ball falls down.'],
            ['h', 'Not this one. Every fourth crystal throws me back up.']] },
        { kind: 'vine', name: 'A Bridge of Vines', goal: 'Hit the flowers. Tie {n} crystals together.', unit: 'tied', need: 12, balls: 4, board: 'druid_b',
          won: 'The bridge holds. You\'re on the other side.',
          say: [
            ['h', 'The trail stops here. The bridge is gone. Look at the ropes. Somebody has cut them.'],
            ['y', 'Then somebody doesn\'t want the children to come home.'],
            ['h', 'Or he doesn\'t want us to find them. We build a new bridge.'],
            ['h', 'Hit some crystals, then one of my flowers. My vines tie those crystals together. That will carry us.']] },
        { kind: 'all', name: 'Up to the Treetops', goal: 'Hit {n} crystals in one Ultimate.', unit: 'crystals', one: 1, need: 25, balls: 3, board: 'druid_a',
          won: 'You made it to the top. There is a house between the branches.',
          say: [
            ['v', 'Stay away from the edge, all of you. Nobody goes down there at night.'],
            ['y', 'Somebody is looking after them.'],
            ['h', 'Then they are alive. That is all I needed to hear.'],
            ['h', 'They are up in the treetops. When we fall, the old roots throw us back up. That is my Ultimate.'],
            ['h', 'The more crystals we hit, the higher we get.']] },
        { kind: 'rival', name: 'Nobody Leaves', goal: 'Beat {r} with Druid.', board: 'canopy', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. The forest stops growing.',
          say: [
            ['r', 'Not one step closer. They are safe here, with me.'],
            ['h', 'Their mothers haven\'t slept for three nights. Did you cut our bridge?'],
            ['r', 'I found them in the dark, with the grass growing over them. Where were you?'],
            ['h', 'Looking. We never stopped looking.'],
            ['r', 'My brothers went off to fight for the throne. "Stay here," they said. "We\'ll be back." I waited for years.'],
            ['y', 'Nobody came for you, Hirvo, and that was wrong. But somebody has come for them.'],
            ['r', 'If the forest opens, they go, and I\'m alone again. It stays closed.'],
            ['y', 'One duel, cousin. If we win, the crystal goes out, and the children go home.']] }
      ],
      end: [
        ['h', 'The paths are open again. Last night, every child slept at home.'],
        ['r', 'I know. It\'s very quiet up here now.'],
        ['h', 'Is it? Turn around, Hirvo.'],
        ['r', '...They came back.'],
        ['h', 'A path goes both ways. You kept them alive. Their families brought breakfast to say so.'],
        ['r', 'I don\'t know what to say.'],
        ['h', 'Then sit down and eat. From now on there is a chair for you. Every morning.'],
        ['h', 'I have stood in one place for three hundred years, Storm Child. It\'s time I saw something else.']],
      orvan: 'There is a new signpost on Wildheart. It has only one word on it: home.'
    },
    ninja: {
      title: 'You Saw Nothing',
      rival: { id: 'priest', name: 'Celuna', title: 'Storm Priestess', team: ['sniper', 'doctor', 'sniper'] },
      arrive: [
        ['h', 'You can\'t see me.'],
        ['y', 'Yes, I can. You\'re standing right in front of me.'],
        ['h', '...I know. That is the problem.'],
        ['h', 'My clan lives in the dark. For a thousand years nobody found us, so nobody ever fought us.'],
        ['h', 'Then the big crystal fell, and the bamboo began to glow. Now anyone can see where we sleep.'],
        ['y', 'I can help you make it dark again.'],
        ['h', 'Storm Children brought this light. Why should I trust one? Duel me. Quietly.']],
      after: [
        ['h', 'You are loud. But you fight fair.'],
        ['y', 'I can\'t touch the crystals myself. I\'d have to turn you into a ball and aim you.'],
        ['h', 'Small. Black. Fast. ...I have trained for this all my life.'],
        ['h', 'First we make some dark corners, so my family can hide. Then the big crystal.']],
      levels: [
        { kind: 'hero', name: 'Quietly', goal: 'Duel with Ninja. Win his trust.', board: 'ninja_a', hp: 54000, k: 0.68, cpu: 'rookie',
          won: 'Ninja trusts you now. He nods. Once.' },
        { kind: 'lantern', name: 'Lights Out', goal: 'Put out {n} lanterns. Your blades cut wide.', unit: 'lanterns', need: 7, balls: 4, board: 'ninja_a',
          won: 'Dark corners again. The first families can sleep.',
          say: [
            ['h', 'Look. There is a lantern in every corner that was still dark.'],
            ['y', 'Did the crystals do that?'],
            ['h', 'Crystals don\'t tie knots. Somebody hangs them up, every evening. Somebody who is watching us.'],
            ['h', 'My blades cut wide. Pass close to a lantern, and it goes out.']] },
        { kind: 'clone', name: 'One Goes Left', goal: 'Hit a dummy. Your shadow must hit {n} crystals.', unit: 'shadow hits', need: 9, balls: 4, board: 'ninja_b',
          won: 'She follows the shadow. The way is free.',
          say: [
            ['v', 'Put them out if you like. I will light them again. I have time.'],
            ['h', 'There. White robe, big lamp. For every light we put out, she hangs up two.'],
            ['y', 'She\'s standing between us and the big crystal.'],
            ['h', 'Then we give her something to follow. Hit a training dummy, and my shadow runs off the other way.'],
            ['h', 'Every crystal it hits makes noise. She goes left. We go right.']] },
        { kind: 'swap', name: 'Be Where You Were', goal: 'Tap while you fall. Hit {n} crystals on the second fall.', unit: 'on the second fall', one: 1, need: 5, balls: 3, board: 'ninja_b',
          won: 'She looked away. You came back.',
          say: [
            ['h', 'There is the big crystal. Everything around it is as bright as day. Those lights go out first.'],
            ['y', 'But she\'s coming back. She will see us fall.'],
            ['h', 'Everybody falls only once. Then she looks away. But with my Ultimate, I fall twice.'],
            ['h', 'Tap while I fall. A moment later I\'m back at that spot, and I fall a second time.']] },
        { kind: 'rival', name: 'Nothing to Hide', goal: 'Beat {r} with Ninja.', board: 'ninja_a', hp: 90000, k: 1.35, cpu: 'normal',
          won: 'The big crystal goes out. Night, at last.',
          say: [
            ['r', 'That is far enough. I won\'t let you bring the dark back.'],
            ['h', 'We can\'t sleep. We can\'t hide. You stand at our doors and listen to what we whisper.'],
            ['r', 'I stood at a door like that once. I heard them plan the war. And I told nobody.'],
            ['r', 'Never again. No more secrets and no more dark. Then nobody can plan the next one.'],
            ['h', 'We whisper because our children are asleep.'],
            ['y', 'Watching everybody won\'t undo it, Celuna. One duel. The winner decides about the light.'],
            ['r', 'If you have nothing to hide, why are you so afraid of it?']] }
      ],
      end: [
        ['r', 'It\'s so dark. Where is everybody?'],
        ['h', 'All around you. They always were.'],
        ['r', 'What are they whispering? Is it about me?'],
        ['h', 'Listen.'],
        ['r', '...They\'re saying good night to each other.'],
        ['h', 'Not every whisper is a plan.'],
        ['r', 'How do you know which ones are?'],
        ['h', 'You don\'t. That is what trust is for.'],
        ['h', 'Storm Child. From now on I walk behind you. You won\'t see me. That is how you know I\'m there.']],
      orvan: 'There was tea on my doorstep this morning. I saw nobody. I think that was a thank you.'
    },
    graviton: {
      title: 'Please Remain Seated',
      rival: { id: 'astro', name: 'Ulo', title: 'Astronaut', team: ['graviton', 'magma', 'graviton'] },
      arrive: [
        ['h', 'Welcome to Driftstone. Please hold on to something. Not that. That\'s leaving.'],
        ['y', 'Was that a house?'],
        ['h', 'Mrs. Umber\'s house. She waves when she floats by. Every day a little higher.'],
        ['h', 'Since that big crystal fell, up and down keep changing places. So we tie our houses to the ground.'],
        ['y', 'But hers isn\'t tied to anything.'],
        ['h', 'It was. Every night, somebody cuts a few more ropes. We don\'t know who, and we don\'t know why.'],
        ['h', 'You want to help? Then show me in a duel that you can still aim when the world turns over.']],
      after: [
        ['h', 'Steady hands. Most visitors are sick by now.'],
        ['y', 'I can turn you into a ball. Then we can put that crystal out.'],
        ['h', 'A ball is never upside down. You have no idea how restful that sounds.']],
      levels: [
        { kind: 'hero', name: 'Which Way Is Down?', goal: 'Duel with Graviton. Win his trust.', board: 'graviton_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Graviton trusts you now.' },
        { kind: 'fast', name: 'Hold That Rope', goal: 'Get fast, then hit {n} crystals at high speed.', unit: 'fast hits', need: 9, balls: 4, board: 'graviton_a',
          won: 'Got it. The school stays on the ground.',
          say: [
            ['h', 'There goes the school. It\'s empty at night. Next time it might not be.'],
            ['y', 'It\'s much too fast for us.'],
            ['h', 'I start slow, but every few crystals I hit, I get faster.'],
            ['h', 'Keep hitting crystals at top speed. Then we can still grab the rope.']] },
        { kind: 'house', name: 'Falling Up', goal: 'Touch a gravity well. Fetch {n} houses while you fall up.', unit: 'houses', need: 4, balls: 5, board: 'graviton_b',
          won: 'The street is back on the ground. Mrs. Umber waves.',
          say: [
            ['v', 'Everybody, stay in your houses. We are leaving soon.'],
            ['y', 'Who said that? And look, a whole street is hanging in the sky.'],
            ['h', 'Nobody here is leaving. We fall up and bring them back.'],
            ['y', 'We fall... up?'],
            ['h', 'Touch one of my gravity wells, and for a moment down becomes up. Grab the houses as we pass them.']] },
        { kind: 'zone', name: 'One Floor That Stays', goal: 'Hit {n} crystals inside the Gravity Zone.', unit: 'in the zone', one: 1, need: 10, balls: 3, board: 'graviton_a',
          won: 'Down is down, at least here. There is the rocket.',
          say: [
            ['y', 'Graviton, somebody has tied new ropes to these houses. They all go to the same place.'],
            ['h', 'To a rocket. Right next to the big crystal. Somebody has tied our whole village to it.'],
            ['h', 'We must get over there. But the crystals here pull us in every direction.'],
            ['h', 'My Ultimate makes a zone where down is down. Put out the crystals in there, and we can walk to the rocket.']] },
        { kind: 'rival', name: 'No One Left Behind', goal: 'Beat {r} with Graviton.', board: 'orbit', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. Down is down again.',
          say: [
            ['r', 'Attention. This is an evacuation. Everybody stays inside. We leave in one minute.'],
            ['h', 'So you cut our ropes, Ulo. Where are you taking us?'],
            ['r', 'Away. I know what a planet sounds like before it breaks. I heard mine, and I was too late.'],
            ['h', 'Ours isn\'t breaking. This is our home, and nobody asked you to save us from it.'],
            ['r', 'Nobody asked me the last time either. I stood there with an empty ship. Never again.'],
            ['y', 'When the big crystal goes out, the ground stops moving. Let us prove it, cousin. One duel.'],
            ['r', 'And if you lose, we launch.']] }
      ],
      end: [
        ['h', 'Look. My feet are on the ground, and so is every house.'],
        ['r', 'So nobody needed saving. ...Then what am I for?'],
        ['h', 'That rocket of yours. Is it heavy?'],
        ['r', 'Very heavy. Why?'],
        ['h', 'Leave it here, with the ropes. If the ground ever moves again, it will hold all of us down.'],
        ['r', 'An anchor. ...I can build that.'],
        ['h', 'Good. But first you eat. Mrs. Umber has made soup, and she doesn\'t accept no.'],
        ['h', 'May I come along, Storm Child? Somebody should tell you where down is.']],
      orvan: 'My kettle stayed on the stove all morning. Is that your work? Thank you.'
    },
    vampire: {
      title: 'Seventeen Nights',
      rival: { id: 'witch', name: 'Virela', title: 'Crystal Witch', team: ['ninja', 'gasmask', 'vampire'] },
      arrive: [
        ['h', 'Seventeen nights. Do I look patient to you?'],
        ['y', 'You look tired.'],
        ['h', 'That is a dangerous thing to say to a vampire.'],
        ['h', 'We sleep when the moon goes down and it gets dark. Since that big crystal fell, it never goes down.'],
        ['h', 'Tired vampires make mistakes, Storm Child. One of these nights, one of us will make a bad one.'],
        ['y', 'Then let\'s bring your moon down.'],
        ['h', 'Are you good, or only brave? Duel me. And don\'t bore me.']],
      after: [
        ['h', 'Brave and good. How tiresome. Very well, you may help.'],
        ['y', 'I\'ll have to turn you into a ball.'],
        ['h', 'I have been a bat, a wolf and a cloud of fog. Never a ball.'],
        ['y', 'It\'s the fastest way to your bed.'],
        ['h', '...Then make me round.']],
      levels: [
        { kind: 'hero', name: 'Do I Look Patient?', goal: 'Duel with Vampira. Win her trust.', board: 'vampire_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Vampira trusts you now. You still have all your blood.' },
        { kind: 'drain', name: 'A Sip of Strength', goal: 'Win back {n} health. Hit many crystals.', unit: 'health', need: 9000, balls: 5, board: 'vampire_a',
          won: 'Vampira is standing again.',
          say: [
            ['h', 'Wait. I have to sit down. Seventeen nights, and there is nothing left in me.'],
            ['y', 'What do you need?'],
            ['h', 'Crystals. I take a little sip from every one we hit. The rest is for you.'],
            ['h', 'And if you ever tell my bats that I sat down, we have a problem.']] },
        { kind: 'wings', name: 'Borrowed Wings', goal: 'Catch a bat. Hit {n} crystals with its wings.', unit: 'with wings', need: 11, balls: 4, board: 'vampire_b',
          won: 'From up here you can hear it. Somebody is singing.',
          say: [
            ['h', 'Now up to the roofs. The crystals that hold the moon hang very high.'],
            ['y', 'I can\'t fly.'],
            ['h', 'My bats can. They haven\'t slept either. They fly in circles until they drop.'],
            ['h', 'Catch one, and it lends us its wings for a moment.']] },
        { kind: 'all', name: 'My Kind of Moon', goal: 'Hit {n} crystals under one Blood Moon.', unit: 'crystals', one: 1, need: 14, balls: 3, board: 'vampire_a',
          won: 'The moon sinks a little. The singing gets louder.',
          say: [
            ['v', 'Stay awake, stay awake... Don\'t go down, old moon...'],
            ['h', 'Every night the same song. I thought it was the wind.'],
            ['y', 'So somebody wants the moon to stay up.'],
            ['h', 'Then tonight that moon will work for me. My Ultimate turns it into a Blood Moon.'],
            ['h', 'I get twice as strong, and all my bats come to help. Every crystal we hit lets the moon sink a little.']] },
        { kind: 'rival', name: 'Afraid of the Dark', goal: 'Beat {r} with Vampira.', board: 'vampire_b', hp: 80000, k: 0.78, cpu: 'normal',
          won: 'The big crystal goes out. The moon starts to sink.',
          say: [
            ['r', 'Don\'t touch it. I have kept that light on for seventeen nights. Alone.'],
            ['h', 'And for seventeen nights, nobody here has slept. The moon has to go down.'],
            ['r', 'You don\'t understand. When it gets dark, I\'m back in the blast. The light, the noise. Every time.'],
            ['y', 'I was there too, Virela. I see it as well.'],
            ['r', 'Then you know why I can\'t let it get dark.'],
            ['y', 'I also know that nobody can stay awake forever. One duel. If we win, you don\'t have to guard it any more.']] }
      ],
      end: [
        ['r', 'It\'s getting dark. What if it comes back?'],
        ['h', 'It will. Not every night, but it will. Then you wake up, and somebody is there.'],
        ['r', 'Who?'],
        ['h', 'My bats. They have been awake because of you for seventeen nights. One more won\'t hurt them.'],
        ['y', 'Vampira, look. She\'s asleep already.'],
        ['h', 'Of course she is. I never said that she could have my blanket.'],
        ['h', 'You may carry me, Storm Child. I can sleep anywhere now. Wake me when there is somebody to bite.']],
      orvan: 'The red moon went down at last. I slept like a stone. You too, I hope.'
    },
    sniper: {
      title: 'The One True Light',
      rival: { id: 'shadow', name: 'Corin', title: 'Shadow Twin', team: ['ninja', 'graviton', 'ninja'] },
      arrive: [
        ['h', 'Stop. Don\'t move. ...Good. You can stand still. Most people can\'t.'],
        ['y', 'What are all those lights on the mountains?'],
        ['h', 'On this world, a blinking light means one thing: help me. I keep watch here, and I have never missed one.'],
        ['h', 'Then the crystals fell. Somebody called for help, and they copied that one light five hundred times.'],
        ['y', 'So somebody out there is really in trouble.'],
        ['h', 'For nine nights now. And I can\'t find them.'],
        ['h', 'I need someone who looks before they shoot. Duel me. Show me that\'s you.']],
      after: [
        ['h', 'You looked first. Every time. You\'ll do.'],
        ['y', 'This time I aim, and you fly. As a ball.'],
        ['h', 'So I\'m the bullet. I have always wondered what that is like.'],
        ['h', 'We put out the false lights, one by one. The light that stays on is the real one.']],
      levels: [
        { kind: 'hero', name: 'Look Before You Shoot', goal: 'Duel with Sniper. Win his trust.', board: 'sniper_a', hp: 60000, k: 0.92, cpu: 'rookie',
          won: 'Sniper trusts you now.' },
        { kind: 'light', name: 'Far Sight', goal: 'Put out {n} false lights. Follow the long line.', unit: 'lights', need: 6, balls: 4, board: 'sniper_a',
          won: 'The copies go out. None of them was shaking.',
          say: [
            ['y', 'They all look the same.'],
            ['h', 'Look longer. A copy never shakes. A real hand gets tired, and then the light shakes.'],
            ['y', 'I can\'t see that from here.'],
            ['h', 'Then use my eyes. With me, your aiming line goes much further. Follow it to the end.']] },
        { kind: 'kta', name: 'The Low Lights', goal: 'Hit a target, then {n} crystals in the last rows.', unit: 'low lights', need: 8, balls: 5, board: 'sniper_b',
          won: 'The valley is dark. Only one mountain left.',
          say: [
            ['h', 'Now the valley. See how those low lights all blink at exactly the same time?'],
            ['y', 'Real people can\'t do that. So they are all copies.'],
            ['h', 'You\'re learning. Hit one of my targets first. Then every hit down there puts out two copies at once.']] },
        { kind: 'shot', name: 'One Bullet', goal: 'Hit {n} crystals with one Headshot.', unit: 'in one bullet', one: 1, need: 10, balls: 3, board: 'sniper_b',
          won: 'One light is still on. And it\'s shaking.',
          say: [
            ['h', 'The last lights stand in a long line, right in front of the big crystal.'],
            ['y', 'And if one of them is the real one?'],
            ['h', 'My Ultimate is the Headshot: one bullet, straight through everything. It breaks crystals, never people.'],
            ['h', 'If a light is still on after that, it\'s real.']] },
        { kind: 'rival', name: 'The One Who Called', goal: 'Beat {r} with Sniper.', board: 'sniper_a', hp: 70000, k: 0.67, cpu: 'normal',
          won: 'The big crystal goes out. All the copies go with it.',
          say: [
            ['r', 'Stop there. Nobody was supposed to find me.'],
            ['y', 'You called for help, Corin.'],
            ['r', 'I did. Then I saw who was coming. A Storm Child. And I know what we do to each other.'],
            ['h', 'So you hid behind the big crystal. It copies your light, and nobody finds the real one. Clever.'],
            ['r', 'It kept me alive. Don\'t come closer. One duel, like Orvan said. If I win, you leave me alone.'],
            ['y', 'And if I win, the crystal goes out, and you let us help you.']] }
      ],
      end: [
        ['r', 'You won. ...And you\'re still here?'],
        ['y', 'You called.'],
        ['r', 'It\'s my foot. I fell on the first night, and I can\'t walk.'],
        ['h', 'Climb on my back. It\'s a long bridge.'],
        ['r', 'You\'re not angry? About all those lights?'],
        ['h', 'I have never missed a light. I wasn\'t going to start with yours.'],
        ['h', 'There are lights on other worlds too, Storm Child. You aim. I\'ll look.']],
      orvan: 'Longwatch is dark again. That is good news. Everybody who called for help has been found.'
    },
    gasmask: {
      title: 'Room for Everyone',
      rival: { id: 'knight', name: 'Hedra', title: 'Storm Knight', team: ['snowman', 'druid', 'doctor'] },
      arrive: [
        ['h', 'Speak softly. Talking costs air.'],
        ['y', 'What happened here?'],
        ['h', 'Our machines make bad air. The wind always blew it away. Then the crystals fell, and the wind stopped.'],
        ['y', 'So what do you breathe now?'],
        ['h', 'There is clean air in one last tunnel. It has to be enough for ninety of us. It won\'t be.'],
        ['y', 'I can help you bring the wind back.'],
        ['h', 'Then show me in a duel. And don\'t waste a single shot.']],
      after: [
        ['h', 'Not one shot wasted. Come in. Close the door behind you.'],
        ['y', 'I\'ll have to turn you into a ball.'],
        ['h', 'Fine. But the mask stays on.'],
        ['h', 'The big crystal is on the hill, behind the gate at the top of our tunnel. A Storm Child guards that gate.'],
        ['y', 'Why?'],
        ['h', 'To keep the last clean air inside. But now nobody can reach the crystal, and the wind can\'t come back.'],
        ['h', 'First we clean the village. Then we go and talk to her.']],
      levels: [
        { kind: 'hero', name: 'Short Breaths', goal: 'Duel with Gasmask. Win his trust.', board: 'gasmask_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Gasmask trusts you now.' },
        { kind: 'cloud', name: 'Drag It Out', goal: 'Roll past {n} poison clouds and drag them away.', unit: 'clouds', need: 7, balls: 5, board: 'gasmask_a',
          won: 'The first doors open. They are all right.',
          say: [
            ['h', 'Bad air hangs in front of every door. Some of us never reached the tunnel. They are still inside.'],
            ['y', 'How do we get rid of it?'],
            ['h', 'It sticks to my suit like tar. Roll me past the doors, and I drag the clouds out of the village.']] },
        { kind: 'tunnel', name: 'The Old Tunnel', goal: 'Ride the tunnel, then hit {n} crystals.', unit: 'after the tunnel', need: 11, balls: 4, board: 'gasmask_b',
          won: 'You\'re at the top of the tunnel. There is the gate.',
          say: [
            ['y', 'They\'re outside. How long can they stay there?'],
            ['h', 'Five minutes. Then the bad air comes back. So now we go up the hill, through our tunnel.'],
            ['h', 'Our grandmothers dug it by hand. You go in at the bottom, and you come out at the top.'],
            ['h', 'Every crystal we hit up there brings us closer to the gate.']] },
        { kind: 'tox', name: 'Let Go of the Wind', goal: 'Poison {n} crystals in one Ultimate.', unit: 'poisoned', one: 1, need: 10, balls: 3, board: 'gasmask_a',
          won: 'Did you feel that? The air moved.',
          say: [
            ['h', 'There is a list on the gate. Forty names. "There is not enough air. Only these people may stay."'],
            ['y', 'But there are ninety of you.'],
            ['h', 'Yes. My name is on it. My sister\'s name isn\'t.'],
            ['h', 'We don\'t need a list. We need wind. And I think these crystals are holding it back.'],
            ['h', 'My suit is full of poison now. My Ultimate puts it on the crystals. When they get weak, they must let go.']] },
        { kind: 'rival', name: 'Nobody Passes My Gate', goal: 'Beat {r} with Gasmask.', board: 'gasmask_b', hp: 90000, k: 1, cpu: 'normal',
          won: 'The big crystal goes out. A first breath of wind.',
          say: [
            ['r', 'Stop. This gate stays closed. It keeps the last clean air inside.'],
            ['h', 'We felt the wind, Hedra. The crystals hold it back, and the big one is right behind your gate.'],
            ['r', 'And if you\'re wrong? I counted the air ten times. It is enough for forty. Somebody had to choose.'],
            ['h', 'Where is your own name? I can\'t find it on the list.'],
            ['r', '...It isn\'t there. A knight goes last.'],
            ['y', 'Nobody goes last, cousin. One duel. If we win, you open the gate.']] }
      ],
      end: [
        ['h', 'Listen. The mill is turning again.'],
        ['r', 'Wind. ...My list. It\'s gone.'],
        ['h', 'Let it go. Nobody should ever have to write a list like that. Not even a knight.'],
        ['r', 'It smells like grass. I had forgotten that smell.'],
        ['h', 'Look. They\'re taking off their masks. Go to them. You first, this time.'],
        ['r', '...Thank you.'],
        ['h', 'Other worlds need air too, Storm Child. I have packed my bag. And no, my mask stays on.']],
      orvan: 'The wind smells like grass today. Even up here. Imagine that.'
    },
    doctor: {
      title: 'One Small Heart',
      rival: { id: 'rider', name: 'Boro', title: 'Beast Rider', team: ['vampire', 'doctor', 'druid'] },
      arrive: [
        ['h', 'Don\'t talk. Put your hand on your chest. What do you feel?'],
        ['y', 'My heart. It\'s beating very fast.'],
        ['h', 'Now look at the big crystal. It blinks just as fast. Since it fell, it sets the beat for every heart here.'],
        ['h', 'And it gets faster every day. No heart can do that forever.'],
        ['y', 'Then we have to put it out.'],
        ['h', 'I tried. A Storm Child sits next to it, day and night, and lets nobody come near.'],
        ['h', 'So I need help. But first I examine you. I have never examined a god before. A duel will do.']],
      after: [
        ['h', 'Healthy. Stubborn. A bit of a show-off. Exactly what I need.'],
        ['y', 'I\'ll turn you into a ball and aim you at the crystals.'],
        ['h', 'As a doctor, I must advise against that. As a person, I\'m curious.'],
        ['h', 'But my patients come first. Then the big crystal.']],
      levels: [
        { kind: 'hero', name: 'First, an Examination', goal: 'Duel with Doctor. Win his trust.', board: 'doctor_a', hp: 60000, k: 0.8, cpu: 'rookie',
          won: 'Doctor trusts you now.' },
        { kind: 'heart', name: 'The Smallest Hearts', goal: 'Calm {n} racing hearts. Hit their crystals.', unit: 'hearts', need: 6, balls: 4, board: 'doctor_a',
          won: 'The youngest patients are asleep.',
          say: [
            ['h', 'We start with the smallest patients. Small hearts beat the fastest, so they get tired first.'],
            ['y', 'What do I have to do?'],
            ['h', 'I heal a little with every crystal I touch. And every racing heart here is tied to one of them.'],
            ['h', 'Hit that crystal, and the heart calms down.']] },
        { kind: 'pill', name: 'House Calls', goal: 'Collect {n} pills.', unit: 'pills', need: 4, balls: 5, board: 'doctor_b',
          won: 'Every patient has the right medicine.',
          say: [
            ['h', 'Now the rest of the town. They need medicine until the big crystal is out.'],
            ['y', 'Where is it?'],
            ['h', 'Everywhere. My own heart was racing so hard that I dropped my bag. Don\'t tell my patients.'],
            ['h', 'Collect the pills for me. Every patient needs a different one.']] },
        { kind: 'heal', name: 'Give Them Quiet', goal: 'Heal {n} in one Ultimate.', unit: 'healed', one: 1, need: 10000, balls: 3, board: 'doctor_a',
          won: 'Your heart is strong enough now. Go and find that cub.',
          say: [
            ['h', 'The town is calmer. But one heart still races, faster than all the others. A small one, by the big crystal.'],
            ['y', 'So he isn\'t alone up there.'],
            ['h', 'He has a cub with him. A young animal, in the worst place there is. She won\'t last long.'],
            ['h', 'Our own hearts will race up there too. So first my Ultimate: one strong shot, and all we hit makes us healthy.']] },
        { kind: 'rival', name: 'Twelve Years', goal: 'Beat {r} with Doctor.', board: 'doctor_b', hp: 80000, k: 0.85, cpu: 'normal',
          won: 'The big crystal goes out. Every heart slows down.',
          say: [
            ['r', 'Leave the big crystal alone. She needs it.'],
            ['h', 'Needs it? Boro, her heart is racing. She can hardly stand.'],
            ['r', 'The crystals gave us thousands of years. She only gets twelve. I won\'t sit here and watch that.'],
            ['h', 'They gave your people years. From everyone else they take them. You are losing her faster.'],
            ['r', 'You\'re lying.'],
            ['y', 'Then beat us, and she stays here. But if we win, you put your hand on her chest and feel it yourself.']] }
      ],
      end: [
        ['r', 'Her heart is so slow. Is she...?'],
        ['h', 'She\'s asleep. That is what a healthy heart feels like.'],
        ['r', 'I only wanted more time with her. Can\'t you give her more years, Doctor?'],
        ['h', 'No. No doctor can, and no crystal either.'],
        ['r', 'Twelve years. It\'s not enough.'],
        ['h', 'It never is. So don\'t spend them next to a crystal. Look, she\'s waking up.'],
        ['h', 'And you get hit a lot, Storm Child. You need a doctor. Don\'t argue. I\'m coming along.']],
      orvan: 'My old heart beats at its own speed again. Slow, the way I like it.'
    }
  }
};
