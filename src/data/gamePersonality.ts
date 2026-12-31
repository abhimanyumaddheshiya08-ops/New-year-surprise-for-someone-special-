export type GameReactionKind =
  | 'welcome'
  | 'start'
  | 'win'
  | 'lose'
  | 'closeCall'
  | 'newBest'
  | 'levelUp'
  | 'replay';

export interface GameReactionPool {
  welcome: string[];
  start: string[];
  win: string[];
  lose: string[];
  closeCall: string[];
  newBest: string[];
  levelUp: string[];
  replay: string[];
}

const DEFAULT_POOL: GameReactionPool = {
  welcome: [
    'Welcome back champion! Focus on, tension off.',
    'Aaj high score todna hai ya bas masti mode? Dono allowed hai!',
    'Ready ho? Warm-up round mein hi dhoom macha dena.',
  ],
  start: [
    'Chalo shuru karte hain—calm hands, sharp eyes!',
    'Game ON! Ab screen ko pata chalega asli player aa gayi.',
    'No rushing, enjoy the rhythm and rack up those points!',
  ],
  win: [
    'Arre waaah! Mission cleared cleanly—respect!',
    'Trophy secured! Ab agar mann kare toh Endless mode mein flex karo.',
    'Smooth victory! Bilkul pro vibes aa rahi hain.',
  ],
  lose: [
    'Koi baat nahi! Practice round count kar lo aur phir try karo.',
    'Oops, almost there! Ek chhota reset aur phir comeback.',
    'Legends sirf quit nahi karte—ek aur round toh banta hai!',
  ],
  closeCall: [
    'Uff! Itna close tha—bas thoda sa aur push chahiye tha!',
    'Target haath se phisal gaya last second pe. Next round pakka tera hai!',
    'So close! Ab comeback story start hone wali hai.',
  ],
  newBest: [
    'NEW PERSONAL BEST! Purana record official history ban gaya!',
    'Record toot gaya! Aaj khud ko hi tough competition de rahi ho!',
    'Brand new high score! Ye wala genuinely earned hai.',
  ],
  levelUp: [
    'Level up! Speed badhi hai par skills bhi kam nahi.',
    'Next stage unlocked! Steady hands rakho.',
    'Nice cascade—agle round mein aur bonus milne wale hain!',
  ],
  replay: [
    'Round two! Is baar smarter moves.',
    'Fresh board, fresh luck—chalo phir shuru!',
    'Comeback mode activated! Enjoy the rematch.',
  ],
};

export const GAME_REACTIONS: Record<string, Partial<GameReactionPool>> = {
  'candy-blast': {
    welcome: [
      'Meethe sweets, tricky swaps—aur unlimited cascades!',
      'Sweet Vault ki kitchen khul gayi hai. Ready for sugar chaos?',
      'Combos dhoondho, board hilao, trophy le jaao!',
    ],
    start: [
      'Match 3 se zyada mile toh maze hi maze!',
      'Sweet swaps start! Har cascade extra khushi dega.',
    ],
    win: [
      'Sugar rush complete! Poora Royal Candy Arcade clap kar raha hai.',
      'Kya cascades the! Trophy pakki aur Endless mode open.',
      'Sweetest victory ever! Ab high score ko sky tak le jao.',
    ],
    lose: [
      'Moves khatam ho gaye par sweets abhi bhi wait kar rahi hain!',
      'Koi na, candy board ne thoda attitude dikhaya. Rematch?',
    ],
    closeCall: [
      'Bas ek chhota combo aur goal clear ho jaata! Uff!',
      'Itna kareeb! Sugar stars almost align ho gaye the.',
    ],
    newBest: [
      'Sweetest new high score! Bakery mein photo lagne wali hai!',
      'New personal best in Candy Blast—legendary cascades!',
    ],
    levelUp: [
      'Naya candy wave! +8 moves mil gaye—keep chaining!',
    ],
  },
  'fruit-slice': {
    welcome: [
      'Ninja reflexes ready? Bombs se bachke rehna bas!',
      'Fruit salad banega aaj—stylish style mein!',
      'Swipe fast, combos build karo, aur fireworks dekho.',
    ],
    start: [
      'Blade ready! Flying fruits pe zero mercy.',
      'Smooth swipes only—bomb dikhte hi haath rok lena!',
    ],
    win: [
      'Fruit Ninja bhi pause karke dekh raha hoga! Mission cleared!',
      'Clean slices, massive combos—trophy officially yours!',
    ],
    lose: [
      'Bomb ne ambush kar diya! Next round sharp aankhein rakhna.',
      'Juice toh ban gaya, par score target abhi baki hai!',
    ],
    closeCall: [
      'Bas kuch hi fruits aur slice karne the! Super close run.',
    ],
    newBest: [
      'Naya slicing record! Kitchen ka undisputed crown mil gaya!',
    ],
  },
  'bubble-shooter': {
    welcome: [
      'Angles check karo—walls se bounce karane mein asli maza hai!',
      'Colour match ready? Sky clear karke jackpot loot lo.',
    ],
    start: [
      'Aim calm rakho aur clusters target karo!',
      'Ricochet shots try karo—double satisfying lagta hai.',
    ],
    win: [
      'Aasmaan bilkul crystal clear kar diya! Shabash!',
      'Precision level: 100! Mission trophy unlocked.',
    ],
    lose: [
      'Bubbles ne neeche tak bheed laga li! Ek clean comeback try karo.',
      'Shots khatam ho gaye—agle round mein top clusters girao!',
    ],
    closeCall: [
      'Bas ek cluster aur girta toh victory pakki thi!',
    ],
    newBest: [
      'New bubble-popping record! Sniper aim confirmed!',
    ],
  },
  'wonderland-runner': {
    welcome: [
      'Sneakers tight? Double-jump se sab gates udane hain!',
      'Starlight track ready hai—bas timing apni friend hai.',
    ],
    start: [
      'Bhaago! Stars pakdo aur gates ke upar se glide karo.',
      'Double jump yaad rakhna—life saver hota hai!',
    ],
    win: [
      'Finish line se aage nikal gayi! Smooth runner vibes!',
      'Trophy cleared! Ab Endless track pe mileage badhao.',
    ],
    lose: [
      'Chhota sa trip ho gaya—even champs fall once!',
      'Gate ne surprise entry maari! Next run smooth niklega.',
    ],
    closeCall: [
      'Finish goal almost touch kar liya tha! So close!',
    ],
    newBest: [
      'Fastest distance record! Naya Candy Kingdom marathon queen!',
    ],
  },
  'brick-breaker': {
    welcome: [
      'Rainbow brick wall waiting hai. Angle game strong rakhna!',
      'Ball ko drop mat hone dena—baaki sab automatic glow karega.',
    ],
    start: [
      'Launch! Corner shots lagao toh pura row udd jaata hai.',
    ],
    win: [
      'Poora rainbow wall saaf kar diya! Classic arcade legend!',
      'Clean paddle control—trophy sealed!',
    ],
    lose: [
      'Ball ne thoda sneak-out kar liya! Ek aur try mein tod denge.',
    ],
    closeCall: [
      'Sirf thode se bricks bache the! Almost clean sweep.',
    ],
    newBest: [
      'Brand new Brick Breaker high score! Solid reflexes!',
    ],
  },
  'pop-monsters': {
    welcome: [
      'Cutie monsters pop ho rahe hain—crown wale bonus miss mat karna!',
      'Bombs skip karo, smiles bop karo—x10 streak pakki!',
    ],
    start: [
      'Fast fingers mode ON! Gold crowns priority hain.',
    ],
    win: [
      'Monsters ne officially haar maan li! Mission cleared!',
      'Lightning taps! Trophy unlocked cleanly.',
    ],
    lose: [
      'Round pause ho gaya, par monsters abhi bhi chhup ke dekh rahe hain.',
    ],
    closeCall: [
      'Arre wah, target ke bilkul gate pe pahunch gayi thi!',
    ],
    newBest: [
      'New bop record! Monsters ab chup-chaap baithenge!',
    ],
  },
  'fruit-merge': {
    welcome: [
      'Arre wait… fruit gir gaya? Koi baat nahi, phir se try karo!',
      'Double watermelons fuse kiya toh +500 supernova milega!',
      'Physics puzzle time—chhote fruits ko safe side rakho.',
    ],
    start: [
      'Careful drop karo—matching pairs ek doosre ke paas rakho!',
    ],
    win: [
      'Kya fusion mastery hai! Trophy achieved.',
      'Super juicy win! Ab giant watermelon combo chase karo.',
    ],
    lose: [
      'Basket overflow ho gaya! Next drop thoda neat stack karna.',
      'Gravity jeet gayi is baar—par next round tera hai!',
    ],
    closeCall: [
      'Super close! Ek aur merge hota toh mission complete tha.',
    ],
    newBest: [
      'NEW RECORD in Fruit Merge! Physics ko bhi impress kar diya!',
    ],
  },
  'ball-sort': {
    welcome: [
      'Brain chill mode! Colors sort karo aur tubes chamkao.',
      'Koi timer pressure nahi—bas smart moves aur clean Undo.',
    ],
    start: [
      'Khali tube apna best friend hai—use it wisely!',
    ],
    win: [
      'Masterpiece sorting! Sab colors ekdum neat aur tidy.',
      'Level queen! Mind sharp aur trophy locked.',
    ],
    lose: [
      'Tubes thode ulajh gaye—undo ya restart karke fresh solve karo!',
    ],
    closeCall: [
      'Bas 1–2 moves aur sahi baithte toh tube set ho jaati!',
    ],
    newBest: [
      'Highest Ball Sort score yet! Pure puzzle elegance.',
    ],
    levelUp: [
      'Tube sorted! Agla level aur bhi satisfying hone wala hai.',
    ],
  },
  'triple-tile': {
    welcome: [
      'Tray mein 7 se zyada tiles mat bharna—3 same charms milate raho!',
      'Calm eyes, satisfying matches—3D deck ready hai.',
    ],
    start: [
      'Pehle top layer clear karo taaki hidden tiles khulein!',
    ],
    win: [
      'Wave pe wave clear! Cleanest tile match victory.',
      'Tray bilkul light aur trophy pocket mein!',
    ],
    lose: [
      'Tray full ho gaya! Agli baar pehle pairs ke saath triple check karna.',
    ],
    closeCall: [
      'Sirf ek triple aur mil jaata toh tray bach jaati!',
    ],
    newBest: [
      'Naya Triple Tile record! Sharp eye award confirmed!',
    ],
    levelUp: [
      'Wave clear! Agla bigger deck aa raha hai—ready?',
    ],
  },
  'sky-jump': {
    welcome: [
      'Chalo cloud pe bounce karke deep space touch karte hain!',
      'Spring clouds miss mat karna—free rocket boost milta hai.',
    ],
    start: [
      'Left-right slide smooth rakho, coins pakadte raho!',
    ],
    win: [
      'Starlight altitude reached! Official sky traveler!',
      'Up, up & victory! Mission cleared.',
    ],
    lose: [
      'Cloud ne thoda slide de diya—soft landing! Dobara udein?',
    ],
    closeCall: [
      'Bahut oopar tak pahunch gayi thi! Next jump se record pakka.',
    ],
    newBest: [
      'New highest altitude! Clouds ko neeche chhod diya!',
    ],
  },
  'mini-racer': {
    welcome: [
      'Seatbelt? Check! 3-lane night turbo track ready hai.',
      'Smooth lane shifts, coins collect karo, traffic ko bye bolo!',
    ],
    start: [
      'Ignition ON! Traffic gaps pe aankh rakhna.',
    ],
    win: [
      'Checkered flag! Turbo queen ne race jeet li!',
      'Zero drama, pure speed—mission cleared.',
    ],
    lose: [
      'Chhota sa bumper touch! Pit stop leke phir track pe aao.',
    ],
    closeCall: [
      'Finish line almost headlights mein aa gayi thi!',
    ],
    newBest: [
      'Naya lap record! Speedometer khush ho gaya!',
    ],
  },
  'pinball-party': {
    welcome: [
      'Classic arcade nostalgia! Dono flippers ready rakho.',
      'Glowing bumpers chain karo aur jackpot ring tod do.',
    ],
    start: [
      'Ball launch! Timing ke saath flip marna—button mash kam!',
    ],
    win: [
      'JACKPOT PARTY! Poora arcade light up ho gaya!',
      'Pinball wizard energy! Mission cleared cleanly.',
    ],
    lose: [
      'Ball beech se nikal gayi—har legend ko ek drain milta hai!',
    ],
    closeCall: [
      'Jackpot bas ek bumper bounce door tha!',
    ],
    newBest: [
      'All-time high Pinball score! Lights, camera, confetti!',
    ],
  },
  'rhythm-tiles': {
    welcome: [
      'Headphones laga lo toh double maza! Gold bar pe tap karna.',
      'D-F-J-K ya direct 4 lanes tap—beat ko feel karo!',
    ],
    start: [
      'Beat start! Perfect hits se combo x10 chamkega.',
    ],
    win: [
      'Pure musical magic! Crowd standing ovation de rahi hai.',
      'Rhythm flawless! Trophy officially yours.',
    ],
    lose: [
      'Thoda sa beat miss hua—replay dabao aur groove wapas lao!',
    ],
    closeCall: [
      'Tempo almost end tak pakad liya tha! Next jam mein pakka.',
    ],
    newBest: [
      'Highest Rhythm score yet! Golden ears confirmed!',
    ],
  },
  'tower-stack': {
    welcome: [
      'Steady breath, perfect drop—city ka sabse ooncha tower banana hai!',
      'Perfect align pe block bada hota jaata hai. Patience wins.',
    ],
    start: [
      'Tap ya Space jab block bilkul center mein ho!',
    ],
    win: [
      'Skyscraper unlocked! Clouds ke upar se view kaisa hai?',
      'Architectural masterpiece! Trophy sealed.',
    ],
    lose: [
      'Thoda sa side slide ho gaya—par tower abhi bhi cool lag raha tha!',
    ],
    closeCall: [
      'Bas 2–3 layers aur align ho jaate toh record tod deti!',
    ],
    newBest: [
      'Brand new skyline record! Tallest sugar tower in Candy Kingdom!',
    ],
  },
  'balloon-pop': {
    welcome: [
      'Party skies open hain! Star aur gift balloons pakdo, bombs chhodo!',
      'Halka, fun aur full colourful pops!',
    ],
    start: [
      'Rainbow balloons bonus dete hain—fast fingers ready!',
    ],
    win: [
      'Poora sky confetti se bhar gaya! Mission cleared!',
      'Pop queen! Trophy cleanly won.',
    ],
    lose: [
      'Party pause ho gayi—kabhi bhi fresh balloons ke saath wapas aao!',
    ],
    closeCall: [
      'Bas thode aur gift balloons phodti toh trophy mil jaati!',
    ],
    newBest: [
      'New Balloon Pop high score! Best party energy ever!',
    ],
  },
};

const lastPicked = new Map<string, number>();

export function pickGameReaction(gameId: string, kind: GameReactionKind): string {
  const custom = GAME_REACTIONS[gameId]?.[kind];
  const pool = custom && custom.length > 0 ? custom : DEFAULT_POOL[kind];
  if (pool.length === 1) return pool[0];

  const key = `${gameId}:${kind}`;
  const prevIdx = lastPicked.get(key) ?? -1;
  let nextIdx = Math.floor(Math.random() * pool.length);
  if (nextIdx === prevIdx) {
    nextIdx = (nextIdx + 1) % pool.length;
  }
  lastPicked.set(key, nextIdx);
  return pool[nextIdx];
}

/** Estimated real playtime for each game's Win/Loss Mission task (2–10 minutes) */
export const GAME_DURATION_LABELS: Record<string, string> = {
  'candy-blast': '3–6 min',
  'fruit-slice': '2–4 min',
  'bubble-shooter': '3–6 min',
  'wonderland-runner': '2–5 min',
  'brick-breaker': '3–6 min',
  'pop-monsters': '2–4 min',
  'fruit-merge': '4–9 min',
  'ball-sort': '4–10 min',
  'triple-tile': '3–8 min',
  'sky-jump': '2–5 min',
  'mini-racer': '2–5 min',
  'pinball-party': '3–6 min',
  'rhythm-tiles': '2–5 min',
  'tower-stack': '2–5 min',
  'balloon-pop': '2–5 min',
};

/** Personal fine lines for Parita shown on EVERY game win & loss */
export const PARITA_GAME_LINES: Record<string, { win: string; lose: string }> = {
  'candy-blast': {
    win: 'Parita, tumne toh poora Candy Vault hi meetha kar diya — jeet bilkul royal thi!',
    lose: 'Koi baat nahi Parita, moves khatam hue par smile bilkul khatam mat hone dena — agla round pakka tumhara hai!',
  },
  'fruit-slice': {
    win: 'Arre wah Parita! Ninja blade mastery dikha di — bomb bachke itni clean jeet kamaal hai!',
    lose: 'Oops Parita! Bomb ne thoda ambush kar diya — ek rematch maaro aur fruit salad bana do!',
  },
  'bubble-shooter': {
    win: 'Sniper aim Parita! Aasmaan bilkul crystal clear karke jeet apne naam kar li!',
    lose: 'Bubble wall ne thodi zidd ki, par koi na Parita — next shot mein poora cluster uda dena!',
  },
  'wonderland-runner': {
    win: 'Double-jump queen Parita! Finish line ke paar bhi full swag se nikal gayi!',
    lose: 'Chhota sa jump miss hua Parita — champions ek baar gir kar aur fast bhaagte hain!',
  },
  'brick-breaker': {
    win: 'Poora rainbow wall saaf kar diya Parita! Sach mein arcade legend nikli!',
    lose: 'Ball thodi shararti thi is baar, koi baat nahi Parita — agle try mein saare bricks tod dena!',
  },
  'pop-monsters': {
    win: 'Lightning fingers Parita! Tumhare saamne saare monsters ne officially surrender kar diya!',
    lose: 'Monsters sirf is baar bach gaye Parita — ek comeback mein sab gayab ho jayenge!',
  },
  'fruit-merge': {
    win: 'Supernova genius Parita! Physics aur patience dono ko ek saath hara diya!',
    lose: 'Basket overflow ho gaya Parita — thoda neat drop aur giant watermelon pakka tumhara hai!',
  },
  'ball-sort': {
    win: 'Crystal-clean sorting Parita! Sharp mind dekh kar tubes bhi khush ho gayi!',
    lose: 'Moves khatam ho gaye koi baat nahi Parita — ek fresh try mein saare colours chamka dena!',
  },
  'triple-tile': {
    win: 'Wave pe wave saaf Parita! Tumhari hawk eyes ne har charm pakad liya!',
    lose: 'Tray thodi full ho gayi Parita — agle round mein triple combo se game palat dena!',
  },
  'sky-jump': {
    win: 'Clouds se bhi upar pahunch gayi Parita! Ab tum official starlight traveler ho!',
    lose: 'Soft landing hui hai Parita — rocket boost next jump mein ready hai!',
  },
  'mini-racer': {
    win: 'Checkered flag tumhara Parita! Turbo lane mein zero drama, full speed jeet maari!',
    lose: 'Chhota sa pit stop le lo Parita — next lap mein sab traffic ko peeche chhod dena!',
  },
  'pinball-party': {
    win: 'JACKPOT Parita! Tumhare flippers ne poora arcade hall light up kar diya!',
    lose: 'Ball beech se sneak kar gayi Parita — ek aur launch mein jackpot ring pakka tootega!',
  },
  'rhythm-tiles': {
    win: 'Pure musical magic Parita! Tumhari timing sun kar beat khud clap kar rahi hai!',
    lose: 'Ek note thoda slip hua Parita — groove wapas lao aur x10 combo maar do!',
  },
  'tower-stack': {
    win: 'Tallest candy skyscraper Parita! Tumhara steady focus bilkul royal-level hai!',
    lose: 'Tower thoda side tilt ho gaya par cute lag raha tha Parita — next build sky tak le jaana!',
  },
  'balloon-pop': {
    win: 'Confetti rain everywhere Parita! Poore party sky ko jeet se bhar diya!',
    lose: 'Balloons udd gaye par maza nahi ruka Parita — agle round mein piñata blast karna!',
  },
};

export function getParitaGameLine(gameId: string, mode: 'victory' | 'gameover'): string {
  const entry = PARITA_GAME_LINES[gameId];
  if (entry) return mode === 'victory' ? entry.win : entry.lose;
  return mode === 'victory'
    ? 'Jeet gayi Parita! Full proud vibes!'
    : 'Koi baat nahi Parita — ek rematch mein trophy pakki!';
}

