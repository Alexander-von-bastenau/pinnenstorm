/* ================= Children of the Storm: the worlds around the Storm Planet =================
   Add a world = add one block here + two pictures in worlds/ (p_<id>.webp planet, l_<id>.webp landscape).
   The map gives it a place by itself. Never show the player how many worlds there are (David).
   All names and lines except Frostveil, Emberdeep and Wildheart are PROPOSALS until Jeffrey and David approve. */
window.COTS_WORLD_DATA = {
  /* (old switch, the real one is `order` in stories_data.js) which worlds are always open for their chapter, and what the others need. [] = every chapter is free to choose.
     ['snowman'] = Frostveil first, ['snowman','magma','druid'] = David's first three in order. */
  order: [],
  /* the world with the golden rings: the one you are busy with (stories.js fills it in) */
  beacon: '',
  /* planet pictures: [centre x, centre y, radius of the round body] as a part of the picture */
  stormBody: [0.495, 0.600, 0.375],
  /* what Orvan says when you see the map for the first time: the rule of the crystals and the rule of the duel */
  orvan: [
    'Come up here. It is time you saw it all.',
    'This is what the war for the throne has left behind. The crystals fell on every one of those worlds.',
    'Here they made us strong and gave us long lives. Out there they bring trouble, a different one on every world.',
    'Every world has one very big crystal. When it goes out, that world can heal.',
    'You can\'t touch it. But every world has a hero who can. Win their trust, and help them.',
    'Every hero who joins you makes you stronger. And the strongest of you will take the empty throne.',
    'Where you begin is up to you. All of them need somebody.',
    'And when you meet your cousins there: no more war. One duel, one ball at a time. The winner decides.'
  ],
  /* spot = [latitude, longitude] of the landing place on the globe (radians), from tools/globes/spots.py */
  worlds: [
    { id: 'snowman', name: 'Frostveil', hero: 'Snowman', col: '#6fd0ff', fx: 'snow', spot: [0.21322, 0.58445], body: [0.498, 0.534, 0.340], air: [1.0, 1.06, 1.22, 0.40], map: 'crown', arena: 'Shattered Crown',
      trouble: 'The snow no longer stops. Roof by roof, the villages disappear.',
      heroLine: 'Careful, Storm Child. You are standing on a roof.',
      rival: 'That is close enough. This fire is mine.' },
    { id: 'magma', name: 'Emberdeep', hero: 'Magmaniac', col: '#ff8a2a', fx: 'ember', spot: [0.12118, 1.62449], body: [0.499, 0.522, 0.357], air: [0.44, 0.31, 0.36, 0.40], map: 'caldera', arena: 'Hungry Caldera',
      trouble: 'The volcano never sleeps any more, and the mountain is starting to crack.',
      heroLine: 'Who\'s there? Do you know what time it is?',
      rival: 'Nobody follows a king with a broken crown.' },
    { id: 'druid', name: 'Wildheart', hero: 'Druid', col: '#6fe04a', fx: 'leaf', spot: [-0.21322, 0.76239], body: [0.496, 0.528, 0.328], air: [1.02, 1.02, 1.08, 0.50], map: 'canopy', arena: 'Spore-Lung Canopy',
      trouble: 'The forest grows a year every night. Every path home is gone.',
      heroLine: 'Three days ago our children went out to pick berries. They haven\'t come back.',
      rival: 'Not one step closer. They are safe here, with me.' },
    { id: 'ninja', name: 'Nightbloom', hero: 'Ninja', col: '#d65cff', fx: 'firefly', spot: [0.13039, 2.74122], body: [0.499, 0.612, 0.347], air: [0.66, 0.44, 1.0, 0.38],
      trouble: 'The bamboo began to glow. A clan that lived unseen can be seen by all.',
      heroLine: 'You can\'t see me. ...You can? That is the problem.',
      rival: 'If you have nothing to hide, why are you so afraid of the light?' },
    { id: 'graviton', name: 'Driftstone', hero: 'Graviton', col: '#8a78ff', fx: 'gravity', spot: [-0.29913, 0.19175], body: [0.487, 0.503, 0.2857], air: [0.80, 0.76, 1.2, 0.34], map: 'orbit', arena: 'Event Horizon',
      trouble: 'Up and down keep trading places. Families tie their houses to the ground.',
      heroLine: 'Please hold on to something. Not that. That\'s leaving.',
      rival: 'I know what a planet sounds like before it breaks.' },
    { id: 'vampire', name: 'Redmoon', hero: 'Vampira', col: '#ff3b5c', fx: 'bats', spot: [0.12425, 1.21031], body: [0.498, 0.568, 0.3475], air: [0.80, 0.30, 0.38, 0.36],
      trouble: 'The red moon no longer sets. The night people have forgotten how to sleep.',
      heroLine: 'Seventeen nights. Do I look patient to you?',
      rival: 'I have kept that light on for seventeen nights. Alone.' },
    { id: 'sniper', name: 'Longwatch', hero: 'Sniper', col: '#b9d24a', fx: 'beam', spot: [0.0046, -0.33287], body: [0.499, 0.583, 0.333], air: [1.05, 0.98, 0.86, 0.42],
      trouble: 'Every mountain flashes a rescue signal. Somewhere out there, one of them is real.',
      heroLine: 'Don\'t move. ...Good. You can stand still. Most people can\'t.',
      rival: 'Stop there. Nobody was supposed to find me.' },
    { id: 'gasmask', name: 'Stillwind', hero: 'Gasmask', col: '#c6f03a', fx: 'toxic', spot: [0.18868, 2.50806], body: [0.494, 0.571, 0.3475], air: [0.80, 0.90, 0.30, 0.58],
      trouble: 'The crystals stopped the wind. Clean air is left in one last tunnel.',
      heroLine: 'Speak softly. Talking costs air.',
      rival: 'There is enough air for forty. Somebody had to choose.' },
    { id: 'doctor', name: 'Pulsehaven', hero: 'Doctor', col: '#ff7f78', fx: 'pulse', spot: [0.07517, 0.25004], body: [0.4985, 0.532, 0.348], air: [1.12, 0.96, 1.0, 0.42],
      trouble: 'Every heart now beats in time with the crystals. And the beat is speeding up.',
      heroLine: 'Put your hand on your chest. What do you feel?',
      rival: 'Leave the big crystal alone. She needs it.' }
  ]
};
