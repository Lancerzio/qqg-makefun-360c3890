// The ordinary encounters and the final guardian. Each option names the gear or supplies it
// spends and the price it risks; the world resolves the choice, this file only describes it.

export const ENCOUNTERS = {
  lynx: {
    title: 'A ridge lynx blocks the switchback',
    body: 'It is hungry, not cruel. The ledge is narrow and your pack is heavy. The lynx watches your hands, not your face.',
    options: [
      { label: 'Toss dried meat', hint: 'Spend 1 supply - safe', requires: 'supplies', cost: 1, text: 'The lynx takes the meat and slips into the pines. You keep the high ground.' },
      { label: 'Anchor the rope and climb around', hint: 'Rope - safe', requires: 'rope', text: 'You loop the rope around a pine and swing past the ledge. The lynx does not follow.' },
      { label: 'Shout and charge past', hint: 'Risk 2 HP', risk: 2, text: 'You shout and charge. The lynx swipes once, then loses its nerve.' },
    ],
  },
  bear: {
    title: 'A cave bear guards the hollow',
    body: 'It has been here longer than the survey. The hollow is the only way down, and the bear has not decided what you are.',
    options: [
      { label: 'Show the bone charm', hint: 'Charm - safe', requires: 'charm', text: 'The charm clicks against your belt. The bear huffs, turns, and gives you the hollow.' },
      { label: 'Hold the axe and back away', hint: 'Axe - risk 1 HP', requires: 'axe', risk: 1, text: 'You keep the axe between you and the bear. It lets you pass, but not without a rake of its claws.' },
      { label: 'Run for the far side', hint: 'Risk 3 HP', risk: 3, text: 'You run. The bear is faster than it looks, but the hollow opens and you tumble free.' },
    ],
  },
  toll: {
    title: 'A toll camp bars the old survey',
    body: 'Three surveyors turned bandits. They want supplies, not blood, but the road is narrow and their fire is bright.',
    options: [
      { label: 'Pay the toll', hint: 'Spend 2 supplies - safe', requires: 'supplies', cost: 2, text: 'You leave two bundles by the fire. They wave you through without a word.' },
      { label: 'Show the bone charm', hint: 'Charm - safe', requires: 'charm', text: 'The charm is a surveyor\'s mark. They step aside, suddenly busy with their boots.' },
      { label: 'Refuse and push through', hint: 'Risk 2 HP', risk: 2, text: 'You refuse. A scuffle costs you a cut lip, but the camp lets you go.' },
    ],
  },
  bridge: {
    title: 'The highroad bridge has lost its middle',
    body: 'The gap is wide, the drop is longer, and the old rope posts are still standing on both sides.',
    options: [
      { label: 'Rig the rope bridge', hint: 'Rope - safe', requires: 'rope', text: 'You string the rope between the posts and cross with your eyes on the far side.' },
      { label: 'Leap the gap', hint: 'Risk 2 HP', risk: 2, text: 'You leap. Your hands catch the far lip and you haul yourself over, breathing hard.' },
      { label: 'Climb down and ford', hint: 'Risk 1 HP', risk: 1, text: 'You climb down to the stream and wade across. Cold, but whole.' },
    ],
  },
  hollow: {
    title: 'Something moves in Owl Hollow',
    body: 'A pair of owls watches from the pines. Below them, a shape is working at the old survey cache.',
    options: [
      { label: 'Call out and show the charm', hint: 'Charm - safe', requires: 'charm', text: 'The shape answers the charm\'s click. It is a lost surveyor, and he points you toward the Snowfield.' },
      { label: 'Drop the axe and approach', hint: 'Axe - risk 1 HP', requires: 'axe', risk: 1, text: 'You set the axe down and approach. The shape bolts, but leaves a cut on your arm.' },
      { label: 'Circle wide through the pines', hint: 'Risk 2 HP', risk: 2, text: 'You circle wide. The pines scratch, but nothing follows.' },
    ],
  },
  wraith: {
    title: 'A frost wraith drinks the lantern light',
    body: 'It has no face, only a cold that pulls at your breath. The summit is just beyond it.',
    options: [
      { label: 'Raise the storm lantern', hint: 'Lantern - safe', requires: 'lantern', text: 'The lantern flares. The wraith recoils from the light and thins into the snow.' },
      { label: 'Strike with the climbing axe', hint: 'Axe - risk 2 HP', requires: 'axe', risk: 2, text: 'The axe bites something solid. The wraith screams and scatters, but the cold takes its price.' },
      { label: 'Run through the cold', hint: 'Risk 3 HP', risk: 3, text: 'You run. The cold takes your breath, but the summit opens ahead.' },
    ],
  },
};

export const BEAST_OPTIONS = [
  { label: 'Hold the lantern high', hint: 'Lantern - safe', requires: 'lantern', text: 'The beast shields its eyes. You drive it off the summit with the light alone.' },
  { label: 'Meet it with the axe', hint: 'Axe - risk 2 HP', requires: 'axe', risk: 2, text: 'You meet the beast with the axe. It is a long, ugly minute, but the summit is yours.' },
  { label: 'Use the rope as a snare', hint: 'Rope - risk 1 HP', requires: 'rope', risk: 1, text: 'You rig the rope across the lair mouth. The beast trips, and you send it running.' },
];

export function getEncounter(id) {
  if (id === 'beast') {
    return {
      title: 'The Beast of the Summit',
      body: 'It is the shape the mountain sends when it does not want to be climbed. The summit is behind it, and the way home is behind you.',
      options: BEAST_OPTIONS,
    };
  }
  return ENCOUNTERS[id];
}
