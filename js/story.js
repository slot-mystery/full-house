// All the words of the mystery live in this file: story cards, clues, people,
// search rounds, suspects and the ending. {name} becomes the player's name.

// ---------- The opening story cards ----------
const INTRO = [
  {
    art: 'art/intro-1.jpg',
    title: 'Welcome to Little Wickham',
    text: [
      'A small English seaside village with one pub, one pier and one village hall with a leaky roof.',
      'You have come for a quiet few days by the sea, and taken a room above the Fox & Thimble.'
    ]
  },
  {
    art: 'art/intro-2.jpg',
    title: 'The big night',
    text: [
      'Saturday is the annual charity bingo night, in aid of the Village Hall Roof Fund.',
      'The jackpot is £2,000, and for weeks the village has talked of little else.'
    ]
  },
  {
    art: 'art/intro-3.jpg',
    title: 'Maude Thistlewood',
    text: [
      'Maude has called the bingo numbers for thirty years, and she looks after the Roof Fund too.',
      'In all that time nobody has got a wrong number, or a spare penny, past her.'
    ]
  },
  {
    art: 'art/intro-4.jpg',
    title: 'Friday morning',
    text: [
      'Maude is found dead at the foot of the village hall’s cellar steps. Her watch stopped at 10:15 on Thursday night.',
      'And the fund cash box is empty. The £2,000 jackpot, all in £50 notes, has gone.'
    ]
  },
  {
    art: 'art/intro-5.jpg',
    title: 'Constable Pike asks a favour',
    text: [
      'Little Wickham’s only policeman is young, earnest and quite out of his depth. He has noticed that you notice things.',
      '“Would you help me, {name}? Nobody here will talk to a uniform, but they will talk to anyone over a game. Start downstairs in the pub. The Colonel has hardly left the slot machine all week.”'
    ],
    button: 'I’ll help'
  }
];

// ---------- The twelve clues ----------
// The trail points at a woman (Dotty above all) until clues 10 and 11. Nothing
// before then should single out Nigel.
const CLUES = {
  pub1: {
    number: 1,
    title: 'The Colonel’s IOU',
    text: 'The note that fell out of the Colonel’s pocket, in a shaky military hand: “I.O.U. Mrs M. Thistlewood the sum of £300. R. Hargreaves, Col. (Ret’d).”',
    shows: 'The Colonel owed Maude money, and by all accounts he had been avoiding her.'
  },
  pub2: {
    number: 2,
    title: 'The empty bar stool',
    text: '“He only left that stool once on Thursday,” says Bev. “Got up at ten, said he needed some air, and didn’t come back till gone half past. In the rain! When I asked where he’d been, he went red and ordered a sherry.”',
    shows: 'Nobody knows where the Colonel was at 10:15, when Maude’s watch stopped.'
  },
  pub3: {
    number: 3,
    title: 'A note from Maude',
    text: 'Tucked under the tray in Bev’s till is a note in Maude’s neat handwriting: “Bev, keep this safe. Somebody is cheating at the bingo, and SHE is not getting away with it. I shall have it out with HER on Thursday night. M.T.”',
    shows: 'Maude believed a woman was cheating at the bingo, and meant to face her on the very night she died.'
  },
  pier1: {
    number: 4,
    title: 'Maude’s petition',
    text: 'The seagull was sitting on a petition to the council, only slightly pecked: “Close Pemberton’s Amusements! It lowers the tone.” The first signature is M. Thistlewood. So is the handwriting on the rest of it.',
    shows: 'Maude was trying to shut Dotty’s arcade. That gives Dotty a motive.'
  },
  pier2: {
    number: 5,
    title: 'The lady in the hat',
    text: '“That’ll be Mrs. Dobbs,” says Dotty. “Big hat, back row, always wins the jackpot, never stops for tea. And here’s the funny thing. Nobody in the village knows her. Could be anybody under that hat.”',
    shows: 'The lucky winner calls herself Mrs. Dobbs. But who is she really?'
  },
  pier3: {
    number: 6,
    title: 'A very big hat',
    text: 'On a hook inside Dotty’s change booth hangs a very big hat, trimmed with wax cherries. Inside the brim, in biro, it says “Mrs. D.”',
    shows: 'This is Mrs. Dobbs’s hat. So what is it doing in Dotty’s arcade?'
  },
  hall1: {
    number: 7,
    title: 'A slip in the cash box',
    text: 'Stuck in the lid of the empty Roof Fund cash box is a slip of paper: “Borrowed: £150. S. Ashby.”',
    shows: 'The vicar had been borrowing from the Roof Fund. Did Maude find out?'
  },
  hall2: {
    number: 8,
    title: 'The vicar’s receipt',
    text: '“It was for the organ,” says the vicar. “I paid back every penny.” His receipt says “Repaid in full, M.T.” He sighs. “I was practising on it until eleven on Thursday. Several people complained. Nigel had locked the hall at nine and gone home, so poor Maude must have let herself in.”',
    shows: 'The vicar is in the clear. Maude had her own key. Did she let her killer in?'
  },
  hall3: {
    number: 9,
    title: 'Maude’s notebook',
    text: 'Maude’s list of jackpot winners. Mrs. Dobbs has won four of the last six, and every time the last number was 88. Underneath she has written: “Count the balls! And who mends the machine? D. Pemberton.”',
    shows: 'The bingo is rigged, and Maude was asking who could get at the machine. Dotty can.'
  },
  pier4: {
    number: 10,
    title: 'Whose hat?',
    text: '“That’s Enid’s hat. She does Saturday mornings for me.” Dotty unrolls Thursday’s till roll, stamped every few minutes from 10:02 to 11:30. “And I was here, look. So was the Colonel. He sneaks in to play my penny falls. Don’t tell Bev.”',
    shows: 'Dotty and the Colonel were both on the pier at 10:15. They are in the clear. So who is Enid?'
  },
  pub4: {
    number: 11,
    title: 'A £50 note',
    text: 'Bev finds a slip in the till from Thursday: “10:40. Nigel Crane, double brandy. Paid with a £50 note!” Underneath she has added: “Puffing like a steam train.”',
    shows: 'Mrs. Dobbs is Nigel’s sister. And Nigel was not at home on Thursday night. The missing jackpot was all in £50 notes.'
  },
  bingo1: {
    number: 12,
    title: 'A second number 88',
    text: 'Constable Pike empties the bingo machine onto the table and counts. Ninety-one balls. And two of them say 88.',
    shows: 'Somebody slipped in a spare ball tonight, and only the caller goes near the machine.'
  }
};
const CLUE_ORDER = ['pub1', 'pub2', 'pub3', 'pier1', 'pier2', 'pier3', 'hall1', 'hall2', 'hall3', 'pier4', 'pub4', 'bingo1'];

// ---------- The people ----------
// "talk" lines come up in turn each time she taps them. A line with "has" waits
// until that clue is found; a line with "until" stops once that clue is found.
const PEOPLE = {
  pike: { name: 'Constable Pike', art: 'art/pike.jpg' },
  bev: {
    name: 'Bev, the landlady', short: 'Bev', art: 'art/bev.jpg',
    talk: [
      { text: '“You’re the one in the room upstairs. Constable Pike says you’re clever. Have a go on the machine, love, everybody else does.”', until: 'pub1' },
      { text: '“Poor Maude. Thirty years of calling the bingo, and she never once let anybody buy her more than a half.”' },
      { text: '“Nigel from the hall is calling the numbers this Saturday. He’s ever so nervous, bless him.”' },
      { text: '“Maude’s note? I was going to tell you about that. I was! It went clean out of my head.”', has: 'pub3', until: 'pub4' },
      { text: '“That Mrs. Dobbs? Never says a word to me. Never buys a drink, either, which I do call suspicious.”', has: 'pier2', until: 'pub4' }
    ]
  },
  colonel: {
    name: 'Colonel Hargreaves', short: 'The Colonel', art: 'art/colonel.jpg',
    talk: [
      { text: '“Hargreaves. Colonel. Retired. Kindly don’t stand so near the machine, it can sense hesitation.”' },
      { text: '“Avoiding Maude? Nonsense! I was conducting a tactical withdrawal. Several of them.”', has: 'pub1' },
      { text: '“Thursday? A gentleman is entitled to a little air. Thirty-five minutes of it, if he likes.”', has: 'pub2', until: 'pier4' },
      { text: '“Dotty told you? Penny falls, yes. I won fourpence. Not a word to Bev, there’s a good soul.”', has: 'pier4' },
      { text: '“Yes, yes, I owed her three hundred pounds. Fine woman. Terrifying woman. I shall give it to the Roof Fund.”', has: 'pub2' },
      { text: '“Three cherries in 1987. I have been building on that success ever since.”' }
    ]
  },
  dotty: {
    name: 'Dotty Pemberton', short: 'Dotty', art: 'art/dotty.jpg',
    talk: [
      { text: '“Welcome to Pemberton’s! Mind the seagull, he’s had two ice creams and he’s looking for a third.”' },
      { text: '“Four generations of Pembertons have run this arcade. I can mend anything with a slot in it. The bingo machine, too.”' },
      { text: '“All right, Maude wanted us shut. But she still came in every August for a go on the grabber. Said it was research.”', has: 'pier1' },
      { text: '“Hat? What hat? Oh, that hat. Long story, love, and I’ve a bear to deliver.”', has: 'pier3', until: 'pier4' },
      { text: '“Me, Mrs. Dobbs! I shall be laughing about that till Easter.”', has: 'pier4' }
    ]
  },
  vicar: {
    name: 'Reverend Simon Ashby', short: 'The Vicar', art: 'art/vicar.jpg',
    talk: [
      { text: '“Do come in. Mind the bucket. And that bucket. The Roof Fund really is rather urgent.”' },
      { text: '“The Jubilee Bandit was a gift to the parish in 1977. I am told one-armed bandits are quite respectable when they are raising money.”' },
      { text: '“Maude kept the fund to the last penny. One did not like to cross her. One really did not.”', until: 'hall2' },
      { text: '“I feel so much better for having told you. Would you like to hear about the organ?”', has: 'hall2' }
    ]
  },
  nigel: {
    name: 'Nigel Crane', short: 'Nigel', art: 'art/nigel.jpg',
    talk: [
      { text: '“Nigel Crane, caretaker. I locked up at nine on Thursday and went home. I wish I’d stayed, now. I might have heard something.”' },
      { text: '“I’m calling the numbers on Saturday, in Maude’s place. I’ve been practising on the cat.”' },
      { text: '“The bingo machine? Older than I am. Dotty comes over to oil it.”', has: 'hall1' },
      { text: '“Mrs. Dobbs? Never heard of... I mean, yes. Lucky lady. Very lucky. Is that the time?”', has: 'pub4' }
    ]
  },
  // The joke is that nobody ever follows this up. He is not a suspect.
  jeeves: {
    name: 'Jeeves', short: 'The Butler', art: 'art/jeeves.jpg',
    talk: [{ text: '“I hated Maude, and I’m glad that she suffered.”' }]
  }
};

// ---------- The three locations ----------
// Each machine has two prizes on its shelf. Somebody wants each one, and hands
// over (or gives away) a clue when they get it:
//   for: who gets it; ask: how they ask; pike: Constable Pike's reminder;
//   won: on winning it; give: the button; given: what happens next.
// Search spots: x and y are percentages across and down the background picture.
const LOCATIONS = {
  pub: {
    name: 'The Fox & Thimble', short: 'the pub', bg: 'art/bg-pub.jpg', clues: ['pub1', 'pub2', 'pub3'],
    people: ['bev', 'colonel'],
    welcome: '“Bev the landlady hears everything,” says Constable Pike, “and the Colonel hasn’t moved from that slot machine all week. Let’s find out why.”',
    prizes: [
      {
        art: 'port',
        name: 'Bottle of port',
        for: 'colonel',
        ask: '“See that bottle of port on the prize shelf? I have been trying to win it since 1987. I shall not leave this stool until somebody does.”',
        pike: 'The Colonel won’t budge until somebody wins that port, {name}. I’d like to know what’s got him so rattled.',
        won: 'The machine clunks, thinks about it, and hands over a very dusty bottle of port.',
        give: 'Give it to the Colonel',
        given: [
          '“Good Lord. You’ve done it!” The Colonel leaps off his stool and salutes the bottle.',
          'A folded note flutters out of his pocket and lands by your foot.'
        ]
      },
      {
        art: 'jug',
        name: 'Toby jug',
        for: 'bev',
        ask: '“That Toby jug on the prize shelf was my mum’s. The brewery man put it up there by mistake, and rules are rules. Win it back for me, love, and I’ll tell you all about the Colonel and Thursday night.”',
        pike: 'Bev knows something about Thursday night. Let’s win back her mum’s Toby jug.',
        won: 'Down from the shelf comes the Toby jug. It looks a little like the Colonel.',
        give: 'Give it to Bev',
        given: [
          '“Mum’s jug! Oh, come here, you.” Bev hugs you, then the jug, then you again.',
          '“Now then. A promise is a promise.”'
        ]
      }
    ],
    searchIntro: 'Bev has gone upstairs to find a safe shelf for the jug. Quick, have a look round! Tap the things that catch your eye.',
    spots: [
      { x: 21, y: 50, label: 'Wine bottles', text: 'Nothing but dust, and some chips somebody hid behind the port.' },
      { x: 32.7, y: 33, label: 'Painting', text: 'It’s hung over a hole in the plaster. There are chips in the hole.' },
      { x: 41, y: 55, label: 'Bev’s till', clue: true, prop: 'till' },
      { x: 62.6, y: 55, label: 'Slot machine', text: 'A few chips have rolled underneath. The Colonel will be livid.' },
      { x: 51.5, y: 80, label: 'Bar stool', text: 'The Colonel’s stool. There are chips down the side of the cushion.' }
    ],
    done: '“A woman!” says Constable Pike, writing it down twice. “And Bev never said a word about that note. I think we should talk to Dotty Pemberton, too, at the arcade on the pier. She and Maude never got on.”'
  },
  pier: {
    name: 'Pemberton’s Amusements', short: 'the pier', bg: 'art/bg-pier.jpg', clues: ['pier1', 'pier2', 'pier3'],
    people: ['dotty'],
    welcome: '“I’m not allowed in the arcade when I’m on duty,” says Constable Pike sadly. “But you are. Dotty Pemberton owns the place. Watch out for the seagull.”',
    prizes: [
      {
        art: 'fish',
        name: 'Bag of fish',
        for: 'gull',
        ask: '“That seagull has been sitting on those papers since Friday, and he bites,” says Dotty. “He’d shift for the bag of fish on the prize shelf. Mind you, so would I.”',
        pike: 'That seagull is sitting on some papers, {name}. Win the bag of fish and he might move. I’m not asking him again.',
        won: 'The machine drops a bag of fish into the tray. Outside, a seagull stops what it is doing.',
        give: 'Give it to the seagull',
        given: [
          'The seagull looks at the bag. It looks at you. It takes the bag and leaves, without a word of thanks.',
          'The papers it was sitting on are still warm.'
        ]
      },
      {
        art: 'bear',
        name: 'Giant teddy bear',
        for: 'dotty',
        ask: '“Somebody cheating at the bingo? Ooh, I could tell you a thing or two. But I promised the kiddies’ party a giant teddy bear, and the only one I’ve got is stuck on that prize shelf. Win it for me?”',
        pike: 'Dotty knows something about the bingo. She needs that giant teddy bear for the kiddies’ party.',
        won: 'The giant teddy bear topples off the shelf and very nearly takes you with it.',
        give: 'Give it to Dotty',
        given: [
          '“Look at the size of him! The kiddies will go wild.” Dotty shakes the bear by the paw.',
          '“Right then. The bingo.”'
        ]
      }
    ],
    searchIntro: 'Dotty is squeezing the bear through the office door. Have a look round the pier! Tap the things that catch your eye.',
    spots: [
      { x: 21, y: 53, label: 'End of the pier', text: 'A fisherman has left his lucky chips behind. Not that lucky, then.' },
      { x: 37.5, y: 56, label: 'Change booth', clue: true },
      { x: 63, y: 38, label: 'Lamp post', text: 'The seagull has been keeping chips up here. The other kind too.' },
      { x: 60, y: 77, label: 'Boardwalk', text: 'There are chips between the planks. You fish them out with a hairpin.' },
      { x: 80, y: 66, label: 'Railings', text: 'Somebody’s bucket and spade, and a few chips in the bucket.' }
    ],
    done: '“Dotty has the hat!” gasps Constable Pike. “But you can’t arrest somebody for a hat. I’ve looked it up. Let’s go and see where it happened. The vicar can let us into the village hall.”'
  },
  hall: {
    name: 'The Village Hall', short: 'the hall', bg: 'art/bg-hall.jpg', clues: ['hall1', 'hall2', 'hall3'],
    people: ['vicar', 'nigel', 'jeeves'],
    welcome: '“This is where it happened,” whispers Constable Pike. “The old machine is raising money for the roof, so nobody will mind if you play it.”',
    prizes: [
      {
        art: 'torch',
        name: 'Torch',
        for: 'pike',
        ask: '“I need to look down those cellar steps, {name}, but it’s pitch dark and I dropped my torch in the sea. There’s one on the prize shelf. I’d win it myself, but I’m in uniform.”',
        pike: 'If we had that torch from the prize shelf, we could see what’s down in the cellar.',
        won: 'Out pops a big red torch. It even has batteries, which the vicar calls a small miracle.',
        give: 'Give it to Constable Pike',
        given: [
          'Constable Pike shines the torch down the cellar steps, and then into his own eyes.',
          '“There’s something in the corner. It’s the cash box from the Roof Fund! Empty. But there’s something stuck in the lid.”'
        ]
      },
      {
        art: 'teapot',
        name: 'Brown teapot',
        for: 'vicar',
        ask: '“That slip of paper. Oh dear. I can explain, but not without tea, and my teapot leaks as badly as the roof. There is a rather nice one on the prize shelf.”',
        pike: 'The vicar has gone rather pink. Win him that teapot and I think he’ll get something off his chest.',
        won: 'The machine rattles, whistles, and presents you with a handsome brown teapot.',
        give: 'Give it to the vicar',
        given: [
          '“How very kind! And it doesn’t drip.” The vicar pours three cups and stirs his for a long time.',
          '“I suppose I had better tell you.”'
        ]
      }
    ],
    searchIntro: 'The vicar has gone to fill the new teapot, and Nigel is out. Have a look round! Tap the things that catch your eye.',
    spots: [
      { x: 18.5, y: 60, label: 'Front doors', text: 'Under the mat: chips, and a parish newsletter from 1994.' },
      { x: 27, y: 48, label: 'Loudspeaker', text: 'It rattles because there are chips inside it. That explains the carols.' },
      { x: 41, y: 74, label: 'Tea table', text: 'Under the tablecloth: chips, and most of a scone.' },
      { x: 63.5, y: 42, label: 'Stage curtain', clue: true },
      { x: 77.5, y: 57, label: 'Side door', text: 'A mop, a bucket, another bucket, and some chips in the second bucket.' }
    ],
    done: '“The petition, the hat, and now the machine,” says Constable Pike. “It all points to Dotty. You’d better ask her about that hat, {name}. I’ll stand by the door in case she makes a run for it.”'
  }
};
const LOCATION_ORDER = ['pub', 'pier', 'hall'];

// ---------- Dotty's bingo ----------
// One card, played on the pier before the look around. Win or lose, the story goes on.
const PIER_BINGO = {
  prizes: [50, 100], // one line, two lines
  rivals: ['The lady from Leeds', 'The seagull'],
  invite: [
    '“If you’re after a bingo cheat, love, you’d better see how it’s played,” says Dotty. “I run a little game of my own out here. Sit yourself down.”',
    'You get one card. When one of your numbers is called, tap it. Five in a line wins, in any direction, and then it’s two lines.',
    '“Mind your chips. The seagull’s playing.”'
  ],
  start: '“Eyes down!” calls Dotty. Tap each number on your card when it comes up.',
  resume: '“Back again? Eyes down, then!” calls Dotty.',
  // What is going on around the table, by call number.
  chatter: {
    4: '“Ninety balls, and only one of each,” says Dotty. “I count them every Monday.”',
    9: 'The lady from Leeds has brought her own pen, a spare pen, and a lucky gnome.',
    20: 'The seagull is not looking at its card. The seagull is looking at your chips.',
    26: '“No conferring with the gnome, please,” says Dotty.',
    32: 'The seagull has eaten its pen.',
    38: 'The lady from Leeds has given the gnome a stern talking-to.',
    45: '“Anybody want a cup of tea? No? Just the seagull, then,” says Dotty.',
    52: 'The gnome has been turned to face the wall.',
    58: '“Longest game since 1996,” says Dotty happily.'
  },
  gullAt: 14, // the call after which the seagull lands on her card
  gull: 'The seagull has sat down on your card. Tap it to shoo it off!',
  shooed: 'The seagull leaves with great dignity, and somebody’s sandwich.',
  shouts: ['The lady from Leeds shouts for a line!', 'The seagull squawks for a line, and Dotty checks its card twice!'],
  line: '“A line for {name}!” shouts Dotty.',
  won: '“Two lines for {name}! Well played, love,” says Dotty. “You’ve got the eye for it. If anybody’s fiddling the bingo, you’ll spot them.”',
  lost: [
    '“Two lines for the lady from Leeds!” says Dotty, and the gnome gets a kiss. “Never mind, {name}. You’ve got the eye for it. If anybody’s fiddling the bingo, you’ll spot them.”',
    '“Two lines for the seagull,” sighs Dotty. “That’s three weeks running. Never mind, {name}. You’ve got the eye for it, and he’s only got the beak.”'
  ]
};

// ---------- The beach ----------
// Somewhere to wander, open from the start. Nothing here matters to the case.
// x and y are percentages across and down the picture.
const BEACH = {
  name: 'The Beach', bg: 'art/bg-beach.jpg',
  intro: 'The tide is out and there’s nobody about. Have a wander.',
  spots: [
    { id: 'herring', art: 'herring', x: 58, y: 70, label: 'Something red' },
    { id: 'bottle', art: 'bottle', x: 57, y: 45, label: 'Bottle' },
    { id: 'pool', art: 'crab', x: 40, y: 66, label: 'Rock pool' },
    { id: 'stones', art: 'stones', x: 24, y: 80, label: 'Skim a stone' }
  ],
  herring: {
    text: 'It is a herring, and it is bright red. Tied to its tail is a label that says “IMPORTANT CLUE” in very large letters.',
    shows: 'What this proves: nothing whatsoever. It’s a red herring.',
    pike: '“A fish! And it’s red!” Constable Pike is writing so fast that his pencil snaps. “This changes everything, {name}.” He pops it in his pocket, where it will stay for the rest of the case.',
    gone: 'Just a damp patch now. Constable Pike has the herring, and you can tell.'
  },
  bottle: [
    'The message says: “Help! Stuck on a desert island. Weather lovely. No hurry.”',
    'There’s something on the back: “P.S. If you are the seagull, I want my sandwich returned.”'
  ],
  pool: [
    'A small crab looks up at you. It didn’t see anything on Thursday either.',
    'You ask the crab about the missing £2,000. It walks off sideways, which is just what a guilty crab would do.',
    'The crab has pulled a bit of seaweed over its head. This interview is over.'
  ],
  record: 11 // skips, set by Maude
};

// ---------- Loose ends ----------
// Once all three places are done she goes back to ask two more questions, in
// this order. This is where the story turns round.
const FOLLOW_UPS = [
  {
    clue: 'pier4', loc: 'pier', who: 'dotty', note: 'Whose hat is it?',
    map: '“It all points to Dotty, {name}. Let’s go back to the pier and ask her about that hat.”',
    given: ['“You think I’m Mrs. Dobbs? Me?” Dotty laughs so much that the seagull joins in.', '“Oh, you daft thing. Come here and look at this.”'],
    done: '“Not Dotty, then, and not the Colonel,” says Constable Pike, crossing things out. “But who is Enid? I don’t know an Enid. Bev knows everybody. Back to the pub!”'
  },
  {
    clue: 'pub4', loc: 'pub', who: 'bev', note: 'Ask about Enid',
    map: '“Who on earth is Enid? Bev will know, {name}. Let’s go back to the pub.”',
    given: ['“Enid from the arcade? That’s Enid Crane, love. Nigel’s sister. So SHE’S the one under that hat!”', 'Bev stops polishing. “Nigel. Now that reminds me of something.”'],
    done: '“He told everybody he went home at nine!” says Constable Pike. “But we need proof, and he’s calling the numbers tonight. Get your cards, {name}, watch the numbers, and count the balls!”'
  }
];

// ---------- The suspects' pages in the notebook ----------
// Notes appear once their clue is found (no "has" means from the start).
const SUSPECTS = {
  colonel: {
    role: 'Retired army officer. Never far from the pub’s slot machine.',
    accusedBy: 'pub2', clearedBy: 'pier4',
    notes: [
      { has: 'pub1', text: 'He owed Maude £300 and had been avoiding her.' },
      { has: 'pub2', text: 'He left the pub from 10:00 until after 10:30 on Thursday, and won’t say why.' },
      { has: 'pier4', text: 'He was on the pier, playing Dotty’s penny falls.' }
    ],
    wrong: '“Are you quite sure, {name}? He was on the pier at a quarter past ten, winning fourpence. Dotty saw him.”'
  },
  dotty: {
    role: 'Owner of Pemberton’s Amusements on the pier.',
    accusedBy: 'pier3', clearedBy: 'pier4',
    notes: [
      { has: 'pier1', text: 'Maude wanted the council to close her arcade.' },
      { has: 'pier3', text: 'Mrs. Dobbs’s hat was hanging in her change booth.' },
      { has: 'hall3', text: 'She mends the bingo machine.' },
      { has: 'pier4', text: 'The hat is Enid’s. And her till roll shows she was at work from 10:02 until 11:30.' }
    ],
    wrong: '“Are you quite sure, {name}? The till roll says she was cashing up on the pier at a quarter past ten.”'
  },
  vicar: {
    role: 'Vicar, and chair of the village hall committee.',
    clearedBy: 'hall2',
    notes: [
      { has: 'hall1', text: 'He borrowed £150 from the Roof Fund.' },
      { has: 'hall2', text: 'It paid for the organ. Maude signed it off as repaid in full.' },
      { has: 'hall2', text: 'The village heard him practising until eleven on Thursday.' }
    ],
    wrong: '“Are you quite sure, {name}? He paid the money back, and the whole village heard him at the organ until eleven. I still can’t get it out of my head.”'
  },
  nigel: {
    role: 'Hall caretaker. Calling the bingo in Maude’s place.',
    accusedBy: 'pub4',
    notes: [
      { has: 'hall2', text: 'He locked the hall at 9:00 on Thursday and went home.' },
      { has: 'pub4', text: 'But he was in the pub at 10:40, out of breath, with a £50 note.' },
      { has: 'pub4', text: '“Mrs. Dobbs”, who keeps winning, is his sister Enid.' },
      { has: 'bingo1', text: 'There was a spare 88 in the machine while he was calling.' }
    ]
  }
};
const SUSPECT_ORDER = ['colonel', 'dotty', 'vicar', 'nigel'];

// ---------- Bingo night ----------
const FINALE = {
  // Her two cards, which are also on the poster (tools/prepare-art.ps1). 0 is the
  // free square. Both of her lines are diagonals, and the second includes 88.
  cards: [
    [
      [12, 25, 52, 60, 75],
      [3, 22, 49, 58, 78],
      [13, 27, 0, 59, 81],
      [11, 20, 44, 57, 84],
      [5, 24, 54, 55, 88]
    ],
    [
      [16, 34, 51, 62, 89],
      [7, 31, 46, 69, 79],
      [8, 30, 0, 63, 87],
      [15, 33, 37, 66, 80],
      [6, 21, 50, 61, 73]
    ]
  ],
  // The fixed draw. 88 comes out 6th, her first line is ready at 20 and her
  // second at 35. Then Nigel calls 88 again.
  draw: [1, 45, 27, 16, 73, 88, 30, 63, 50, 8, 11, 66, 4, 39, 56, 21, 47, 77, 12, 31,
         84, 5, 57, 41, 69, 13, 34, 80, 75, 2, 44, 36, 17, 62, 22, 71, 25, 55, 7, 88],
  lineAt: 20,
  twoLinesAt: 35,
  linePrize: 100,
  twoLinesPrize: 250
};

const BINGO_CALLS = [null,
  'Kelly’s eye', 'One little duck', 'Cup of tea', 'Knock at the door', 'Man alive', 'Half a dozen', 'Lucky seven', 'Garden gate', 'Doctor’s orders', 'Downing Street',
  'Legs eleven', 'One dozen', 'Unlucky for some', 'Valentine’s Day', 'Young and keen', 'Never been kissed', 'Dancing queen', 'Coming of age', 'Goodbye teens', 'One score',
  'Key of the door', 'Two little ducks', 'The Lord is my shepherd', 'Two dozen', 'Duck and dive', 'Half a crown', 'Gateway to heaven', 'In a state', 'Rise and shine', 'Burlington Bertie',
  'Get up and run', 'Buckle my shoe', 'Fish, chips and peas', 'Ask for more', 'Jump and jive', 'Three dozen', 'More than eleven', 'Christmas cake', 'All the steps', 'Life begins',
  'Time for fun', 'Winnie the Pooh', 'Down on your knees', 'Droopy drawers', 'Halfway there', 'Up to tricks', 'Four and seven', 'Four dozen', 'PC forty-nine', 'Half a century',
  'Tweak of the thumb', 'Weeks in a year', 'Stuck in the tree', 'Clean the floor', 'Snakes alive', 'Was she worth it?', 'All the beans', 'Make them wait', 'Brighton line', 'Five dozen',
  'Baker’s bun', 'Tickety-boo', 'Tickle me', 'Red raw', 'Old age pension', 'Clickety-click', 'Made in heaven', 'Saving grace', 'Either way up', 'Three score and ten',
  'Bang on the drum', 'Six dozen', 'Queen bee', 'Candy store', 'Strive and strive', 'Trombones', 'Sunset strip', 'Heaven’s gate', 'One more time', 'Eight and blank',
  'Stop and run', 'Straight on through', 'Time for tea', 'Seven dozen', 'Staying alive', 'Between the sticks', 'Torquay in Devon', 'Two fat ladies', 'Nearly there', 'Top of the shop'
];

// ---------- The ending ----------
const ENDING = [
  {
    art: 'art/nigel.jpg',
    title: 'Nigel Crane',
    text: [
      'The hall goes very quiet. Something small and round drops out of Mrs. Dobbs’s hat, but it is only a mint.',
      '“All right,” says Nigel. “It was me. I kept a spare 88 in my pocket, and dropped it in whenever Enid needed one more number.”'
    ]
  },
  {
    art: 'art/intro-4.jpg',
    title: 'What happened on Thursday',
    text: [
      'Maude let herself in to wait for Mrs. Dobbs. It was Nigel who came instead, and she guessed the rest. They quarrelled at the top of the cellar steps, and he pushed her.',
      '“I took the jackpot so it would look like a robbery. Then I needed a brandy.” And he paid for it with one of the missing £50 notes.'
    ]
  },
  {
    art: 'art/bg-hall.jpg',
    title: 'The Roof Fund',
    text: [
      'The money turns up in a biscuit tin in the caretaker’s cupboard, short of exactly one double brandy. The Colonel makes up the difference, and pays his £300 as well.',
      '“They’re giving me a commendation,” says Constable Pike. “I told them it was you, {name}. They said I was being modest.”'
    ]
  },
  {
    art: 'art/bg-bingo.jpg',
    title: 'One last game',
    text: [
      'Nobody wants to go home. So the vicar puts ninety balls back in the machine, counts them twice, and the village finishes the game in Maude’s honour.',
      'When number 88 comes out, just the once, the whole hall stands up and cheers.'
    ],
    button: 'The end'
  }
];
