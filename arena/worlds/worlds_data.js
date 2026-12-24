/* ================= Children of the Storm: the worlds around the Storm Planet =================
   Add a world = add one block here + two pictures in worlds/ (p_<id>.webp planet, l_<id>.webp landscape).
   The map gives it a place by itself. Never show the player how many worlds there are (David).
   All names and lines except Frostveil, Emberdeep and Wildheart are PROPOSALS until Jeffrey and David approve. */
window.COTS_WORLD_DATA = {
  /* which worlds are always open for their chapter, and what the others need. [] = every chapter is free to choose.
     ['snowman'] = Frostveil first, ['snowman','magma','druid'] = David's first three in order. */
  order: [],
  /* the world Orvan points at */
  beacon: 'snowman',
  /* planet pictures: [centre x, centre y, radius of the round body] as a part of the picture */
  stormBody: [0.495, 0.600, 0.375],
  /* what Orvan says when you see the map for the first time: the rule of the crystals and the rule of the duel */
  orvan: [
    'Come up here, little spark. It is time you saw it all.',
    'Look what our war has left behind. The crystals fell on every one of those worlds.',
    'Here they made us strong and gave us long lives. Out there they bring trouble, a different one on every world.',
    'Every world has one very big crystal. When it goes out, that world can heal.',
    'You can\'t touch it. But every world has a hero who can. Win their trust, and help them.',
    'Every hero who joins you makes you stronger. And the strongest of you will sit on the empty throne.',
    'And when you meet your cousins: no more war. One duel, one ball at a time. The winner decides.'
  ],
  worlds: [
    { id: 'snowman', name: 'Frostveil', hero: 'Snowman', col: '#6fd0ff', fx: 'snow', body: [0.498, 0.534, 0.340], map: 'crown', arena: 'Shattered Crown',
      trouble: 'The snow no longer stops. Roof by roof, the villages disappear.',
      heroLine: 'Careful, Storm Child. You\'re standing on my neighbour\'s roof.',
      rival: 'Go away! This is the only warm spot on this whole frozen planet!' },
    { id: 'magma', name: 'Emberdeep', hero: 'Magmaniac', col: '#ff8a2a', fx: 'ember', body: [0.499, 0.522, 0.357], map: 'caldera', arena: 'Hungry Caldera',
      trouble: 'The volcano used to sleep at night. Now it never does.',
      heroLine: 'Do you know what time it is? It\'s the middle of the NIGHT!',
      rival: 'A future king needs his crown.' },
    { id: 'druid', name: 'Wildheart', hero: 'Druid', col: '#6fe04a', fx: 'leaf', body: [0.496, 0.528, 0.328], map: 'canopy', arena: 'Spore-Lung Canopy',
      trouble: 'The forest grows a year every night. Every path home is gone.',
      heroLine: 'Yesterday our children went out to pick berries. Now they can\'t find the way back.',
      rival: 'If they find the path, they go home. And then I\'m alone again.' },
    { id: 'ninja', name: 'Nightbloom', hero: 'Ninja', col: '#d65cff', fx: 'firefly', body: [0.499, 0.612, 0.347],
      trouble: 'The bamboo began to glow. A clan that lived unseen can be seen by all.',
      heroLine: 'You can\'t see me. ...You can? That is the problem.',
      rival: 'If you have nothing to hide, you don\'t need the dark.' },
    { id: 'graviton', name: 'Driftstone', hero: 'Graviton', col: '#8a78ff', fx: 'gravity', body: [0.487, 0.503, 0.2857], map: 'orbit', arena: 'Event Horizon',
      trouble: 'Up and down keep trading places. Families tie their houses to the ground.',
      heroLine: 'Please hold on to something. No, not that. That\'s leaving.',
      rival: 'This is an emergency evacuation! Everyone gets a window seat!' },
    { id: 'vampire', name: 'Redmoon', hero: 'Vampira', col: '#ff3b5c', fx: 'bats', body: [0.498, 0.568, 0.3475],
      trouble: 'The red moon no longer sets. The night people have forgotten how to sleep.',
      heroLine: 'Seventeen nights. Do I look patient to you?',
      rival: 'I don\'t want to sleep! When I close my eyes, I see the blast.' },
    { id: 'sniper', name: 'Longwatch', hero: 'Sniper', col: '#b9d24a', fx: 'beam', body: [0.499, 0.583, 0.333],
      trouble: 'Every mountain flashes a rescue signal. Somewhere out there, one of them is real.',
      heroLine: 'Don\'t move. ...Good. You can stand still. Most people can\'t.',
      rival: 'Stay away! Nobody was supposed to find me!' },
    { id: 'gasmask', name: 'Stillwind', hero: 'Gasmask', col: '#c6f03a', fx: 'toxic', body: [0.494, 0.571, 0.3475],
      trouble: 'The crystals stopped the wind. Clean air is left in one last tunnel.',
      heroLine: 'Speak softly, please. Talking costs air.',
      rival: 'There is enough air for forty. Somebody had to choose.' },
    { id: 'doctor', name: 'Pulsehaven', hero: 'Doctor', col: '#ff7f78', fx: 'pulse', body: [0.4985, 0.532, 0.348],
      trouble: 'Every heart now beats in time with the crystals. And the beat is speeding up.',
      heroLine: 'Put your hand on your chest. What do you feel?',
      rival: 'Leave the big crystal alone! My cub needs it!' }
  ]
};
