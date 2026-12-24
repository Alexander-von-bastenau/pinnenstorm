/* ================= Children of the Storm: the story of every world (24-12) =================
   One block per world. Written by Claude with ChatGPT, Gemini and Grok on top of David's lore; every line is a
   PROPOSAL until Jeffrey and David say yes. Change a line here and it changes in the game, nothing else to touch.

   David's rules that every story follows:
   - Step 1 duel the hero, 2 his ball power, 3 his map power, 4 his Ultimate, 5 together against another Storm Child.
     Win step 5 and the hero stays with you.
   - The crystals cause the trouble. Another Storm Child makes it worse, for a reason you can understand.
   - The player can be any Storm Child: never "the chosen one". Never say how many worlds there are.
   - Magmaniac walks through ice and vines, so he turns up in the stories of Snowman and Druid.

   Who speaks: h = the hero, r = the rival, y = you. The rival is one of the fixed rivals of Battle (rivals/rivals_data.js, same portrait):
   his name comes from there, so you meet the same Storm Child again later. {r} in a goal is replaced by that name.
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
      arrive: [['h', 'They say your kind are gods. Can gods dig?'], ['y', 'There are lights under the snow!'], ['h', 'My whole village. Show me your aim. No broken windows.']],
      after: [['h', 'Not one window broken. You\'ll do.'], ['y', 'Can I turn you into a ball?'], ['h', 'I\'m already three. Which one do you want?']],
      levels: [
        { kind: 'hero', name: 'No Broken Windows', goal: 'Duel with Snowman. Win his trust.', board: 'snowman_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'ice', name: 'The Road Home', goal: 'Light {n} windows with the Ice Road.', unit: 'windows', need: 5, balls: 5, board: 'snowman_a',
          say: [['h', 'I leave a road of ice behind me. Roll me past their windows.']] },
        { kind: 'freeze', name: 'Hold the Mountain', goal: 'Freeze {n} crystals with Snowblast.', unit: 'frozen', need: 7, balls: 5, board: 'snowman_b',
          say: [['h', 'The mountain is coming down! Hit a snow pile. Freeze it!']] },
        { kind: 'iceage', name: 'One Big Wall', goal: 'Freeze {n} crystals in one Ultimate.', unit: 'frozen', one: 1, need: 9, balls: 3, board: 'snowman_b',
          say: [['h', 'This snow smells of smoke. Who makes a fire up there?'], ['h', 'First a wall. A big one, for the whole valley.']] },
        { kind: 'rival', name: 'The Boy Who Hates the Cold', goal: 'Beat {r} with Snowman.', board: 'crown', hp: 80000, k: 0.85, cpu: 'normal',
          say: [['r', 'I\'ll burn this ice until I can feel my toes!'], ['h', 'The crystals turn your smoke into snow. You\'re burying them!'], ['r', 'I don\'t care! I\'m COLD!'], ['h', 'He throws Magmaniac\'s fire. My ice won\'t stop it. Your aim will.']] }
      ],
      end: [['r', 'It stopped snowing. I\'m still cold.'], ['h', 'Here. My best scarf. You only had to ask.'], ['r', 'Nobody ever gave me a scarf.'], ['h', 'They have light again. So, Storm Child. Where do we dig next?']],
      orvan: 'Snow on my step this morning. He waves a lot, your friend.'
    },
    magma: {
      title: 'Quiet Hours',
      rival: { id: 'crown', name: 'Haldo', title: 'Broken Crown', team: ['snowman', 'druid', 'snowman'] },
      arrive: [['h', 'I miss the quiet. Tell anyone and I melt your boots.'], ['y', 'The crystals keep your volcano awake.'], ['h', 'And the volcano keeps ME awake. Fight me. Maybe I\'ll get tired.']],
      after: [['h', 'Still awake. But that was almost fun.'], ['y', 'I need you to be a ball.'], ['h', 'Fine. But if I see water, I jump out.']],
      levels: [
        { kind: 'hero', name: 'Tire Him Out', goal: 'Duel with Magmaniac. Win his trust.', board: 'magma_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'door', name: 'My Own Front Door', goal: 'Melt {n} blocks of ice and vine.', unit: 'melted', need: 7, balls: 5, board: 'magma_a',
          say: [['h', 'Somebody blocked my front door. With ice. And vines.'], ['h', 'Ice and vines. For ME. Watch this.']] },
        { kind: 'burn', name: 'Burn the Ladders', goal: 'Burn {n} crystals away for good.', unit: 'burned', need: 11, balls: 4, board: 'magma_b',
          say: [['h', 'He has ladders down there. Hit a lava pit. Burn them.']] },
        { kind: 'hot', name: 'Too Hot to Hold', goal: 'Leave {n} crystals red hot in one Ultimate.', unit: 'red hot', one: 1, need: 8, balls: 3, board: 'magma_b',
          say: [['h', 'Make everything red hot. Let\'s see him hold his hammer now.']] },
        { kind: 'rival', name: 'A Crown That Never Breaks', goal: 'Beat {r} with Magmaniac.', board: 'caldera', hp: 80000, k: 0.85, cpu: 'normal',
          say: [['r', 'My crown broke in the blast. This fire will make a new one!'], ['h', 'You keep a volcano awake. For a HAT?'], ['r', 'Nobody follows a broken crown! The crystals stay!']] }
      ],
      end: [['h', 'Listen.'], ['y', 'I don\'t hear anything.'], ['h', 'I know. Beautiful.'], ['r', 'And my crown?'], ['h', 'Shhh.'], ['h', 'Hm. Too quiet to sleep. I\'m coming with you. Tell anyone and I melt your boots.']],
      orvan: 'Quieter out there. Somebody finally let that volcano sleep.'
    },
    druid: {
      title: 'Every Path Home',
      rival: { id: 'wild', name: 'Hirvo', title: 'Antler Wildling', team: ['druid', 'vampire', 'ninja'] },
      arrive: [['h', 'The little ones went out for berries. That was four nights ago.'], ['y', 'I\'ll find them.'], ['h', 'Careful where you aim. They could be behind any branch.']],
      after: [['h', 'The forest hasn\'t eaten you. It likes you.'], ['h', 'And now you want me small and round.'], ['y', 'How did you know?'], ['h', 'I was a seed for a hundred years. I miss it.']],
      levels: [
        { kind: 'hero', name: 'Ask the Forest', goal: 'Duel with Druid. Win his trust.', board: 'druid_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'berry', name: 'The Berry Trail', goal: 'Collect {n} berries. Spring throws you up.', unit: 'berries', need: 7, balls: 4, board: 'druid_a',
          say: [['h', 'Look, berries! They dropped them. The trail goes up. Let me bounce.']] },
        { kind: 'vine', name: 'A Bridge of Vines', goal: 'Hit a flower and tie {n} crystals together.', unit: 'tied', need: 12, balls: 4, board: 'druid_b',
          say: [['h', 'No path. And somebody took the signposts. Hit my flower, tie a bridge.'], ['h', 'Vines stop everyone. Except Magmaniac. He burns everything he helps.']] },
        { kind: 'all', name: 'Up to the Treetops', goal: 'Hit {n} crystals in one Ultimate.', unit: 'crystals', one: 1, need: 25, balls: 3, board: 'druid_a',
          say: [['y', 'I hear laughing. Up there!'], ['h', 'Then the old roots will throw us up.']] },
        { kind: 'rival', name: 'The Boy Who Stayed Behind', goal: 'Beat {r} with Druid.', board: 'canopy', hp: 80000, k: 0.85, cpu: 'normal',
          say: [['r', 'They\'re safe here! I built them a treehouse!'], ['h', 'And who took the signposts?'], ['r', 'If they find the way, they go home. Everybody goes home. Except me.']] }
      ],
      end: [['h', 'They can visit you tomorrow.'], ['r', 'Really? Even for breakfast?'], ['h', 'Especially for breakfast.'], ['h', 'Every child is home. And seeds have to travel. Take me along.']],
      orvan: 'A seed landed in my garden. I had no garden. I do now.'
    },
    ninja: {
      title: 'You Saw Nothing',
      rival: { id: 'priest', name: 'Celuna', title: 'Storm Priestess', team: ['sniper', 'doctor', 'sniper'] },
      arrive: [['h', 'I am hiding.'], ['y', 'I can see you.'], ['h', 'Everybody can. The crystals made the bamboo glow.'], ['h', 'Fight me. Quietly.']],
      after: [['h', 'You are loud. But you hit things.'], ['y', 'You\'d have to be a ball.'], ['h', 'Small. Black. Tell nobody.']],
      levels: [
        { kind: 'hero', name: 'Quietly', goal: 'Duel with Ninja. Win his trust.', board: 'ninja_a', hp: 54000, k: 0.68, cpu: 'rookie' },
        { kind: 'lantern', name: 'Lights Out', goal: 'Put out {n} lanterns. Your blades cut wide.', unit: 'lanterns', need: 7, balls: 4, board: 'ninja_a',
          say: [['h', 'Somebody hung lanterns in every dark corner. Cut them down.']] },
        { kind: 'clone', name: 'One Goes Left', goal: 'Let your shadow hit {n} crystals.', unit: 'shadow hits', need: 9, balls: 4, board: 'ninja_b',
          say: [['h', 'Hit the dummy. My shadow goes left. I go right.']] },
        { kind: 'swap', name: 'Be Where You Were', goal: 'Tap while you fall. Hit {n} crystals after the swap.', unit: 'after the swap', one: 1, need: 5, balls: 3, board: 'ninja_b',
          say: [['h', 'I cut the lanterns down. By morning they burned again. Somebody likes us bright.'], ['h', 'Tap, and I am gone. Then I am back where I was.']] },
        { kind: 'rival', name: 'Nothing to Hide', goal: 'Beat {r} with Ninja.', board: 'ninja_a', hp: 90000, k: 1.35, cpu: 'normal',
          say: [['r', 'No more hiding! The war started with whispers in the dark.'], ['h', 'We only whisper because the children are asleep.'], ['r', 'Then you have nothing to hide. The light stays on!']] }
      ],
      end: [['r', 'It\'s dark. Where did everybody go?'], ['h', 'Don\'t laugh. She is standing on my uncle.'], ['y', 'Ninja? Where are you?'], ['h', 'Behind you. From now on, always.']],
      orvan: 'Someone was here last night. I know, because nothing moved.'
    },
    graviton: {
      title: 'Please Remain Seated',
      rival: { id: 'astro', name: 'Ulo', title: 'Astronaut', team: ['graviton', 'magma', 'graviton'] },
      arrive: [['h', 'Hold on to something. No. Not that.'], ['y', 'Was that a house?'], ['h', 'Mrs. Umber\'s. She always waves.'], ['h', 'The crystals can\'t decide where down is. Can you still aim?']],
      after: [['h', 'You didn\'t scream. Everybody screams.'], ['y', 'I\'d turn you into a ball.'], ['h', 'At last. A ball is never upside down.']],
      levels: [
        { kind: 'hero', name: 'Which Way Is Down?', goal: 'Duel with Graviton. Win his trust.', board: 'graviton_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'fast', name: 'Catch That Kitchen', goal: 'Get fast, then hit {n} crystals at high speed.', unit: 'fast hits', need: 9, balls: 4, board: 'graviton_a',
          say: [['h', 'Every few crystals I get faster. Catch that kitchen!']] },
        { kind: 'house', name: 'Falling Up', goal: 'Fetch {n} houses while you fall up.', unit: 'houses', need: 4, balls: 5, board: 'graviton_b',
          say: [['h', 'Touch a gravity well. Down becomes up. Grab those houses.']] },
        { kind: 'zone', name: 'One Floor That Stays', goal: 'Hit {n} crystals inside the Gravity Zone.', unit: 'in the zone', one: 1, need: 10, balls: 3, board: 'graviton_a',
          say: [['h', 'Strange. The houses all float the same way. Like dogs on a leash.'], ['h', 'Give me one floor that stays a floor.']] },
        { kind: 'rival', name: 'Everyone Gets a Window Seat', goal: 'Beat {r} with Graviton.', board: 'orbit', hp: 80000, k: 0.85, cpu: 'normal',
          say: [['h', 'You tied the whole village to your rocket.'], ['r', 'Emergency evacuation! Everyone gets a window seat!'], ['h', 'Your ropes are pulling them off the ground!'], ['r', 'Exactly! Ten! Nine! Eight!']] }
      ],
      end: [['r', 'I only wanted to save them.'], ['h', 'Then hold them down. Is that thing heavy?'], ['r', 'My rocket? Very.'], ['h', 'Good anchor.'], ['h', 'I\'m coming with you, Storm Child. Someone must know where down is.']],
      orvan: 'My kettle stayed on the stove today. Thank you.'
    },
    vampire: {
      title: 'Seventeen Nights',
      rival: { id: 'witch', name: 'Virela', title: 'Crystal Witch', team: ['ninja', 'gasmask', 'vampire'] },
      arrive: [['h', 'The moon won\'t set. Seventeen nights. Do I look patient to you?'], ['y', 'You look tired.'], ['h', 'Brave. Or stupid. Let\'s find out.']],
      after: [['h', 'Brave, then.'], ['h', 'And now you want to roll me. I\'ve heard about your kind.'], ['y', 'Only if you like.'], ['h', 'If I get dizzy, I bite.']],
      levels: [
        { kind: 'hero', name: 'Do I Look Patient?', goal: 'Duel with Vampira. Win her trust.', board: 'vampire_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'drain', name: 'A Sip of Strength', goal: 'Win back {n} health with Blood Drain.', unit: 'health', need: 9000, balls: 5, board: 'vampire_a',
          say: [['h', 'A sip of strength from every crystal. Don\'t be shy.']] },
        { kind: 'wings', name: 'Borrowed Wings', goal: 'Hit {n} crystals with bat wings.', unit: 'with wings', need: 11, balls: 4, board: 'vampire_b',
          say: [['h', 'My bats can\'t sleep either. Catch one. Borrow its wings.']] },
        { kind: 'all', name: 'My Kind of Moon', goal: 'Hit {n} crystals under one Blood Moon.', unit: 'crystals', one: 1, need: 14, balls: 3, board: 'vampire_a',
          say: [['h', 'Somebody sings up there. Every night. To stay awake.'], ['h', 'If that moon won\'t go down, it can work for me.']] },
        { kind: 'rival', name: 'The Girl Who Holds the Moon', goal: 'Beat {r} with Vampira.', board: 'vampire_b', hp: 80000, k: 0.78, cpu: 'normal',
          say: [['r', 'Don\'t touch the crystals! They hold the moon up!'], ['h', 'We know. Some of us would like to sleep.'], ['r', 'I can\'t sleep! When I close my eyes, I see the blast.']] }
      ],
      end: [['r', 'What if it comes back?'], ['h', 'Then you wake up, and my bats are right here.'], ['r', 'They\'re fluffy.'], ['h', 'Never tell them that.'], ['h', 'I\'m coming with you. Wake me when there is someone to bite.']],
      orvan: 'The moon went down. Did you hear it? No. That was the point.'
    },
    sniper: {
      title: 'The One True Light',
      rival: { id: 'shadow', name: 'Corin', title: 'Shadow Twin', team: ['ninja', 'graviton', 'ninja'] },
      arrive: [['h', 'Five hundred lights. All calling for help.'], ['y', 'Which one is real?'], ['h', 'One of them. The crystals copied it everywhere.'], ['h', 'Show me you look before you shoot.']],
      after: [['h', 'You looked. Most don\'t.'], ['y', 'You\'d be the ball.'], ['h', 'So I\'m the bullet. Finally.']],
      levels: [
        { kind: 'hero', name: 'Look Before You Shoot', goal: 'Duel with Sniper. Win his trust.', board: 'sniper_a', hp: 60000, k: 0.92, cpu: 'rookie' },
        { kind: 'light', name: 'Far Sight', goal: 'Put out {n} false lights. Follow the long line.', unit: 'lights', need: 6, balls: 4, board: 'sniper_a',
          say: [['h', 'The nearest light is always a copy. Follow my line. Look further.']] },
        { kind: 'kta', name: 'The Low Lights', goal: 'Hit a target, then {n} crystals in the last rows.', unit: 'low lights', need: 8, balls: 5, board: 'sniper_b',
          say: [['h', 'The low ones blink all at once. No hand does that. Take them out.']] },
        { kind: 'shot', name: 'One Bullet', goal: 'Hit {n} crystals with one Headshot.', unit: 'in one bullet', one: 1, need: 10, balls: 3, board: 'sniper_b',
          say: [['h', 'One shot, and the wind takes the rest. See who is left.']] },
        { kind: 'rival', name: 'The One Who Called', goal: 'Beat {r} with Sniper.', board: 'sniper_a', hp: 70000, k: 0.67, cpu: 'normal',
          say: [['h', 'That one shakes. Somebody is holding it.'], ['r', 'Go away! Nobody was supposed to find me!'], ['y', 'You called for help.'], ['r', 'I did! But who comes? Another Storm Child! We all fought!']] }
      ],
      end: [['y', 'I came because you called.'], ['r', 'My foot is stuck. Since the first night.'], ['h', 'Give me your hand. Don\'t look down.'], ['r', 'You\'re not angry about the lights?'], ['h', 'Angry? Best hide and seek I ever played.'], ['h', 'There are more real lights out there. I\'m coming with you.']],
      orvan: 'One light less out there. The right one, I hope.'
    },
    gasmask: {
      title: 'Room for Everyone',
      rival: { id: 'knight', name: 'Hedra', title: 'Storm Knight', team: ['snowman', 'druid', 'doctor'] },
      arrive: [['h', 'Breathe slowly. We share what is left.'], ['y', 'How much is left?'], ['h', 'Not enough to talk. Show me you don\'t waste a shot.']],
      after: [['h', 'No shot wasted. Come in. Close the door.'], ['y', 'Ready to roll?'], ['h', 'The mask stays on.']],
      levels: [
        { kind: 'hero', name: 'Short Breaths', goal: 'Duel with Gasmask. Win his trust.', board: 'gasmask_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'cloud', name: 'Drag It Out', goal: 'Drag {n} poison clouds away.', unit: 'clouds', need: 7, balls: 5, board: 'gasmask_a',
          say: [['h', 'Bad air sticks to me. Roll me past their doors. It follows me out.']] },
        { kind: 'tunnel', name: 'The Old Tunnel', goal: 'Hit {n} crystals after riding the tunnel.', unit: 'after the tunnel', need: 11, balls: 4, board: 'gasmask_b',
          say: [['h', 'In below, out above. Our grandmothers dug this tunnel by hand.']] },
        { kind: 'tox', name: 'Let Go of the Wind', goal: 'Poison {n} crystals in one Ultimate.', unit: 'poisoned', one: 1, need: 10, balls: 3, board: 'gasmask_a',
          say: [['h', 'A list hangs at the gate now. Forty names. We are ninety.'], ['h', 'Poison those crystals. Then they let go of the wind.']] },
        { kind: 'rival', name: 'Nobody Passes My Gate', goal: 'Beat {r} with Gasmask.', board: 'gasmask_b', hp: 90000, k: 1.0, cpu: 'normal',
          say: [['r', 'Open this gate and the last air is gone.'], ['h', 'Keep it shut and the wind never comes back.'], ['r', 'There is air for forty. Somebody had to choose.'], ['h', 'Where is your name?'], ['r', 'Not on the list.']] }
      ],
      end: [['h', 'Hear that? The mill is turning.'], ['r', 'How many may go through?'], ['h', 'Everyone. You first.'], ['r', 'It smells of grass.'], ['h', 'I\'m coming with you. And no. The mask stays on.']],
      orvan: 'I smelled grass today. Up here. Imagine.'
    },
    doctor: {
      title: 'One Small Heart',
      rival: { id: 'rider', name: 'Boro', title: 'Beast Rider', team: ['vampire', 'doctor', 'druid'] },
      arrive: [['h', 'Hand on your chest. Feel that? That is not you.'], ['y', 'It\'s getting faster.'], ['h', 'Everyone\'s is. The crystals set the beat.'], ['h', 'But first I examine you. Hold still. Or don\'t.']],
      after: [['h', 'Healthy. Stubborn. A bit of a show-off.'], ['y', 'I\'ll have to make you round.'], ['h', 'Side effects may include rolling.']],
      levels: [
        { kind: 'hero', name: 'First, an Examination', goal: 'Duel with Doctor. Win his trust.', board: 'doctor_a', hp: 60000, k: 0.8, cpu: 'rookie' },
        { kind: 'heart', name: 'The Smallest Hearts', goal: 'Calm {n} racing hearts.', unit: 'hearts', need: 6, balls: 4, board: 'doctor_a',
          say: [['h', 'Every crystal gives a little back. Start with the smallest hearts.']] },
        { kind: 'pill', name: 'House Calls', goal: 'Collect {n} pills.', unit: 'pills', need: 4, balls: 5, board: 'doctor_b',
          say: [['h', 'My pills rolled all over town. Collect them. Yes, the pink one too.']] },
        { kind: 'heal', name: 'Give Them Quiet', goal: 'Heal {n} in one Ultimate.', unit: 'healed', one: 1, need: 10000, balls: 3, board: 'doctor_a',
          say: [['h', 'The fastest heart in town is very small. And it purrs.'], ['h', 'One big shot. Let\'s slow those little hearts down.']] },
        { kind: 'rival', name: 'The Boy and His Cub', goal: 'Beat {r} with Doctor.', board: 'doctor_b', hp: 80000, k: 0.85, cpu: 'normal',
          say: [['r', 'Leave the crystals! While they beat, her heart can\'t stop!'], ['h', 'Listen to it. It\'s racing. She can\'t even nap.'], ['r', 'I\'ll live thousands of years. She gets twelve!']] }
      ],
      end: [['r', 'Is she...'], ['h', 'Asleep. Snoring, actually.'], ['r', 'Can you give her more time?'], ['h', 'No. But when she wakes up, go and play.'], ['h', 'And you, Storm Child. You get hit a lot. I\'d better come along.']],
      orvan: 'My old heart skipped a beat. Its own beat, for once. Good.'
    }
  }
};
