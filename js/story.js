'use strict';
// ---------- words: lore, people, quests, relics, abilities ----------
const HERO_NAME = 'Auren';
const HINTS = {
  move: () => `${keyName('move')}  walk`, jump: () => `${keyName('jump')}  leap. Hold it to rise higher`,
  attack: () => `${keyName('light')}  cut      ${keyName('heavy')}  hold, and let go when the blade flashes`,
  dodge: () => `${keyName('dodge')}  slip through a blow. At the last instant, the Eye opens`,
  cadence: () => `Strike again as the blade glints white. Haste breaks the cadence`,
};
const LORE = {
  wall: ['The Blind Wall', 'Scratched by a fingernail, over and over: "It is not a wall. It only wants to be. Let the Eye look at it."'],
  shrine: ['Lidless Shrine', 'Rest here, unsleeping one. What you have cut down will rise again, for nothing in Morvane is permitted to end.'],
  mural1: ['First Mural', 'A small girl with white hair sings to a smaller one. Behind them the whole sky is a single eye, and it has begun to weep.'],
  mural2: ['Second Mural', 'The sky is stuck full of spears. It bends down over the white-haired princess and hangs its last eye around her neck. Everything below them is red, to the edge of the plaster, where the painter ran out. In one high window, a smaller girl is watching.'],
  gate: ['City Edict', 'By order of the Queen: there is no night. There is no sleep. There are no funerals. Keep your lamps lit and your hands busy.'],
  weald: ['Road Marker', 'EAST, the Weald. Do not pick the roses. They remember who they were.'],
  clock: ['The Stopped Clock', 'The hands were not broken. They were held. There are finger marks in the bronze, small ones, and they are three hundred years deep.'],
  tower: ['Mason\'s Note', 'The stair fell long ago. She had it pulled down, so that the one she waits for would need to become something else before climbing to her.'],
  rose: ['A Black Rose', 'Pinned beneath it, a child\'s handwriting: "Mother says if I stand still enough it won\'t hurt to be a flower."'],
  widow: ['Torn Invitation', 'Lady Maelis begs your company at the wedding of her daughter. Bride and groom have been waiting a long while. Please come. Please, someone, come.'],
  gazehint: ['Root-carved Words', 'There is a path here for those who look with the wrong eye.'],
  stair: ['Waterlogged Hymnal', 'All pages but one are blank. "Sing, and you need not dream. Sing, and you need not drown."'],
  tides: ['Drowned Prayer', 'The water is not water. It is every tear the Eye has shed since he hung it on a child. Do not touch it. It will know you.'],
  foundry: ['Guild Tablet', 'We do not tire. We do not stop. We have made eleven thousand swords and there is no war. Vulcar says the next will be the last. Vulcar always says so.'],
  chain: ['Shift Ledger', 'Day 109,571. All present.'],
  throat: ['Carved in Bone', 'You are not walking down into the earth. You are walking down into HIM.'],
  veins: ['A Surgeon\'s Plaque', 'The kingdom was built on the body of a fallen devil. His heart warmed our cellars. His one remaining eye kept the stars in place. When the crown went cold we climbed him again for that one too, with every spear we had, and a princess to sing him under first. The army came back down the hill as rain.'],
  stairs: ['Small Writing, Low on the Wall', 'Auren, if you come back, I will be at the top. I won\'t fall asleep before you get here. I promise.'],
  hall: ['The Queen\'s Hand', 'If I close my eyes she dies. If I close my eyes they all die. So I will not close my eyes. It is easy. It is easy. It is easy.'],
};
const VERSES = {
  1: ['First Verse', '"Hush, little star, the dark is kind..."', 'You know this tune. Your throat knows it before you do.'],
  2: ['Second Verse', '"...it only asks you rest your mind..."', 'You sang this. There was a small hand holding two of your fingers.'],
  3: ['Third Verse', '"...and when the morning calls for thee..."', 'Her name was Ysolde. You were her big sister. You promised you would be back by morning.'],
  4: ['Last Verse', '"...you\'ll wake, and I\'ll be there, you\'ll see."', 'They told you it would help him sleep. They did not tell you why they needed him asleep.'],
};
const ABILITIES = {
  crescent: ['Blood Crescent', 'The scythe remembers its first harvest.', () => `${keyName('special')}  throw a crescent of blood. Costs blood, which you earn by cutting.`],
  step: ['Crimson Step', 'For a heartbeat you are not flesh, only what flows in it.', () => `${keyName('dodge')} in the air. Pass through veils of blood.`],
  wings: ['Seraph\'s Remnant', 'White feathers. You do not remember falling, but something in you does.', () => `${keyName('jump')} again in the air.`],
  grip: ['Reaper\'s Grip', 'The blade bites stone as gladly as bone.', () => `Cling to walls and leap from them. In the air, ${keyName('down')} + ${keyName('special')} falls like an axe.`],
  awake: ['The Eye, Awakened', 'It is looking at the castle. It has always been looking at the castle.', () => 'Your blood wells faster. The gate in the Stopped Clock will open.'],
  storm: ['Reaping Storm', 'Corvin\'s last lesson: a guard is only a circle with someone inside it.', () => `${keyName('up')} + ${keyName('special')}  whirl the scythe around you.`],
  parry: ['The Turned Blade', 'Ser Corvin\'s first drill: do not move the door. Move the blow.', () => `${keyName('parry')}  turn a blow as it lands, facing it. At the first touch it is perfect, and the striker reels.`],
  gaze: ['The Unblinking Gaze', 'The Devil\'s Eye opens, and lies grow thin.', () => `${keyName('gaze')}  open the Eye. False walls fade and hidden ledges hold. It drinks your blood.`],
};
const RELICS = {
  ring: ['Mourner\'s Ring', 'Healing is much quicker.', 120], rose: ['Pressed Black Rose', 'The cadence window is wider.', 180], feather: ['Raven Pinion', 'Dodge again sooner.', 0],
  choirbell: ['Choir Handbell', 'Perfect dodges are easier and restore blood.', 0], cinder: ['Cinder Heart', 'Heavy blows strike harder and burn.', 0], thorn: ['Crown Thorn', 'More damage while badly wounded.', 0], lens: ['Weeping Lens', 'Foes shed more tears.', 90],
};
let MAX_WORN = 2;
// dialogue scripts: a function returning lines. A line may be a string or a function run when reached.
const NPCS = {
  wick: { name: 'Wick', voice: 1.7, show: () => !G.flags.boss_osmund, talk: f => f.wick1 ? ['The big one with the bell won\'t let anybody leave. He says it\'s past curfew.', 'Is your necklace... looking at me?'] : [() => { f.wick1 = 1; }, 'Oh! You got up! Nobody ever gets UP out of those!', 'I\'m Wick. I keep the candles. If they go out, it\'s dark, and if it\'s dark people might fall asleep, and that\'s not allowed.', 'You have a white coffin. That means you were important, or that you were sorry.', 'There\'s a city past the Warden. But he\'s big, and he\'s very sad. The sad ones hit the hardest.'] },
  wick2: { name: 'Wick', voice: 1.7, show: () => G.flags.boss_osmund, talk: f => f.boss_thalassa ? ['I yawned today. A real one! Sister Halewyn cried and wouldn\'t tell me why.', 'What\'s it like? Sleeping? ...Does somebody stay with you?'] : ['You beat the Warden! He looked peaceful. I put a candle on him.', 'This is Vesperholt. It\'s always evening. I counted once, and I got to a hundred and nine thousand evenings, and then I needed new candles.'] },
  corvin: { name: 'Ser Corvin', voice: .75, show: () => !G.flags.boss_maelis, talk: f => f.corvin1 ? ['East. The Weald. Follow the roses.', 'If you find her... I don\'t know what I want you to do. I only know you have the hands for it.'] : [() => { f.corvin1 = 1; }, 'Halt. ...No. Forgive me. I say that to everyone. I am a guard. I remember that much.', 'I was guarding someone. I have stood here so long that I have worn away her face, like a thumb on a coin.', 'There was a wedding. Roses. She asked me to stand at the door. I think I was not only her guard.', 'You have a killer\'s blade and a mourner\'s eyes. If you go into the Thornweald, look for a bride\'s mother. Tell her Corvin is still at the door.'] },
  corvin2: { name: 'Ser Corvin', voice: .75, show: () => G.flags.boss_maelis, talk: f => f.corvin2 ? ['...', 'He is asleep. Truly asleep. There are rose petals on his gauntlets.'] : [() => { f.corvin2 = 1; }, 'Maelis. That was her name. She was my wife. The bride was our girl.', 'The plague came on the morning of the wedding. Then the Queen forbade dying, and so... the wedding simply never ended.', 'Thank you. I could not have done it. A guard protects. He doesn\'t get to set down.', 'Here. A last drill. A guard is only a circle with someone inside it. Keep someone inside it, boy.', () => grant('storm'), 'I think I will close my eyes now. Would you stand at the door?'] },
  halewyn: {
    name: 'Sister Halewyn', voice: 1.15, show: () => true, talk: f => {
      const n = [1, 2, 3, 4].filter(i => f['verse' + i]).length;
      if (!f.hale1) return [() => { f.hale1 = 1; }, 'You are awake. How dull of me, everyone is awake. But you look like someone who was asleep first. How I envy you.', 'I am the last of the choir. There was a lullaby the Princess used to sing. The Queen had every copy torn up, the night she took the throne.', 'Four verses. If I could hear it whole, only once, I believe I could teach this city how to rest.', `The pages are hidden where no one looks. But that Eye on your neck looks at everything. Open it with ${keyName('gaze')}, and walls that are only pretending will lose their nerve.`];
      if (n === 4 && !f.haleDone) return [() => { f.haleDone = 1; }, 'All four. Oh. Oh, it is so simple. It\'s just a song for a child who is afraid of the dark.', 'It was for her, wasn\'t it? All of it. The Queen has grown tall, waiting. But she is still a little girl who was told to wait up.', 'Then you know what she needs to hear. Not the scythe. Not at the end.', () => { G.hero.maxhp++; G.hero.hp = G.hero.maxhp; toast('Halewyn\'s blessing: your vitality grows'); Snd.s('get'); Save.write(); }, 'I will sing it here, for them. You go and sing it there, for her.'];
      if (n === 4) return ['Listen. Do you hear the square? That is the sound of people breathing slowly.'];
      return n ? [`${['One verse', 'Two verses', 'Three verses'][n - 1]}. I hum ${n > 1 ? 'them' : 'it'} while I work. A man by the fountain shut his eyes, just for a moment. It is dangerous. It is wonderful.`, VERSE_HINT(f)] : ['Four verses, hidden in false places. Let the Eye look for you.', VERSE_HINT(f)];
    }
  },
  nib: { name: 'Nib, Pedlar of Small Mercies', voice: 1.4, show: () => true, shop: 'nib', talk: f => f.nib1 ? ['Tears for trinkets! Trinkets for tears!'] : [() => { f.nib1 = 1; }, 'Customer! A customer with a NECK! And such a thing upon it. Don\'t sell me that. I mean it. Even I would not buy that.', 'I deal in tears. Everyone here has run out of their own, you see, so they\'re worth something. Cut a thing down and catch what falls.'] },
  bram: {
    name: 'Bram the Waking', voice: .65, show: () => true, shop: 'bram', talk: f => f.bram1 ? [G.hero.weapon >= 3 ? 'She\'s finished. I have never said that about anything. Give me a moment.' : 'Bring bloodsteel. There are three lumps of it left in all Morvane, and I can smell them.'] : [() => { f.bram1 = 1; }, 'That\'s no farm tool. That blade is grown, not forged. Veins and all. Where did you...? No. You don\'t know, do you.',
      'I left the Foundry. Couldn\'t bear it. They hammer all day for nobody. But I can feed that scythe of yours, if you bring bloodsteel.', 'One lump in the high boughs of the Weald. One in the slag vault above the Chain Works. One so deep I\'d rather not say.']
  },
  bramforge: { name: 'A Forge-Hand', voice: .6, show: () => true, talk: f => f.boss_vulcar ? ['The hammers stopped. I keep lifting my arm anyway. It is strange to have nothing at the end of it.'] : ['Can\'t talk. Sword to make. Can\'t talk. Sword to make.', '...Is it night yet?'] },
};
const VERSE_HINT = f => !f.verse1 ? 'One was buried with the bone tithe, near the first shrine, behind a wall that is not.' : !f.verse2 ? 'One lies in the Rootway below the roses, on a ledge no one can see a way to.' : !f.verse3 ? 'One is in the old Baptistry. The Cathedral has forgotten it has a west door.' : 'The last went up with the smoke. Above the Chain Works, where they threw what would not burn.';
const SHOPS = {
  nib: [
    { id: 'shard1', name: 'Vitality Shard', desc: 'Your life grows by one.', cost: 150, buy: h => { h.maxhp++; h.hp = h.maxhp; } }, { id: 'vial1', name: 'Sanguine Vial', desc: 'You can hold more blood.', cost: 130, buy: h => { h.maxblood += 25; } },
    { id: 'ring', relic: 1 }, { id: 'rose', relic: 1 }, { id: 'lens', relic: 1 }, { id: 'shard2', name: 'Vitality Shard', desc: 'Your life grows by one. The last he has.', cost: 340, need: 'boss_thalassa', buy: h => { h.maxhp++; h.hp = h.maxhp; } }],
  bram: [1, 2, 3].map(n => ({ id: 'edge' + n, name: ['', 'Waking Edge', 'Thirsting Edge', 'Edge of the Last Harvest'][n], desc: `The scythe strikes ${n === 1 ? 'harder' : 'harder still'}. Needs one bloodsteel.`, cost: [0, 60, 160, 300][n], ore: 1, after: n > 1 ? 'edge' + (n - 1) : null, buy: h => { h.weapon = n; } })),
};
const BOSS_INFO = {
  osmund: { name: 'Osmund', title: 'Gravewarden of the Pale Ossuary', gives: 'crescent', say: ['"Curfew..."', '"Back in your box, little princess."'], end: '"Is it... over? May I put it down?"' },
  maelis: { name: 'Maelis', title: 'The Rose Widow', gives: 'step', say: ['"You\'re late. The bride has been waiting."', '"Everyone must stay for the dancing."'], end: '"Corvin? Is that you at the door?"' },
  thalassa: { name: 'Thalassa', title: 'Choirmother of the Tides', gives: 'wings', say: ['"Breathe in. Breathe in. Never out."'], end: '"...rest. The last note is a rest."' },
  vulcar: { name: 'Vulcar', title: 'The Furnace Saint', gives: 'grip', say: ['"ELEVEN THOUSAND. AND ONE."'], end: '"Then this... was the last."' },
  unborn: { name: 'The Unborn Eye', title: 'What the Devil Grew to Replace What He Gave Away', gives: 'awake', say: ['It sees what you are wearing. It wants it back.'], end: 'For the first time, something in Morvane blinks.' },
  ysolde: { name: 'Ysolde', title: 'The Sleepless Queen', say: ['"You took so long."', '"I kept my eyes open. The whole time. I promised. Did you see?"', '"But if you are here for the Eye... then I can\'t let you. If it closes, you die, Auren. I won\'t. I won\'t."'], end: '' },
};
const INTRO = ['Three hundred years ago, the kingdom of Morvane was dying.', 'Its king climbed the devil\'s hill with spears, and brought his little daughter to sing the devil to sleep. The devil woke. By morning the hill was red, the city was burning, and his last eye hung on her throat.', 'From that night on, no one in Morvane fell ill. No one died. No one slept.', 'No one could.', 'In the white coffin, the girl opens her eyes. On her breast, the other one does too.'];
const ENDINGS = {
  wake: { title: 'THE UNSLEEPING QUEEN', lines: ['Ysolde falls, and does not close her eyes until you close them for her.', 'Someone must hold up the sky. The Eye turns, slowly, to look at you.', 'You sit down on the throne. It is still warm.', 'In Vesperholt, the evening goes on. The candles are lit. The hands are busy. The men he tore apart are still looking for theirs.', 'You will not sleep. It is easy. It is easy. It is easy.'] },
  rest: { title: 'MORNING', lines: ['You set down the scythe, and sit beside her, and you sing.', '"Hush, little star, the dark is kind..."', 'She leans against you. She weighs nothing at all. "You were gone so long," she says. "I know," you say. "You can stop now."', 'Around your neck the Devil\'s Eye, red and sore with three hundred years of looking, finally closes.', 'All over Morvane, people lie down. Corvin. Wick, with someone to stay beside him. Halewyn, in the middle of a note.', 'And in the east, where there has never been anything, there is a line of gold.'] },
};
if (typeof LORE_PLACES !== 'undefined') Object.assign(LORE, LORE_PLACES);   // the writings of the handmade places (js/rooms2.js)
