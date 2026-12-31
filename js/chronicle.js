'use strict';
// ---------- THE CHRONICLE OF MORVANE: 42 leaves in seven chapters, the Chronicle book in Vesperholt that tells the whole history back, new things said by the living ----------
// Builds on tales.js (OLDSTONES, MEMORY, RESTS). History in one breath, as written here:
// the Somn slept; Vael the Watchman kept both eyes on the sky so they could; the king of the Cold took one; he came back for the other with his daughter Auren to sing Vael asleep; Vael woke, slaughtered them, burned the city, and cursed her: he hung the eye on her himself (The Night of Spears, approved by Max 2026-12-25);
// the "plague" was sleep coming back; Ysolde held everyone awake so Auren would find a kingdom still waiting; the monsters are the Somn's loosed dreams.

const CHAPTERS = [
  ['The Hills That Slept', 'In the beginning there were the Somn, who lay down in the grass at dusk and did not fear the morning. The hills are their shapes. Their one law, cut in stone: never all at once. Someone always keeps watch.'],
  ['The Watchman', 'His name was Vael. Mother Dusk gave sleep to the world, and he was her brother, with two good eyes. One could rest while the other watched. So the stars stayed in their places, the sea stayed calm, and nobody thanked him, which is how they knew it was working.'],
  ['The Years of Lamps', 'A king called Orwen was cold. A lamp is a small eye you may own, so he sold lamps. Then he climbed the warm hill with nine hundred spears, and the Watchman, who never raised a hand, asked politely. They took the first eye. The stars went wrong. The war lasted forty years and nobody won it. By the end the eye in the crown was dead, and Orwen was old, and colder than ever, and there was still one left.'],
  ['The Order and the Surgeons', 'The kingdom was built on a body and could not rest. The Lidless Order cut off its own lids so no one would sleep; the surgeons looked at the last eye and wrote a cure: put him under, then cut. To put him under they needed a small voice. King Orwen gave them his own daughter, and told her it was a kindness.'],
  ['The Night of Spears', 'They call it the Night of Spears. Auren sang on the hill, and the knights went in behind the song. Vael woke. He tore them apart until it rained, and then his rage came down on the city. A spear meant for him found the girl. He had a hundred and one of them in him when he pulled out his last eye, hung it on her throat, and said: THEN STAY. His crown became her halo, his hands her wings, and since that night nothing in Morvane has been let go. They buried her in the Pale Ossuary all the same.'],
  ['The Sleepless Reign', 'Nobody in Morvane could die or sleep any more. They brought King Orwen down from the hill in four buckets, still giving orders, and put the crown on the child who was left. Ysolde grew tall in the window, kept her eyes open so Auren would find someone waiting, and made it law. Nothing in her kingdom was allowed to stop, because she once let go of a kitten and it did not come back.'],
  ['The Dreams That Walk', 'When the Watchman hung his last eye on a child and stopped looking at the hills, the Somn\'s dreams grew loose and got up. Every creature in Morvane was once somebody\'s dream, afraid to wake. Under the world the Somn still sleep and still breathe. Mother Dusk has been waiting at the end of it all for someone small to say: excuse me.'],
];

// [chapter, room candidates (first that has room wins), key, title, text]
const LEAVES = [
  [0, ['xc2', 'xc4'], 'ch0a', 'The First Lullaby', '"Before there were words the Somn lay down in rows and breathed in time. The hills are not hills. Count the breaths, and you will find the hill is counting too."'],
  [0, ['xc5', 'xc6'], 'ch0b', 'Bone Cradle', '"They did not die. There was no word for it. A Somn finished, and lay down a little deeper, and the grass learned the shape."'],
  [0, ['xb2', 'xb3'], 'ch0c', 'Furrow-Song', '"Plough here and the earth sighs. Grandmother says it is only turning over. Do not dig deep. Someone is dreaming a harvest down there and you will spoil the weather."'],
  [0, ['xb5', 'xb7'], 'ch0d', 'Boundary Stone', 'The Somn kept no walls, no names, no kings. They cut one rule, here, so as not to forget it: NEVER ALL AT ONCE.'],
  [0, ['xc7', 'xc8'], 'ch0e', 'Mother Dusk\'s Footprints', 'Pressed in the stone like a seal in wax: a long bare foot, and beside it a smaller one. She walked with her brother here. The prints stop where the stone does.'],
  [0, ['xb9', 'xb10'], 'ch0f', 'The Name Nobody Uses', '"VAEL." A Somn child would shout it up at the night to make sure it still answered. It always did. This is the last time in the record that anyone used his name.'],

  [1, ['xt3', 'xt5'], 'ch1a', 'Star-Counter\'s Slate', '"He kept them the way a shepherd keeps lambs: not by holding, only by being looked at. A star that is seen cannot wander. Ten thousand years, and not one did."'],
  [1, ['xd3', 'xd5'], 'ch1b', 'Tidemark', 'Fishers wrote, in chalk, the only prayer they had: "Thank you for not blinking."'],
  [1, ['xe3', 'xe5'], 'ch1c', 'Warm Hill Ledger', '"The bakers baked on the slope of him. The fields over his ribs gave two harvests. No one thanked him. That is how we knew it was working."'],
  [1, ['xs3', 'xs5'], 'ch1d', 'A Breath Counted Wrong', '"He had two eyes, and so he could do what none of us can: close one, and watch with the other. In the ten-thousandth year he let one rest, and the morning broke so gently that the Somn named it kindness. This is where the trouble began."'],
  [1, ['xq3', 'xq5'], 'ch1e', 'The Evenmother\'s Gift', '"She gave sleep to the world as a coat is given to the cold. Then she looked up at her brother\'s two eyes and could not give him any. \'Later,\' he said. \'When they are warm.\'"'],
  [1, ['xy3', 'xy5'], 'ch1f', 'The First Thing That Prayed', 'A moth, perhaps. A small shape pressed flat against his lashes, asking for nothing. He did not move. He held very still, for the moth.'],

  [2, ['xk2', 'xk3'], 'ch2a', 'Ledger of the Cold', '"Year of the long frost. Wood gone, dung gone, the old gone. The king said: there is a warm thing lying over the hills, and it has never been asked."'],
  [2, ['xk6', 'xk7'], 'ch2b', 'Lamp-Makers\' Rule', '"A lamp is a small eye you may own. Light one, and for as long as it burns you need not feel watched." This is how the first lie was sold.'],
  [2, ['xl2', 'xl3'], 'ch2c', 'Written on a Cooking Pot', '"Hunger was the first thing that ever woke the Somn. They found it unpleasant. They did not know what to do with it, so they learned from us."'],
  [2, ['xk8', 'xk9'], 'ch2d', 'Nine Hundred Spears', 'A muster roll. Beside each of nine hundred names, in the same hand: "asked politely." Beside the last: "did not understand why he apologised."'],
  [2, ['xb4', 'xb6'], 'ch2e', 'The Crown That Went Out', '"The first eye lasted eleven years in the crown, then went out in the middle of a feast. It is a socket now. The king wears it still. He says it itches. He says the other one is looking at him, up there, and that he cannot get warm."'],
  [2, ['xv3', 'xv5'], 'ch2f', 'What the Night-Watch Learned', '"The first night after, the stars were wrong. By the fourth they had begun to drift. By the tenth, a child could count them backwards. We lit more lamps."'],

  [3, ['xv8', 'xv9'], 'ch3a', 'Surgeons\' Procedure', '"One eye, to be removed. Put the patient under: a small voice, singing. Then the spears, all together, at the lid. Do not tell the child about the spears. She will sing it wrong."'],
  [3, ['xl6', 'xl7'], 'ch3b', 'The Third Rule', '"The watchful do not weep. Moisture is a kind of closing." Someone has crossed out "weep" and written "water", then "everything".'],
  [3, ['xv22', 'xv23'], 'ch3c', 'A Physician\'s Confession', '"I diagnosed them all. Everyone had it: a tiredness so deep it looked like death. I told the king the cure lay in the sky. I did not tell him the sky was a patient too."'],
  [3, ['xk4', 'xk5'], 'ch3d', 'The Royal Nursery, in Chalk', 'Two beds. Over one, a child\'s drawing of a hill with one eye; under it, in a small hand: "she\'ll sing to anything. don\'t let her." The other bed is smaller, with a bell on a string by the pillow and a note: "ring if you\'re awake."'],
  [3, ['xv12', 'xv13'], 'ch3e', 'The Last Crier', '"The crier cried the hour until his voice went; then a boy did, then a bell, then no one, and still the hour was called. That is what we now call silence: an hour that nobody is calling."'],
  [3, ['xl8', 'xl5'], 'ch3f', 'Penance of the Kitchen', '"Brother Bayard took his lids at the kitchen table and bled to the end of a hymn and was proud. Brother Bayard did not stop. Brother Bayard is why we have a kitchen."'],

  [4, ['xt11', 'xt12'], 'ch4a', 'Chalk on the Hill Road', 'A mark every ten steps. "Auren was here." "Auren is still here." "Auren thinks the hill is breathing." Beside them, all the way up, the boots of a great many men. Nothing comes down but a long red stain.'],
  [4, ['xd11', 'xd12'], 'ch4b', 'What Auren Said', '"Excuse me. I\'m sorry. Am I standing on you?" We heard her say it forty times, going up. Then she sang, and the whole hill began to breathe slowly. We lifted the spears. God forgive us, we kept time to it.'],
  [4, ['xe14', 'xe15'], 'ch4c', 'Smith\'s Verse for a Child Departing', '"Hammer for the weight, hammer for the hill, hammer for the girl who said she\'d be back by supper. Supper went cold. Supper is cold still."'],
  [4, ['xs12', 'xs13'], 'ch4d', 'Fall Marks', 'Something was set down here, very gently. The ground has kept the shape: a small person, asleep, between two great wings. For a mile around it are the shapes of men who were not set down gently at all.'],
  [4, ['xq12', 'xq14'], 'ch4e', 'The Girl in the Window', '"On the three-hundredth night a lamp in the high window was lit and kept lit. The town said: the princess waits. After a while the town stopped saying it. The lamp never did."'],
  [4, ['xy12', 'xy14'], 'ch4f', 'Folded in a White Coffin', '"Auren. They say you are dead. Nobody is dead now, I have looked, even the ones in bits are talking. So you are only asleep. Sleep in the white box until you feel better. I\'m keeping my eyes open. Y."'],

  [5, ['xq2', 'xq4'], 'ch5a', 'Edict, Posted on a Mirror', '"No mirrors after dark. The Queen asks that you not see how you look when tired. The Queen asks that you not look tired."'],
  [5, ['xv18', 'xv19'], 'ch5b', 'Lamplighter\'s Wage', '"Paid in oil. The oil is paid for in lamplighters. It is, strictly, a closed system."'],
  [5, ['xq15', 'xq16'], 'ch5c', 'The Kitten\'s Collar', 'A small bell on a small collar, set on a pillow in an otherwise empty room. The pillow has been plumped every morning for three hundred years.'],
  [5, ['xq25', 'xq24'], 'ch5d', 'Council Minutes', '"Resolved: that the Queen not be informed. Resolved: that the Queen already knows. Resolved: that none of us will say. Meeting adjourned." (It is not possible to adjourn.)'],
  [5, ['xk10', 'xk11'], 'ch5e', 'Soldier\'s Complaint', '"He stepped on me in the High Street, the night of the spears. They peeled me up and gave me back my helmet. That was three hundred years ago. I\'m so tired I\'ve started seeing things. The things are asleep. They look so good. I\'d give anything to be a thing."'],
  [5, ['xl9', 'xl1'], 'ch5f', 'A Kitchen Blessing', '"Bless this food, which does not feed. Bless this body, which does not rest. Bless the Queen, who is awake so that we need not be. We do not need to be. We do not need to be."'],

  [6, ['xs6', 'xs7'], 'ch6a', 'Where the Dreams Went', '"Without his watch, the Somn\'s dreams grew loose, and got up. Everything that walks Morvane was, once, a dream someone was having. They are so afraid of waking."'],
  [6, ['xe6', 'xe7'], 'ch6b', 'The Furnace-Hand\'s Question', '"Why do they all look like they\'re apologising?" "Because every one of them is, a little. Each is someone\'s dream of something they were sorry for."'],
  [6, ['xd22', 'xd23'], 'ch6c', 'What the Choir Heard', 'Under the water, a sound like a huge slow tide. Thalassa told them it was the sea. Wren says it is breathing. It is: the Somn, asleep in the roots of the world, dreaming everything above.'],
  [6, ['xt16', 'xt17'], 'ch6d', 'The Roses Remember', '"The thorns grow where the dreams were fiercest. That is why the roses remember who they were. They were never roses. They were what the sleepers dreamed to comfort themselves."'],
  [6, ['xs22', 'xs23'], 'ch6e', 'Mother Dusk, Written in Ash', '"He asked me to wait until they were warm. I have waited longer than warmth lasts. Small one, if you find this: do not ask him to close. Ask him to be asked."'],
  [6, ['xy20', 'xy21'], 'ch6f', 'The Garden\'s Last Word', 'Carved on the last stone of the last terrace, in a hand that is not a hand: "What he hung on you was never yours to carry. Nor was it ever his. He was hurt, and he closed his hand, and you were in it. Say excuse me. Then make him open it."'],
];

for (const [, , k, t, s] of LEAVES) LORE[k] = [t, s];
const CHRON = { get all() { return LEAVES.length; }, got: f => LEAVES.filter(l => f['cl_' + l[2]]).length, inCh: (f, c) => LEAVES.filter(l => l[0] === c && f['cl_' + l[2]]).length };

(() => {
  // ---- into the world: the first room in each list that has somewhere to stand
  for (const [, rooms, k] of LEAVES) {
    let done = 0; const lost0 = Tales.lost ? Tales.lost.length : 0;
    for (const r of rooms) { if (done || !ROOMS[r]) continue; Tales.put(r, 'lore', k, 'cl_' + k); if ((Tales.lost ? Tales.lost.length : 0) === lost0) done = 1; else Tales.lost.length = lost0; }
    if (!done) (Tales.lost = Tales.lost || []).push('chronicle:' + k);
  }
  if (Tales.lost && !Tales.lost.length) delete Tales.lost;
  Tales.put('v2', 'chronicle', 0, 'chronicle', 4);
  DEEDS.chron = ['The Whole Story', 'Read every leaf of the Chronicle.']; DEEDS.chron1 = ['A Page Turns', 'Read a first leaf of the Chronicle.'];

  // ---- things
  const mt1 = makeThing; makeThing = function (t, x, y, data, key) {
    const o = t === 'chronicle' ? { t, x, y, data, key, age: rnd(9) } : mt1(t, x, y, data, key), f = G.flags;
    if (t === 'lore' && o && typeof data === 'string' && LORE[data] && /^ch\d+[a-f]$/.test(data)) {
      const u = o.use; o.use = function () { if (!f['cl_' + data]) { f['cl_' + data] = 1; Deeds.give('chron1'); if (CHRON.got(f) >= CHRON.all) Deeds.give('chron'); Save.write(); } return u.apply(o, arguments); };
    }
    if (t === 'chronicle') {
      return Object.assign(o, {
        prompt: 'open the Chronicle', can: () => true,
        use() {
          const got = CHRON.got(f); let n = f.chronAt || 0; f.chronAt = n + 1; const L = [], open = CHAPTERS.map((c, i) => i).filter(i => CHRON.inCh(f, i) >= 1);
          Snd.s('uiok');
          if (!got) { openDialog({ name: 'The Chronicle of Morvane', lines: ['Wick has bound a great book out of candle-ends and bootlaces. Every page is blank.', '"It\'s for when you find things," says a note in his hand. "People keep leaving writing about. Bring me the ones you read and I\'ll copy them out. I think it matters who gets told."'], tablet: true }); return; }
          const i = open[n % open.length], k = CHRON.inCh(f, i);
          L.push(`CHAPTER ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'][i]}: ${CHAPTERS[i][0].toUpperCase()}`);
          if (k >= 3) L.push(CHAPTERS[i][1]); else L.push('Only a few lines are written. The rest are waiting for whatever is still out there to be read.');
          L.push(`${k} of 6 leaves of this chapter found. ${got} of ${CHRON.all} in all.`);
          if (got >= CHRON.all && !f.chronDone) {
            f.chronDone = 1; L.push(() => { G.hero.maxhp++; G.hero.hp = G.hero.maxhp; toast('The Chronicle is whole: your vitality grows'); Snd.s('get'); Save.write(); }, 'On the very last page, in handwriting you do not know and know very well: "Small one. You read all of it. Then you know what he did to you, and what was done to him first. It does not matter which was worse. Three hundred years is long enough to bleed. Go and finish it."');
          }
          openDialog({ name: 'The Chronicle of Morvane', lines: L, tablet: true });
        },
        update(dt) { o.age += dt; }, draw(c) { ThingArt.tablet(c, x, y, G.near === o); },
      });
    }
    return o;
  };

  // ---- what the living say once they have read the leaves; each speaks once, then goes back to what they usually say
  const g = CHRON.got, ch = (f, i) => CHRON.inCh(f, i);
  Tales.more('wick', [[f => g(f) >= 3, ['I\'ve started a book. People leave writing everywhere and I can\'t bear it going to waste. Come look when you have some, I put it by the fountain. It has more candle than book, but it\'s a start.']]]);
  Tales.more('wick2', [[f => ch(f, 1) >= 3, ['There was somebody who looked after the stars! One person! And nobody said thank you?', 'I\'ve been saying thank you to the lamps all week. Just in case it counts.']], [f => ch(f, 4) >= 3, ['She said excuse me forty times. I counted them in the book. And they had SPEARS behind her, the whole way up, and nobody told her.', 'I used to want to be a knight. I think I\'ll stay with candles.']]]);
  Tales.more('halewyn', [[f => ch(f, 0) >= 2, ['The Somn! Yes. The choir had a song about them, very old, only one line: "They did not leave, they lay down." I always took it for a tomb-song.', 'I think it was a cradle-song. I think it was always a cradle-song.']], [f => ch(f, 6) >= 3, ['Do you know what I think the monsters are? Everyone is so frightened of them, and I have heard how they sing when they are hurt. It is a lullaby. It is off the note, but it is a lullaby.']]]);
  Tales.more('corvin', [[f => f.corvin1 && ch(f, 5) >= 3, ['Edicts, you said. On mirrors. ...She did that? She was always proud, and a little vain, and I think she cannot bear to be seen frightened. A mirror is only a way of being seen.', 'Be gentle when you reach her. Not with the blade. With the first thing you say.']]]);
  Tales.more('nib', [[f => g(f) >= 6 && f.nib1, ['A scholar! You\'re a scholar now! Do you know what that costs? Everything, in my experience. I sell tears, but yours are the first I have seen that were about something.']]]);
  Tales.more('bram', [[f => f.bram1 && ch(f, 2) >= 3, ['Lamps. All this time the whole kingdom has been trying to own one small eye, and here I am, hammering a scythe that was shed from the biggest one.', 'I wonder whether it minds. I wonder what you\'d say to someone who made a weapon from your tear.']]]);
  Tales.more('bramforge', [[f => ch(f, 3) >= 3, ['A nursery with a bell. ...Hm. We always did get the children\'s wages in sweets. It stopped when the Queen said no more sleep, and sweets are for after.', 'I have not had one in a very long time.']]]);
})();
