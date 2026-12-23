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
  worlds: [
    { id: 'snowman', name: 'Frostveil', hero: 'Snowman', col: '#6fd0ff', fx: 'snow', body: [0.498, 0.534, 0.340], map: 'crown', arena: 'Shattered Crown',
      trouble: 'The snow no longer stops. Roof by roof, the villages disappear.',
      heroLine: 'Dig with me, Storm Child. There are still lights under there.',
      rival: 'This village raised me. I will save it alone, with every crystal in it.' },
    { id: 'magma', name: 'Emberdeep', hero: 'Magmaniac', col: '#ff8a2a', fx: 'ember', body: [0.499, 0.522, 0.357], map: 'caldera', arena: 'Hungry Caldera',
      trouble: 'The volcano used to sleep at night. Now it never does.',
      heroLine: 'I miss the quiet. Tell anyone and I melt your boots.',
      rival: 'With this heat I forge a crown that nobody can inherit.' },
    { id: 'druid', name: 'Wildheart', hero: 'Druid', col: '#6fe04a', fx: 'leaf', body: [0.496, 0.528, 0.328], map: 'canopy', arena: 'Spore-Lung Canopy',
      trouble: 'The forest grows a year every night. Every path home is gone.',
      heroLine: 'The little ones went out for berries. That was four nights ago.',
      rival: 'Let it grow. The forest only takes back what we stole.' },
    { id: 'ninja', name: 'Nightbloom', hero: 'Ninja', col: '#d65cff', fx: 'firefly', body: [0.499, 0.612, 0.347],
      trouble: 'The bamboo began to glow. A clan that lived unseen can be seen by all.',
      heroLine: 'You carry light. Walk in front, where I can see you.',
      rival: 'That clan erased my name. Now everyone will learn theirs.' },
    { id: 'graviton', name: 'Driftstone', hero: 'Graviton', col: '#8a78ff', fx: 'gravity', body: [0.487, 0.503, 0.2857], map: 'orbit', arena: 'Event Horizon',
      trouble: 'Up and down keep trading places. Families tie their houses to the ground.',
      heroLine: 'Hold on to something. No. Not that.',
      rival: 'No Emperor can rule a place that falls into the sky.' },
    { id: 'vampire', name: 'Redmoon', hero: 'Vampira', col: '#ff3b5c', fx: 'bats', body: [0.498, 0.568, 0.3475],
      trouble: 'The red moon no longer sets. The night people have forgotten how to sleep.',
      heroLine: 'Seventeen nights awake. Do I look patient to you?',
      rival: 'I failed someone once. Under this moon I can bring them back.' },
    { id: 'sniper', name: 'Longwatch', hero: 'Sniper', col: '#b9d24a', fx: 'beam', body: [0.499, 0.583, 0.333],
      trouble: 'Every mountain flashes a rescue signal. Somewhere out there, one of them is real.',
      heroLine: 'I can hit anything. I just no longer know what is true.',
      rival: 'They say my father left his post. One of those lights is his.' },
    { id: 'gasmask', name: 'Stillwind', hero: 'Gasmask', col: '#c6f03a', fx: 'toxic', body: [0.494, 0.571, 0.3475],
      trouble: 'The crystals stopped the wind. Clean air is left in one last tunnel.',
      heroLine: 'Breathe slowly. We share what is left.',
      rival: 'There is not enough air for everyone. Somebody has to choose.' },
    { id: 'doctor', name: 'Pulsehaven', hero: 'Doctor', col: '#ff7f78', fx: 'pulse', body: [0.4985, 0.532, 0.348],
      trouble: 'Every heart now beats in time with the crystals. And the beat is speeding up.',
      heroLine: 'Hand on your chest. Feel that? That is not you.',
      rival: 'We outlive everyone we love. I came here to learn how to stop.' }
  ]
};
