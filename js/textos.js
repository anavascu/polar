/*
 * Robbery on the Polar Express - all the words of the game (in English, simple for young children).
 * Classic JavaScript (ES5).
 */
var Textos = {

  his: { papi: 'his', mami: 'her', adelyn: 'her', ewan: 'his', ander: 'his', maria: 'her', santi: 'his' },

  names: { papi: 'Papi', mami: 'Mami', adelyn: 'Adelyn', ewan: 'Ewan', ander: 'Ander', maria: 'Tía María', santi: 'Tío Santi', whistle: 'Mr. Whistle' },

  intro: [
    'It was Christmas Eve. On the Rue de Pouilly, in a little village in France, the snow was falling. In one little house, the lights were on.',
    'Papi, Mami, Adelyn, Ewan and little Ander were there. And Tía María and Tío Santi had come to visit!',
    'It was late, and everyone was sleepy. Then they heard a sound. Whooo-whooo! A big shiny train was right outside the house!',
    'A tall man got off the train. He had a blue coat with gold buttons, and a very, very big moustache. "Good evening! I am Mr. Cornelius Whistle. Get on the train, quick! We are going to the North Pole!"',
    'And off they went! The train went through snowy forests and over big mountains. And up in the sky, green and purple lights were dancing.',
    'At last, the train stopped. They were at the North Pole! There were lots and lots of elves, waving and shouting: "Welcome to the North Pole!"',
    'The elves took them to the toy workshop. Tap, tap, tap went the hammers. The children could not believe their eyes!',
    'Then everyone went quiet. They heard a big, happy laugh. "Ho, ho, ho!" It was Santa! "What a lovely family," said Santa. "You have Christmas in your hearts."',
    'Santa took them to see his reindeer. At the front, with his bright red nose, was Rudolph. Rudolph had a little gold bell on his collar. When the bell rang, all the reindeer knew where to fly.',
    'Santa took the gold bell and shook it. Ting-a-ling! Little sparkles flew into the air, like snow. "This is for you," said Santa. "It keeps your family\u2019s Christmas happy. Keep it close, and keep it safe."',
    'Back on the train, there was a big dinner, with cakes and puddings and sweets. And on every bed, the elves had left new Christmas pyjamas. Now everyone must choose!',
    'Soon everyone was asleep in their compartments. Papi and Mami in Compartment One. Tía María and Tío Santi in Compartment Two. Adelyn, Ewan and Ander in Compartment Three.',
    'The train went on through the night. Then, in the dark, the bell rang all by itself. Ting... ting... Someone in pyjamas got up, with their eyes closed, and walked very quietly down the train...',
    'When the family woke up, it was still dark. Oh no! The bell was gone! The Christmas lights went dim, and everyone felt sad.',
    'Then the door opened. "Nobody leaves this train," said Mr. Whistle, "until we find out who took the bell!"'
  ],

  whistleIntro: [
    'Ahem! The bell has magic in it. Last night it rang by itself and put one of you under a sleepy spell.',
    'One of you walked in your sleep and hid the bell... and does not even remember it!',
    'We must find out who the sleepwalker is before the train gets home at sunrise. If we don\u2019t, your Christmas will fade away!',
    'Each of you will take turns with the remote. Search the carriages, ask questions and pass my little challenges. Together we will find the sleepwalker!'
  ],

  roundStart: [
    'Round one! The night is still dark. Let the investigation begin!',
    'Round two! Look, the sky is getting a little lighter... and the Christmas lights are fading. Hurry, detectives!',
    'Last round! The sun will rise soon, and the Christmas lights are almost out. This is our last chance!'
  ],

  passRemote: 'Pass the remote to {name}!',

  searchIntro: '{name}, please search {car}. You have three looks!',
  searchIntro2: 'please search {car}. You have three looks!',
  askIntro: [
    '{name}, who would you like to ask about last night?',
    'Time for some questions, {name}. Who shall we ask?'
  ],
  testIntro: '{name}, a little challenge for you! Pass it, and something useful may turn up.',

  foundClue: [
    'Aha! A clue! Into my notebook it goes.',
    'Splendid! Nothing escapes your eyes, young detective!',
    'Magnifique! That is a real clue.'
  ],
  nothing: [
    'Nothing here...',
    'Hmm. Nothing unusual.',
    'Just ordinary things. Nothing suspicious.',
    'Not a single clue here.'
  ],
  // funny things found while searching (never clues: none of them points at anybody)
  finds: [
    { id: 'duck', t: 'A little rubber duck! Quack, quack!' },
    { id: 'sock', t: 'One lost sock... where is the other one?' },
    { id: 'mouse', t: 'A tiny mouse, fast asleep! Shhh, do not wake him.' },
    { id: 'teacup', t: 'A teacup... with cold tea in it. Yuck!' },
    { id: 'key', t: 'An old golden key. What does it open? Nobody knows!' },
    { id: 'yoyo', t: 'A yo-yo! Up and down, up and down...' },
    { id: 'feather', t: 'A long feather. Achoo! It tickles!' },
    { id: 'pinecone', t: 'A pine cone from the North Pole forest.' },
    { id: 'soldier', t: 'A little toy soldier, standing very straight.' },
    { id: 'globe', t: 'A snow globe! Shake it... look at the snow!' },
    { id: 'spider', t: 'A small spider! Do not worry, he is very friendly.' },
    { id: 'ticket', t: 'An old train ticket, from a hundred years ago!' },
    { id: 'button', t: 'A big shiny button. Mr. Whistle checks his coat... phew, not his!' },
    { id: 'top', t: 'A spinning top! Round and round it goes.' },
    { id: 'plane', t: 'A paper aeroplane! Whoosh!' },
    { id: 'balloon', t: 'A red balloon! It floats up to the ceiling.' }
  ],
  // how near the clue is (only when there is a clue in this carriage)
  hot: ['Ooh! Very, very warm! The clue is right next to here!', 'Hot, hot, hot! Look very near this spot!'],
  warm: ['Warm... warmer... The clue is not far away.', 'Getting warm! Keep looking around here.'],
  cold: ['Brrr! Cold. The clue is far from here.', 'Freezing cold! Try the other side.', 'Cold as a snowman. Look somewhere else!'],
  noClueHere: 'Hmm. I don\u2019t think there is a clue in this carriage.',
  star: 'A gold star! Mr. Whistle gives it to you.',
  stars2: 'Two gold stars for you!',

  noLooksLeft: 'No more looks! Never mind, a good detective never gives up.',

  // what people say when they have no clue to give
  sleptWell: {
    papi: 'Sorry, I slept like a log. I was dreaming about swimming in a warm sea!',
    mami: 'I didn\u2019t hear a thing. I was dreaming about my garden full of flowers.',
    adelyn: 'I was fast asleep, dreaming about skating on a frozen lake!',
    ewan: 'I didn\u2019t see anything. I was dreaming about dinosaurs! Rooaar!',
    ander: 'I was sleeping! I dreamed about puppies and water pistols. Squirt!',
    maria: 'I slept very well, thank you. I didn\u2019t see a thing.',
    santi: 'Sorry! I was dreaming about riding my motorbike round and round a racetrack.'
  },

  meeting: [
    'Let us review the evidence...',
    'Now, look at the clues in my notebook. Who could NOT be the sleepwalker?',
    'You may clear up to two people. They will get a Detective\u2019s Helper badge. Choose carefully!'
  ],
  meetingMissed: 'While you were all busy, I spotted something you missed!',
  meetingTip: 'Tip: if you change your mind, choose someone with a badge to take it back.',
  tooMany: 'Patience, mes amis! A good detective clears only two suspects at a time.',
  contradiction: 'Curious... this clue fits none of our remaining suspects! Have we made a mistake, young detectives?',

  accuse: [
    'The sun is about to rise. It is time!',
    'One of you... is the sleepwalker! Talk it over together, then choose.'
  ],
  sure: 'Are you sure it was {name}?',

  // when the family gets it right
  sleepwalk: {
    papi: 'Papi swam all the way down the corridor, doing breaststroke in the air, with his eyes shut tight!',
    mami: 'Mami tiptoed along with the bell, looking for a nice place to plant it, just like a flower in her garden!',
    adelyn: 'Adelyn skated down the corridor in her socks, swish, swoosh, holding the bell like a trophy!',
    ewan: 'Ewan stomped down the train like a dinosaur. Stomp! Stomp! Rooaar! He was still fast asleep!',
    ander: 'Ander crept along on tiptoes, very sneaky, pointing his water pistol at the shadows. Squirt!',
    maria: 'Tía María walked very seriously with her eyes closed, studying the bell as if it were a very interesting eye!',
    santi: 'Tío Santi zoomed down the corridor on an invisible motorbike. Brrrm! Brrrm! Fast asleep!'
  },
  success: [
    'Mr. Whistle clapped his hands. The spell was broken!',
    '{sleepwalk}',
    '{name} rubbed {his} eyes. "Oh! Now I remember!"',
    'And there it was! Ting-a-ling! The bell rang loud and clear, and the Christmas lights shone brighter than ever.',
    'Just as the sun rose, the train stopped on the Rue de Pouilly. They were home!',
    'And far away in the morning sky, they saw Rudolph and Santa\u2019s sleigh flying home, guided by the sound of a little gold bell.',
    '"Well done, detectives," said Mr. Whistle. "Merry Christmas!"'
  ],
  wrong: {
    papi: '"Me?" said Papi. "But I was dreaming about swimming!"',
    mami: '"Me?" said Mami, laughing. "I was dreaming about my garden!"',
    adelyn: '"Me?!" said Adelyn. "I was dreaming about ice skating!"',
    ewan: '"Me?!" said Ewan. "I was dreaming about dinosaurs! Rooaar!"',
    ander: '"Not me!" said Ander. "Squirt!"',
    maria: '"Me?" said Tía María, pushing up her glasses. "I don\u2019t think so!"',
    santi: '"Me?" laughed Tío Santi. "I was busy riding my motorbike in my dreams!"'
  },
  fail: [
    'Oh dear. It was not {name}. The real sleepwalker was {culprit}... and nobody knew!',
    'The sun rose, the train stopped on the Rue de Pouilly, and everyone went home a little sad.',
    'But then they all held hands, and something wonderful happened. They felt warm and happy inside.',
    'Because the real Christmas spirit is not in a bell. It is in a family that loves each other.',
    'And on Christmas morning, under the tree, there was the little gold bell, with a note: "Better luck next time, detectives! Love, Santa."'
  ],
  hidBell: '"I hid the bell in {spot}, in {car}!"',
  notHim: 'Oh dear. It was not {name}.',
  realOne: 'The real sleepwalker was {culprit}... and nobody knew!',
  medals: 'Mr. Whistle has a medal for every detective!',
  theEnd: 'The End. Merry Christmas!',

  medalNames: ['Sharpest Eyes', 'Best Listener', 'Bravest Challenger', 'Star Collector', 'Best Tracker', 'Super Searcher', 'Clever Thinker', 'Kindest Helper', 'Christmas Star'],

  // small challenges: same game (press OK at the right moment), dressed up for each detective
  // the challenges: little games, the same for everyone but easier for the youngest
  minis: {
    catch: { title: 'Catch the presents!', how: 'Move left and right with the arrows. Catch the presents, but not the coal!' },
    memory: { title: 'Train lights', how: 'Watch the lights, then press the same arrows in the same order!' },
    peek: { title: 'Peek-a-boo!', how: 'A snowman peeks out of a window. Press that arrow, quick!' },
    odd: { title: 'Odd one out', how: 'One of these is different! Choose it with the arrows and press OK.' },
    snowball: { title: 'Snowball throw!', how: 'Press OK to throw a snowball at the snowman!' },
    trail: { title: 'Follow the trail', how: 'Use the arrows to follow the glowing footprints. Some trails stop... then try another way!' }
  },
  miniLost: 'Never mind! A real detective always tries again next time.',
  trailIntro: '{name}, look! Glowing footprints on the floor of {car}! Let\u2019s follow them in the dark.',
  trailEnd: 'The trail ends here... and something is hidden!',
  trailStars: 'Two gold stars were hidden at the end of the trail!',
  miniTry: 'Oh no! One more try!',
  testWin: ['Brilliant!', 'Perfect!', 'Wonderful!'],
  testHelp: 'Mr. Whistle gives you a little helping hand... There!',

  tips: {
    choose: 'Use the arrows to choose, and OK to confirm. You can also tap the screen.',
    search: 'Use the arrows to choose where to look, and OK to look there. Three looks!'
  }
};
