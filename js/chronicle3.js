'use strict';
// ---------- THE CHRONICLE, THIRD BOOK: the Queen of Lycoris, and the last watch against Vael. 12 more leaves (96 in all) and FINALE, the script of the ending for the fight and cutscene threads. ----------
// Story fixed by Max (2026-12-24): the Lycoris Queen was cursed by the Devil, broke the curse and made her own kingdom. Beaten by Auren, she tells her the whole story;
// Auren understands and wants to beat the Devil with her. In her final form she and Auren fight him together; Auren heals her. The Devil is vast, only his head can be struck.
// After phases 1, 2 and 3 they merge into one single attack. The dead civilisation you fought becomes empty. After the 310 arena is cleared: a glimpse of a new map (a later update).

CHAPTERS.push(
  ['The Queen of Lycoris', 'Her name was Ilvane. She was the Watchman\'s first lamplighter, the one who kept his lights in the stars. On the Night of Spears, when he tore out his last eye to bind a dying child with it, the pain of it became a second curse, and it fell on the one nearest: she was bound to the Wall of Farewells, to sit with the dead and never leave them. She was cursed to be a gaoler. She chose to be a gardener. The curse has no power over a thing that is done with love, so it broke, and in its place she made a kingdom of flowers.'],
  ['The Last Watch', 'The Queen of Lycoris told Auren everything, and Auren, who had spent three hundred years not knowing, understood in a single breath. He had cursed them both on the same night. They would go down to the one who had hung the eye on her, with two sets of wings and one scythe, and put an end to him. It was a very long fight. The walls ran red with it. The dead who had been dreaming were, at last, allowed to leave. What remained was only what had been left behind: empty rooms, and a door in the east, ajar.'],
);

const LV3 = [
  // XV  the queen of lycoris
  [14, ['xy11', 'xy18', 'xy3'], 'ch14a', 'Ilvane, Lamplighter', '"She lit the stars each dusk for him, one by one, standing on the rim of the sky with a long taper, and put them out each dawn, so that he could see the dark was dark. He called her his little keeper of light. She called him Vael, which nobody else had been allowed to do."'],
  [14, ['xy7', 'xy15', 'xy22'], 'ch14b', 'The Curse Was Not a Cruelty', '"He cursed the girl on purpose, with the blood of an army still on his hands. He did not even notice he had cursed me. When he tore out his eye to give to her, the pain had nowhere to go, and went to the nearest thing. It said: STAY. It said: SIT WITH THE DEAD AND NEVER LEAVE THEM. It was not a punishment. It was a hand closing, in the dark, on whoever was near, because that is what a hand does when it hurts."'],
  [14, ['xy13', 'xy20', 'xy5'], 'ch14c', 'The Day the Curse Went Soft', '"She sat three hundred years in the Wall of Farewells, sworn to a thing she did not choose. Then, on an ordinary evening, she picked a lycoris and put it in the hair of a corpse. It was a gift. It was not an obligation. And the curse, which was only ever a hand in the dark, found there was nothing left to hold."'],
  [14, ['xy1', 'xy9', 'xy24'], 'ch14d', 'The Kingdom Without a King', '"The roots ran out under the stones and the flowers came up on every grave and she called it LYCORIS, which means only: the one who stands at the edge. Nobody ruled. She sat in the middle and kept them company. This is called a kingdom, if you like. She never claimed the word."'],
  [14, ['xy14', 'xy21', 'xy10'], 'ch14e', 'What She Wished She Could Say to Him', '"I forgave you a long time ago. I did not forgive what you became, because you did not become it. It was done to you, an inch at a time, by a world that kept asking you to be kind and never once asked if you wanted to. But you burned a city for it, Vael, and you would not let even the ashes rest. And she was a child. You caught her, and you never opened your hand. Come home, Vael. It is nearly morning."'],
  [14, ['xy17', 'xy4', 'xy25'], 'ch14f', 'A Seraph, Folded', 'Six feathers, white and violet, pressed between two stones of the Wall. A tag in a careful hand: "Seraph\'s remnant. For whoever needs to learn to fall without being hurt. They are only borrowed. Everything is only borrowed. Give them back when you are done."'],

  // XVI  the last watch
  [15, ['xk4', 'xk8', 'xq10'], 'ch15a', 'Two Voices on a Winding Stair', '"I am so sorry," said the Queen of Lycoris. "I was kind to you and still I stood in the way." And Auren, who had held a necklace to her chest for three hundred years: "It is a long road. Please come with me. I do not want to go up his hill alone again."'],
  [15, ['xq6', 'xq19', 'xq26'], 'ch15b', 'What Auren Understood', 'Scratched in the margin of the Queen\'s book, in a small and tilted hand: "My father used my song to hold him down. He killed everyone for it, and then he would not let me go, or them. They were all wrong. I am sorry for him. I am still going to finish it. This time I will know what I am singing for."'],
  [15, ['xs8', 'xs23', 'xs29'], 'ch15c', 'The Head in the Dark', '"He is the size of the sky and the sky is all of him. Only the head can be struck. It looks down through the roof of the world. If you are to reach it, you will need something to hold on to, and something to hold on to you. He has never been touched by anyone who was not afraid."'],
  [15, ['xe10', 'xe19', 'xe25'], 'ch15d', 'The Last Harvest, Joined', '"Two blades, one stroke. Scythe of blood, wings of petal. One cut, the one the Watchman has been waiting for since the night he chose her: the cut that says, quite gently, I have you, and you may let go. When it falls the dreaming ends, and everything dreamt may lie down."'],
  [15, ['xb6', 'xb9', 'xc4'], 'ch15e', 'The Empty Houses', '"We went back after. Every house was still standing, every table laid. Nobody was home. Not the Warden, not the choir, not the furnace-hands. They were dreams. When the dreamer woke, they had somewhere to go. It was very quiet. It was the quietest day in Morvane, and the best."'],
  [15, ['xq28', 'xy23', 'xk11'], 'ch15f', 'Beyond the Three-Hundred-and-Tenth Door', 'The arena is quiet. Past it, where there was only wall, a door, ajar. Through it: a coast you do not know, a long grey beach under a sky with no stars yet, and, very small and far off, someone with her hand on a latch. She turns and looks at you. She puts a finger to her lips. This is not the end of the story. This is only the east.'],
];
for (const l of LV3) { LEAVES.push(l); LORE[l[2]] = [l[3], l[4]]; }

(() => {
  DEEDS.chron = ['The Whole Story', 'Read every leaf of the Chronicle: ninety-six.'];
  for (const [, rooms, k] of LV3) {
    let done = 0; const lost0 = Tales.lost ? Tales.lost.length : 0;
    for (const r of rooms) { if (done || !ROOMS[r]) continue; Tales.put(r, 'lore', k, 'cl_' + k); if ((Tales.lost ? Tales.lost.length : 0) === lost0) done = 1; else Tales.lost.length = lost0; }
    if (!done) (Tales.lost = Tales.lost || []).push('chronicle:' + k);
  }
  if (Tales.lost && !Tales.lost.length) delete Tales.lost;
})();

// ---- the finale, as written. Words for the cutscenes, the fight and the cards. Lines marked [Q] are the Queen, [A] Auren, [V] Vael the Devil.
const FINALE = {
  queenName: 'Ilvane',
  // after Auren defeats the Queen of Lycoris: she tells the story; Auren understands
  confession: [
    ['Q', '"Stop. Please. ...You have his eye. I can feel it. It is warm."'],
    ['Q', '"I was his lamplighter. Before the first king, before the lamps. I put out the stars each dawn so he could see the dark was dark."'],
    ['Q', '"I heard the spears go in. I heard what he did to the men who held them. And when he tore out his eye and hung it on you, his pain went looking for somebody else to hold. It found me. It said: stay with the dead, and never leave them."'],
    ['Q', '"I was cursed. I was cursed for three hundred years. Then one evening I put a flower in a dead woman\'s hair, not because I had to, but because I wanted to, and it let go."'],
    ['Q', '"I made all this out of it. It is not a throne. It is a garden. I only wanted to keep them company."'],
    ['A', '"...He\'s still in here. They told me the song would help him. I didn\'t know about the spears."'],
    ['Q', '"I know. So does he. He would not let you die, so nobody may. Not the men he tore open, not the city he burned. They have been screaming for three hundred years, Auren, and he calls it mercy."'],
    ['A', '"Then I\'m going down there to end it. ...Will you come with me?"'],
  ],
  // the Eye takes her in: now a rescue, she is healed and her final form wakes
  rise: [
    ['Q', '"You would take me with you? After what I did to you?"'],
    ['A', '"You kept three hundred years of the dead company. You are the kindest thing I have met in this whole kingdom."'],
    ['Q', '"Then I will not be kept. I will be carried."'],
  ],
  // the devil wakes (the scene Max asked for earlier): the opening of the fight
  devil: ['"I TORE OUT MY LAST EYE TO KEEP YOU. YOU WILL STAY."', '"I HAVE KEPT EVERY EYE OPEN. I HAVE KEPT EVERY ONE OF YOU ALIVE. DO NOT PRETEND YOU LOVE ME NOW."', '"YOU CANNOT BEAT ME. NOT YOU. NOT HER. NOT TOGETHER."'],
  // the fight
  phases: [
    { name: 'The Watching', note: 'P1. Vast head in the background; only the head can be struck, with the stairs of the world. The Queen is at your back; hold the heal key to feed her from your blood.', say: ['"I SEE YOU. I SEE YOU. I SEE EVERYTHING YOU HAVE EVER DONE."'] },
    { name: 'The Hand in the Dark', note: 'P2. Spears of old light, a hundred and one in all; the Queen takes some for you, and you take her fall.', say: ['"I WAS KIND. I WAS SO KIND. LOOK WHAT IT GOT ME."'] },
    { name: 'The Open Eye', note: 'P3. He opens the eye he kept shut. The sky goes red. He stops shouting. He only asks: why won\'t you let me go?', say: ['"...why will nobody let me stop?"'] },
  ],
  // the merge: one single attack
  merge: { name: 'Excuse Me', lines: ['"Ready?"', '"Always."'], note: 'Auren\'s scythe of blood and the Queen\'s six wings of petal fuse into one white-and-crimson blade, a hundred feet long. Nobody has hit him in three hundred years. She says what she said on his hill the first night, forty times: "Excuse me. Excuse me. Excuse me."' },
  // what happens to him and to everything dreamt
  after: [
    'The hundred and one spears fall out of him, one after another, for a long time. He does not scream. He lets out the breath he has held for ten thousand years.',
    '"No," she says. "I\'m not staying. And neither are you."',
    '"...oh. It was only a hand."',
    'The Eye at her throat closes. The chain, which has never once opened, opens.',
    'The dreams go home. The Warden, the choir, the furnace-hands. They stand where they stood, and then, one by one, they are not standing there: gently, like someone leaving a party by the back door.',
    'Every enemy you ever fought is now an empty shell: a coat on a hook, a chair with a dent, a warm room. Morvane is not dead. It is, for the first time in three hundred years, only quiet.',
  ],
  // the sneak peek, after the 310 arena is cleared
  sneakPeek: { title: 'THE HOLLOW EAST', lines: ['Beyond the three-hundred-and-tenth arena a door you have never seen stands ajar.', 'A grey coast. A sky without a single star. A line of gold, very thin, on the rim of the sea.', 'Someone small stands on the beach with a hand on a latch. She looks at you, and puts a finger to her lips.', 'COMING IN A LATER UPDATE'] },
};
