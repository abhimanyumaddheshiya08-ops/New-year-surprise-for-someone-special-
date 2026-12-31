import {
  ChapterMeta,
  ComicData,
  FunnyChallenge,
  FunnyItem,
  GameMeta,
  GiftMeta,
  HiddenNoteItem,
  SillyAward,
  StoryData,
  WishItem,
} from '../types';

export const ASSETS = {
  crystalKingdom: '/src/assets/images/candy_kingdom_hero_1798704713216.jpg',
  blossomConservatory: '/src/assets/images/candy_bouquet_patisserie_1798706082453.jpg',
  luxuryLounge: '/src/assets/images/candy_boulevard_shop_1798704716437.jpg',
  butterflyDreamland: '/src/assets/images/candy_wish_terrace_1798706081001.jpg',
  enchantedForest: '/src/assets/images/candy_chocolate_river_1798704713658.jpg',
  cloudParadise: '/src/assets/images/candy_secret_chamber_1798704716006.jpg',
  royalPalace: '/src/assets/images/candy_scrapbook_library_1798706080185.jpg',
  gamesBanner: '/src/assets/images/grand_candy_arcade_palace_1798706080784.jpg',
  finaleCastle: '/src/assets/images/candy_finale_fireworks_1798706080569.jpg',
  candyCrystalCave: '/src/assets/images/candy_crystal_cave_1798704715415.jpg',
  candyLollipopGarden: '/src/assets/images/candy_lollipop_garden_1798704714671.jpg',
  floralCertBg: '/src/assets/images/floral_certificate_bg_1798531665878.jpg',
  certObsidian: '/src/assets/images/luxury_cert_obsidian_smooth_1798637627784.jpg',
  certPearl: '/src/assets/images/luxury_cert_pearl_1798637613588.jpg',
  certSapphire: '/src/assets/images/luxury_cert_sapphire_1798637629072.jpg',
  certEmerald: '/src/assets/images/luxury_cert_emerald_1798637650468.jpg',
  flowerBouquet: '/src/assets/images/enchanted_bouquet_pure_1798534859134.jpg',
  bouquetRoyalRose: '/src/assets/images/bouquet_royal_rose_candy_1798707110157.jpg',
  bouquetChampagneGlow: '/src/assets/images/bouquet_strawberry_champagne_glow_1798707111493.jpg',
  chocolateComic: '/src/assets/images/chocolate_kingdom_comic_1798406677991.jpg',
} as const;

export const YOUTUBE_VIDEO_ID = 'ClDGjewd8fk';
export const YOUTUBE_URL = 'https://www.youtube.com/watch?v=ClDGjewd8fk';

/** 10 DISTINCT LUXURY CANDY KINGDOM REALMS — unified confectionery fantasy */
export const CHAPTERS: ChapterMeta[] = [
  { id: 'welcome', number: 1, title: 'Welcome', shortTitle: 'Gates', realm: 'Grand Candy Gates', accent: '#f5b2c9', navTheme: 'dark' },
  { id: 'bouquet', number: 2, title: 'Bouquet', shortTitle: 'Blossom', realm: 'Strawberry Conservatory', accent: '#d85f8c', navTheme: 'light' },
  { id: 'games', number: 3, title: 'Candy Arcade', shortTitle: 'Arcade', realm: 'Royal Candy Arcade', accent: '#f2b866', navTheme: 'dark' },
  { id: 'funny-corner', number: 4, title: 'Comedy Salon', shortTitle: 'Salon', realm: 'Sugarplum Comedy Salon', accent: '#f5a3be', navTheme: 'dark' },
  { id: 'wishes', number: 5, title: 'Wishes', shortTitle: 'Wishes', realm: 'Cotton-Cloud Terrace', accent: '#c988b8', navTheme: 'light' },
  { id: 'hidden-notes', number: 6, title: 'Secret Notes', shortTitle: 'Forest', realm: 'Chocolate River Forest', accent: '#f2c46d', navTheme: 'dark' },
  { id: 'scrapbook', number: 7, title: 'Memory Album', shortTitle: 'Album', realm: 'Confectionery Library', accent: '#c88738', navTheme: 'light' },
  { id: 'gifts', number: 8, title: 'Gift Gallery', shortTitle: 'Gifts', realm: 'Royal Candy Gallery', accent: '#d46b94', navTheme: 'light' },
  { id: 'finale', number: 9, title: 'Grand Finale', shortTitle: 'Finale', realm: 'Caramel Castle Celebration', accent: '#f5cb7a', navTheme: 'dark' },
  { id: 'certificate', number: 10, title: 'Certificate', shortTitle: 'Vault', realm: 'Sugar Seal Vault', accent: '#cf953e', navTheme: 'light' },
];

/** 1. WELCOME — Grand Candy Gates (Natural Hinglish + English, New Year 2027) */
export const WELCOME_CONTENT = {
  kicker: 'Grand Luxury Candy World · New Year 2027',
  headline: 'A Golden Beginning for 2027',
  funnyLine: 'Warning: Is Candy Kingdom ke baad normal New Year cards bilkul plain lag sakte hain!',
  paragraphs: [
    'Ek chhota sa secret kingdom — sirf tumhare smile ke liye banaya hai, bina kisi boring template ya ordinary wish ke.',
    'Is raat spun-gold darwaze kholo, har kone mein chhupe mazaak, games, secrets aur pyaare messages dhoondo, aur 2027 ka pehla page pure magic se likho.',
    'Apna favourite treat pakdo aur bina jaldi ke har realm explore karo — ye naya saal royal, sweet aur unforgettable hona chahiye!',
  ],
  highlights: [
    { label: '10 Realms', detail: 'One unified candy kingdom' },
    { label: '15 Games', detail: 'Real touch & keyboard fun' },
    { label: '3 Surprises', detail: 'Gifts + Live Fireworks' },
  ],
  cta: 'Unwrap 2027 Magic',
};

/** 2. ALL 15 REAL ARCADE GAMES — Royal Candy Arcade (2–10 min Win/Loss Missions!) */
export const GAMES: GameMeta[] = [
  { id: 'candy-blast', number: 1, title: 'Candy Blast', tagline: 'Swap sweets, chain cascades & clear the vault!', category: 'match', accent: '#ff7aa8', iconName: 'Candy', goal: 'WIN: 7,500 pts before moves end · LOSE: 0 moves left.', controls: 'Tap or swipe 2 adjacent tiles to swap.' },
  { id: 'fruit-slice', number: 2, title: 'Fruit Slice Rush', tagline: 'Swipe flying fruits, slice combos & dodge bombs!', category: 'action', accent: '#ff9642', iconName: 'Swords', goal: 'WIN: 7,000 pts · LOSE: Hit bombs or lose all lives.', controls: 'Drag mouse or finger across fruits.' },
  { id: 'bubble-shooter', number: 3, title: 'Bubble Shooter', tagline: 'Ricochet shots & clear every sky wave!', category: 'match', accent: '#56c2f5', iconName: 'CircleDot', goal: 'WIN: 6,500 pts · LOSE: Bubbles cross the bottom line.', controls: 'Aim & release/tap to fire.' },
  { id: 'wonderland-runner', number: 4, title: 'Wonderland Runner', tagline: 'Double-jump gates & snatch golden shields!', category: 'action', accent: '#a87dff', iconName: 'Footprints', goal: 'WIN: 6,800 pts marathon · LOSE: Hit gates without shield.', controls: 'Tap / Space / Up (double jump!).' },
  { id: 'brick-breaker', number: 5, title: 'Brick Breaker', tagline: 'Smash gold-crusted waves with multiball!', category: 'reflex', accent: '#f7c459', iconName: 'LayoutGrid', goal: 'WIN: 8,000 pts across waves · LOSE: All 3 lives lost.', controls: 'Slide paddle or Arrow keys.' },
  { id: 'pop-monsters', number: 6, title: 'Pop The Monsters', tagline: 'Bop smiling critters & build Fever x2 streaks!', category: 'reflex', accent: '#55d6a6', iconName: 'Smile', goal: 'WIN: 6,500 pts · LOSE: Lives run out on bombs/misses.', controls: 'Tap popping monsters fast!' },
  { id: 'fruit-merge', number: 7, title: 'Fruit Merge', tagline: 'Fuse fruits—double watermelons explode +500!', category: 'puzzle', accent: '#f26c8b', iconName: 'Cherry', goal: 'WIN: 6,000 pts fusion target · LOSE: Basket overflows.', controls: 'Aim top bar & release/tap to drop.' },
  { id: 'ball-sort', number: 8, title: 'Ball Sort Mania', tagline: 'Sort glossy tubes inside the move budget!', category: 'puzzle', accent: '#68b5ff', iconName: 'TestTubes', goal: 'WIN: Level 6 / 5,500 pts · LOSE: Run out of moves.', controls: 'Tap source tube, then destination.' },
  { id: 'triple-tile', number: 9, title: 'Triple Tile Match', tagline: 'Clear 6 charm waves before your tray fills!', category: 'match', accent: '#d89bff', iconName: 'Layers', goal: 'WIN: 6,800 pts / 6 Waves · LOSE: Tray hits 7/7 tiles.', controls: 'Tap tiles to send to tray.' },
  { id: 'sky-jump', number: 10, title: 'Sky Jump', tagline: 'Ride mega springs & rockets to deep space!', category: 'action', accent: '#7ce8e0', iconName: 'Cloud', goal: 'WIN: 6,800 pts altitude · LOSE: Fall below clouds.', controls: 'Drag/slide or Left/Right arrows.' },
  { id: 'mini-racer', number: 11, title: 'Mini Racer', tagline: '3-lane turbo drive with shields & nitro coins!', category: 'action', accent: '#ff7066', iconName: 'Car', goal: 'WIN: 7,500 pts finish · LOSE: Lose all 3 lives in traffic.', controls: 'Tap Left/Right or Arrow keys.' },
  { id: 'pinball-party', number: 12, title: 'Pinball Party', tagline: 'Light top stars & chain bumper jackpots!', category: 'reflex', accent: '#f5cb5c', iconName: 'Disc', goal: 'WIN: 8,500 pts jackpot · LOSE: All balls drain out.', controls: 'Z/Left & M/Right or tap pads.' },
  { id: 'rhythm-tiles', number: 13, title: 'Rhythm Tiles', tagline: 'Hit golden 2× tiles & Fever x2 music streaks!', category: 'reflex', accent: '#ff8cc6', iconName: 'Music', goal: 'WIN: 9,000 pts groove · LOSE: Miss notes / lives end.', controls: 'Keys D-F-J-K or tap 4 lanes.' },
  { id: 'tower-stack', number: 14, title: 'Tower Stack', tagline: 'Stack perfect cake layers into the clouds!', category: 'reflex', accent: '#6be0c9', iconName: 'Building2', goal: 'WIN: 7,200 pts skyline · LOSE: Drop misses the tower.', controls: 'Tap canvas or Space to drop.' },
  { id: 'balloon-pop', number: 15, title: 'Balloon Pop Frenzy', tagline: 'Sweep balloons & trigger rainbow piñata blasts!', category: 'action', accent: '#ff96b4', iconName: 'Sparkles', goal: 'WIN: 7,500 pts party goal · LOSE: Bombs/lives run out.', controls: 'Tap or swipe rising balloons!' },
];

/** 4. FUNNY CORNER — Sugarplum Comedy Salon (100% unique natural Hinglish + English) */
export const FUNNY_INTRO = {
  kicker: 'Sugarplum Comedy Salon · No Seriousness Zone',
  headline: 'Funny Corner',
  note: 'Candy Boulevard ke is Royal Salon mein jokes flip karo, Fun Quiz khelo, Awards claim karo — aur haan, woh "Don\'t Press" button bilkul mat dabana!',
};

export const FUNNY_ITEMS: FunnyItem[] = [
  { id: 'fc-1', kind: 'joke', label: 'Timetable Reality', setup: 'Maine socha aaj full productive banungi, colour-coded timetable bana diya.', punchline: 'Timetable itna sundar ban gaya ki usko dekh kar neend aa gayi.', extra: 'Design: 10/10 · Execution: kal dekhenge.', accent: '#d83b72' },
  { id: 'fc-2', kind: 'joke', label: 'Chat Science', setup: 'Main: "Bas ek chhoti si baat batani hai."', punchline: 'Result: 17 voice notes, 2 screenshots aur ek mini documentary.', extra: 'Trailer bola tha, poora season release ho gaya.', accent: '#eb7a35' },
  { id: 'fc-3', kind: 'joke', label: 'Snack Physics', setup: 'Chips ka packet kholte hi bolti hoon: "Bas do hi khaungi."', punchline: '40 seconds baad haath mein sirf hawa aur namak ke daane bachte hain.', extra: 'Scientific mystery: packet apne aap halka kaise hua?', accent: '#1ea896' },
  { id: 'fc-4', kind: 'joke', label: '2 AM Brain', setup: 'Raat 2 baje dimaag bolta hai: "Kal subah 6 baje uth kar life set karenge!"', punchline: 'Subah 6 baje wahi dimaag bolta hai: "Tum kaun ho? Mera number delete karo."', accent: '#7c52c9' },
  { id: 'fc-5', kind: 'one-liner', label: 'Battery Law', setup: 'Phone battery 1% ho toh insaan Olympic runner ban jaata hai,', punchline: 'Aur charger lagte hi wahi insaan 3 ghante bed se nahi hilta.', accent: '#db8623' },
  { id: 'fc-6', kind: 'situation', label: 'Funny Scene', setup: 'Imagine ek museum bane "Adhoore Plans" ka.', punchline: 'Guide bole: "Left mein dekhiye gym ka sapna, aur right mein ‘Monday se pakka start’."', accent: '#1f9c88' },
  { id: 'fc-7', kind: 'announcement', label: 'Public Notice', setup: 'Breaking News:', punchline: 'Jo log "5 minute mein nikal rahi hoon" bolte hain, unka real ETA ab calendar se check hoga.', accent: '#d9534f' },
  { id: 'fc-8', kind: 'compliment', label: 'Weird Compliment', setup: 'Agar tum ek pizza topping hoti toh,', punchline: 'Extra cheese wali hoti—kyunki bina wajah bhi sabka mood better ho jaata hai.', accent: '#c94378' },
  { id: 'fc-9', kind: 'chat', label: 'Mini Chat', setup: 'Alarm: "Good morning!" — Me: "Snooze." — Alarm: "Pakka?"', punchline: 'Me: "Humara rishta itna weak nahi hai, 10 minute aur so jaane de."', accent: '#db6e2e' },
  { id: 'fc-10', kind: 'surprise', label: 'Hidden Fact', setup: 'Aaj ka scientifically proven fact:', punchline: 'Jo log sabse zyada "main bilkul serious hoon" bolte hain, sabse pehle wahi has padte hain.', accent: '#238ec2' },
];

export const SILLY_AWARDS: SillyAward[] = [
  { id: 'aw-1', title: 'CEO of Sudden Random Topics', reason: 'Ek serious baat ke beech achanak kuch bilkul unrelated laane ki kala.', accent: '#d83b72' },
  { id: 'aw-2', title: 'Honorary Late-Reply Diplomat', reason: '"Type karke send karna bhool gayi" department ki permanent ambassador.', accent: '#e07a2f' },
  { id: 'aw-3', title: 'Champion of Fictional Arguments', reason: 'Nahaate waqt 3 saal purani debate mein unbeatable comeback dene ke liye.', accent: '#1ea896' },
  { id: 'aw-4', title: 'Mood-Lighter Without Trying', reason: 'Bina kisi TED Talk ke normal boring din ko halka bana dene wali superpower.', accent: '#7c52c9' },
];

export const FUNNY_CHALLENGES: FunnyChallenge[] = [
  {
    id: 'ch-1',
    prompt: 'Quick honesty test: "Main sirf ek reel dekh kar phone rakh dungi" ke baad kya hota hai?',
    choices: ['Sach mein so jaati hoon', 'Achanak recipe video dekhte-dekhte raat ke 2 baj jaate hain', 'Phone charge pe laga kar usi ke paas baith jaati hoon'],
    reactions: ['Liar liar, screen-time on fire!', 'Universal friendship truth confirmed.', 'Certified bed-scroll athlete!'],
  },
  {
    id: 'ch-2',
    prompt: 'Agar Candy Kingdom ek café hota, toh tumhara pehla order kya hota?',
    choices: ['Zero-Stress Iced Latte', 'Extra Cheese Gossip Pizza', 'Unlimited Nap Smoothie'],
    reactions: ['Serving immediately with whipped peace.', 'Best seller! Chef applauds.', 'Coming right up—do not disturb sign included.'],
  },
];

/** 5. WISHES — Cotton-Cloud Terrace (5 ultra-special, completely unique New Year 2027 wishes) */
export const WISHES: WishItem[] = [
  {
    id: 1,
    theme: 'Unfiltered Joy',
    title: 'A Year Full of Real Smiles',
    tone: 'cheerful',
    body: '2027 mein tumhein woh wali khushi mile jo kisi badi reason ya filter ka wait nahi karti—kabhi ek mast playlist se, kabhi favourite dessert ke pehle bite se, aur kabhi bas khud ko mirror mein dekh kar proud feel hone se. 🌸',
    closing: 'Har din thoda aur bright, thoda aur joyful lage!',
    accent: '#c24379',
    surface: 'linear-gradient(155deg, #fff5f9 0%, #f8dce9 100%)',
  },
  {
    id: 2,
    theme: 'Bold Milestones',
    title: 'Dreams Turning Real',
    tone: 'thoughtful',
    body: 'Jo goals aur wild ideas tumhare dil ke kareeb hain, 2027 mein unhe poora hone ki poori power mile. Apni mehnat pe bharosa rakhna—tumhare aage bade aur khoobsurat wins likhe hue hain! ✨',
    closing: 'Apni speed se aage badho, shine karte hue.',
    accent: '#b57b24',
    surface: 'linear-gradient(155deg, #fffbf0 0%, #f8e5bf 100%)',
  },
  {
    id: 3,
    theme: 'New Adventures',
    title: 'Unplanned Memories',
    tone: 'funny',
    body: 'Is saal sudden road trips, naye favourite spots, tasty street food aur aise random din zaroor booked rahein jinki kahani baad mein hans-hans kar sunayi jaaye! 🌍',
    closing: 'Boring routine kam, unforgettable stories zyada!',
    accent: '#1f8a7a',
    surface: 'linear-gradient(155deg, #f0fcf9 0%, #d1f2ea 100%)',
  },
  {
    id: 4,
    theme: 'Calm & Energy',
    title: 'Peace Over Pressure',
    tone: 'touching',
    body: 'Busy weeks ke beech aise peaceful weekends zaroor milen jahan koi alarm na ho, koi unnecessary tension na ho, aur sirf tumhari health, comfort aur sukoon first priority ho! 🌿',
    closing: 'Soft mornings, clear mind, zero stress.',
    accent: '#6d55b8',
    surface: 'linear-gradient(155deg, #f8f4ff 0%, #e4dbfc 100%)',
  },
  {
    id: 5,
    theme: 'Golden Circle',
    title: 'Genuine People & Luck',
    tone: 'touching',
    body: 'Zindagi mein hamesha woh genuine log saath rahein jinke aas-paas mask pehenne ki zaroorat na pade—aur saath mein unexpected good news aur lucky moments ki poori line lagi rahe! 💗',
    closing: 'Respect, good energy, and endless luck in 2027!',
    accent: '#277aa8',
    surface: 'linear-gradient(155deg, #f1faff 0%, #d6edfa 100%)',
  },
];

/** 6. HIDDEN NOTES — Chocolate River Forest (10 completely original secret messages) */
export const HIDDEN_NOTES: HiddenNoteItem[] = [
  { id: 'fn-1', number: 1, category: 'Random Compliment', title: 'Quiet Vibe Check', hint: 'Glowing lantern near the upper mossy branch', message: 'Kuch log room mein aake shor machate hain, aur kuch log bas naturally atmosphere comfortable kar dete hain. Tum clearly doosri category ki ho—bilkul effortless warmth.', accent: '#62d99d' },
  { id: 'fn-2', number: 2, category: 'Funny Announcement', title: 'Forest Council Notice', hint: 'Beneath the tiny silver moonbeam on the left', message: 'Jungle committee ne officially decide kiya hai: jo bhi apne pending kaam kal pe daalta hai, usko extra chocolate aur bina guilt ka break allowed hai. Sign: Head Owl.', accent: '#f2c46d' },
  { id: 'fn-3', number: 3, category: 'Positive Reminder', title: 'No Rush Clause', hint: 'Hovering above the winding stone path', message: 'Har cheez ka jawab aaj hi hona zaroori nahi hai. Thode confused din bhi process ka part hote hain—abhi bas jo agla chhota step clear hai, wahi le lo.', accent: '#7cd4ff' },
  { id: 'fn-4', number: 4, category: 'Sweet Friendship Note', title: 'Appreciation Drop', hint: 'Tucked beside the right fern arch', message: 'Ek achi dosti ke liye roz 5 ghante call zaroori nahi hoti. Bas ye reassurance kaafi hota hai ki jab baat hogi, bilkul normal aur chill lagegi. Respect always.', accent: '#ff9ec2' },
  { id: 'fn-5', number: 5, category: 'Cheerful Surprise', title: 'Mini Good-Luck Charm', hint: 'Inside the golden firefly cluster', message: 'Ye digital jugnu packet rakh lo. Koi special magic nahi hai ismein, bas jab mood off ho toh yaad rakhna duniya abhi bhi kaafi interesting aur unexpected cheezon se bhari hai.', accent: '#ffd166' },
  { id: 'fn-6', number: 6, category: 'Unexpected Funny', title: 'Creator Confession', hint: 'Hanging near the bottom-left boulder', message: 'Fun fact: jab main tumhare liye ye secret notes likh raha tha, poori playlist teen baar loop ho chuki thi kyunki "ek line aur better likh doon" chal raha tha. Enjoy kar lena!', accent: '#9ae6b4' },
  { id: 'fn-7', number: 7, category: 'Creative Mini-Message', title: 'Pocket Philosophy', hint: 'Close to the misty emerald clearing', message: 'Zindagi ka best soundtrack woh hota hai jise tum khud select karo—kisi aur ki noise se apni peace ka volume kam mat hone dena.', accent: '#a8d8ff' },
  { id: 'fn-8', number: 8, category: 'Playful Announcement', title: 'Weather Forecast', hint: 'Perched on the tall lower-right trunk', message: 'Forest weather update: aaj random hassi ke 80% chances hain, productive moods thode cloudy rahenge, aur achhe snacks 100% recommend kiye jaate hain.', accent: '#f7b267' },
  { id: 'fn-9', number: 9, category: 'Thoughtful Line', title: '2027 Mirror Note', hint: 'Hidden deep along the middle path', message: 'Apni kindness aur curiosity ko kabhi weak point mat samajhna. Naye saal mein genuine rehna hi sabse rare skill hai.', accent: '#d6a4ff' },
  { id: 'fn-10', number: 10, category: 'Final Forest Secret', title: 'All 10 Found!', hint: 'Waiting near the glowing lantern gate', message: 'Wah, tumne poora Chocolate River Forest scan kar liya! Koi boring trophy nahi hai—bas ek honest New Year 2027 salute ki tumhari patience aur curiosity dono top-notch hain.', accent: '#f5d27a' },
];

/** 7. SCRAPBOOK — Confectionery Library (Museum + Bouquet + Stories & Comics preserved!) */
export const BOUQUET_MESSAGE = {
  title: 'A Fresh Wish With Every Bloom 🌸',
  lines: [
    'Tumhari zindagi hamesha khushiyon, muskurahaton aur khoobsurat lamhon se bhari rahe. 💗',
    'Ye digital bouquet New Year 2027 ki fresh shuruaat ke naam—naye sapne, bright mornings aur endless smiles ke saath.',
    'Keep blooming, Bestieee Jiii! ✨',
  ],
};

export const PALACE_NOTES = [
  { id: 'pn-1', tag: 'Hall of Bold Starts', title: 'Fresh Chapters Only', note: 'Naya saal ek blank notebook jaisa hai—purane overthinking wale pages flip karo aur 2027 mein kuch naya aur exciting likhna start karo! ✨' },
  { id: 'pn-2', tag: 'Comedy Archive', title: 'Unscripted Laughter', note: 'Random jokes, achanak aaye silly topics aur unnecessary dramatic reactions—end mein sabse zyada yaad yahi bakwaas aati hai! 😂' },
  { id: 'pn-3', tag: 'Respect Gallery', title: 'Golden Rules of Friendship', note: 'Dosti mein roz lambe calls zaroori nahi hote—bas ek doosre ki respect, honest talks aur zero judgement kaafi hota hai. 🤝' },
  { id: 'pn-4', tag: 'Colour Room', title: 'Unapologetically Your Vibe', note: 'Kabhi full energetic, kabhi bilkul quiet, kabhi thoughtful aur kabhi pagalpan—2027 mein jaise mann kare waise shine karo! 🌈' },
];

export const STORIES: StoryData[] = [
  {
    id: 'midnight-clock',
    number: 1,
    title: 'The Mystery of the Midnight Clock',
    subtitle: 'Mira follows a moving shadow, a silver key, and a clockmaker’s quiet secret.',
    protagonist: 'Mira',
    accent: '#7a5aa6',
    pages: [
      { id: 1, title: 'The Stopped Tower', setting: 'Old Square, Twilight', palette: ['#281f42', '#493366'], character: 'parita', mood: 'thinking', text: 'Saat saalon se gaon ki pital wali clock 11:58 pe ruki thi. Sab log uske neeche se bina dekhe guzar jaate—bas Mira ne ek shaam notice kiya ki haath frozen hain, par zameen pe padti lambi parchhai dhire-dhire ghoom rahi hai.', dialogue: { speaker: 'Mira', line: 'Ruki hui ghadi ko chalna nahi chahiye… jab tak koi usse notice na kare.' } },
      { id: 2, title: 'The Silver Key', setting: 'Clocktower Steps', palette: ['#232040', '#3f386b'], character: 'time_bot', mood: 'surprised', text: 'Seedhiyon ke baarahvein step pe ek patli chandi ki chaabi mili. Uspe teen chhote nishaan khude the: Moon, Star aur ek khuli hui Kitaab.', dialogue: { speaker: 'Mira', line: 'Moon, Star, Book. Matlab ek chhupa hua drawer yahin kahin hai.' } },
      { id: 3, title: 'The Hidden Journal', setting: 'Secret Alcove', palette: ['#2e2238', '#5c3c5c'], character: 'wizard', mood: 'happy', text: 'Darwaza khulte hi ek cream journal mila—na koi khazaana, na magic spell. Bas purane clockmaker ke notes: pehli baarish ki awaaz, padosi ke kharab joke pe hasi, aur subah ki roshni.', dialogue: { speaker: 'Clockmaker’s Note', line: 'Maine ghadi isliye roki kyunki jaldbaazi saare acche pal chhupa deti hai.' } },
    ],
  },
  {
    id: 'lost-star',
    number: 2,
    title: 'The Little Star That Got Lost',
    subtitle: 'Lumi meets Pip the firefly and learns how tiny lights handle big skies.',
    protagonist: 'Lumi',
    accent: '#c9883a',
    pages: [
      { id: 1, title: 'Tumble From the Sky', setting: 'Moonlit Meadow', palette: ['#1b1e40', '#383c72'], character: 'star_sprite', mood: 'surprised', text: 'Ek tez hawa wali raat ko Lumi badal ke kinare se zyada neeche jhaank rahi thi—aur seedhe garden ki narm moss pe aa giri.', dialogue: { speaker: 'Lumi', line: 'Yahan se aasmaan kitna bada aur door lag raha hai…' } },
      { id: 2, title: 'Pip’s Advice', setting: 'Blossom Gate', palette: ['#1b2d3e', '#36586b'], character: 'cookie', mood: 'happy', text: 'Tabhi ek chhota jugnu Pip muskuraate hue aaya. Usne ghoom kar ek simple si baat boli.', dialogue: { speaker: 'Pip', line: 'Poore pahad ko mat dekho—bas agla chhota roshan step follow karo.' } },
      { id: 3, title: 'Back in the Constellation', setting: 'Night Sky', palette: ['#1b1c3d', '#493368'], character: 'star_sprite', mood: 'happy', text: 'Dono ne pond ke shimmering paani ko paar kiya aur Starry Hill se Lumi wapas apne aasmaan mein chali gayi—ab hamesha un travellers ke liye chamakti hai jinhe bas agle step ki zaroorat hoti hai.', dialogue: { speaker: 'Lumi', line: 'Thanks chhote jugnu. Ghar ab aur bhi bright lag raha hai.' } },
    ],
  },
];

export const COMICS: ComicData[] = [
  {
    id: 'great-chocolate-mystery',
    number: 1,
    title: 'The Great Chocolate Mystery',
    subtitle: 'Ek ultra-serious jaanch with delicious evidence',
    accent: '#b8763e',
    ending: 'CASE STATUS: Deliciously Unsolved',
    panels: [
      { id: 1, character: 'cookie', mood: 'shocked', palette: ['#3d2420', '#693c31'], lines: [{ speaker: 'Detective', text: '"Kuch gadbad hui hai! Box mein chocolate kam hai."' }, { speaker: 'Assistant', text: '"Shayad aapne hi kha li?"' }] },
      { id: 2, character: 'dragon', mood: 'suspicious', palette: ['#2c1c36', '#563259'], lines: [{ speaker: 'Assistant', text: '"Sir, aapke gaal pe kya laga hai?"' }, { speaker: 'Detective', text: '"Evidence."' }] },
      { id: 3, character: 'cookie', mood: 'laugh', palette: ['#2d1e2b', '#66404a'], lines: [{ speaker: 'Assistant', text: '"Case close karein?"' }, { speaker: 'Detective', text: '"Nahi, pehle quality test ke naam pe ek aur milegi."' }] },
    ],
  },
  {
    id: 'football-superstar',
    number: 2,
    title: 'The Legendary Garden Pass',
    subtitle: 'Shot full confidence se, direction bhagwan bharose',
    accent: '#3e8c67',
    ending: 'RESULT: Match postponed for "strategy upgrade"',
    panels: [
      { id: 1, character: 'football', mood: 'proud', palette: ['#18362c', '#2d5c48'], lines: [{ speaker: 'Player', text: '"Aaj history banne wali hai—watch my power kick!"' }] },
      { id: 2, character: 'referee', mood: 'confused', palette: ['#2b1530', '#5a2d54'], lines: [{ speaker: 'Friend', text: '"Bhai ball toh garden mein chali gayi!"' }, { speaker: 'Player', text: '"Woh unexpected pass tha. Tum samjhoge nahi."' }] },
    ],
  },
];

/** 8. GIFTS — Royal Candy Gallery (3 completely distinct, warm Hinglish + English surprises) */
export const GIFTS: GiftMeta[] = [
  { id: 'memory-box', number: 1, title: 'The Magical Memory Box', subtitle: '4 flip cards + ek seedha dil se likha New Year keepsake note.', accent: '#d66e92' },
  { id: 'happiness-machine', number: 2, title: 'The Happiness Machine', subtitle: 'Lever pull karo aur instant smile capsules + bubbles pop karo!', accent: '#e08b32' },
  { id: 'infinity-star', number: 3, title: 'The Infinity Star Gift', subtitle: 'Har chamakte taare ke peeche 2027 ka ek secret message chhupa hai.', accent: '#6256c4' },
];

export const MEMORY_BOX_CARDS = [
  { id: 'mb-1', title: 'Unfiltered Conversations', caption: 'Woh baatein jo kisi topic ke bina shuru hoti hain aur achanak 10 interesting topics cover kar leti hain! ✨', tint: '#fff0f5', accent: '#c9527b' },
  { id: 'mb-2', title: 'Instant Comedy Mode', caption: 'Kuch cheezein baaki duniya ko normal lagti hain, par besties ke beech wohi instant laugh button ban jaati hain! 😂', tint: '#eef8ff', accent: '#2f82b5' },
  { id: 'mb-3', title: 'Zero Filter Zone', caption: 'Asli dosti wahan hoti hai jahan impress karne ki tension nahi hoti—bas chill rehna aur real rehna kaafi hota hai.', tint: '#f3f0ff', accent: '#6c52b5' },
  { id: 'mb-4', title: 'Forever Cheerleader', caption: 'Chhoti si win ho ya bada milestone, koi ho jo dil se khush ho—2027 mein tumhein aise bahut moments milen! 💗', tint: '#fff7e8', accent: '#c48324' },
];

export const MEMORY_BOX_LETTER =
  'Madam ji, is New Year box mein koi fake drama ya purani banayi hui kahani nahi hai—bas ek honest gratitude note hai. Achhe dost zindagi ko complicated nahi, lighter aur zyada interesting banate hain. Thank you apni curiosity, funny energy aur genuine warmth ke liye! Hope 2027 tumhare liye bahut bright aur memorable rahe. 🌸';

export const HAPPINESS_CAPSULES = [
  { id: 'hc-1', badge: 'Smile Pill', text: '2027 ka pehla rule: khul kar hasne ka koi side effect nahi hota—bas pet mein dard agar joke zyada bakwaas ho! 😂', color: '#ff7aa8' },
  { id: 'hc-2', badge: 'Treat Pass', text: 'Official permission slip: aaj ek guilty-free break lo aur apni favourite chocolate, dessert ya cold snack enjoy karo! 🍫', color: '#f5b041' },
  { id: 'hc-3', badge: 'Rare Vibe', text: 'Sach mein, seriousness aur masti dono ko bina effort balance karne wali skill har kisi ke paas nahi hoti. Respect! ✨', color: '#4db6ac' },
  { id: 'hc-4', badge: '2027 Spoiler', text: 'Tumhara agla bahut achha wala din already loading pe hai—bas thoda patience aur achi playlist on rakho! 🎶', color: '#7e57c2' },
  { id: 'hc-5', badge: 'Fresh Air Reset', text: 'Jab dimaag full hang ho jaaye toh 10 minute thandi hawa mein walk kar lo—aadhi overthinking waise hi logout ho jaati hai.', color: '#5c9be0' },
  { id: 'hc-6', badge: 'Mini Dare', text: 'Abhi turant ek chhoti si cheez yaad karo jisne pichhle kuch din mein tumhein genuinely smile karwaya tha! 😊', color: '#e57373' },
];

export const INFINITY_STARS = [
  { id: 'is-1', x: 18, y: 26, title: 'North Glow', note: 'Kabhi direction thoda blur lage toh panic mat karna—bas agle chhote step pe focus rakho, raasta khud clear hota jaata hai. ✨' },
  { id: 'is-2', x: 46, y: 18, title: 'Silver Drift', note: 'Naya saal tumhare liye naya version laata hai—seekhne, experiment karne aur grow karne ke liye bilkul ready raho!' },
  { id: 'is-3', x: 76, y: 28, title: 'Gold Ember', note: 'Shining moments sabko pasand aate hain, par real peace genuine respect aur honest logon se hi milti hai.' },
  { id: 'is-4', x: 28, y: 62, title: 'Velvet Spark', note: 'Tumhari curiosity aur alag tarah se sochne ki aadat tumhein 2027 mein bahut interesting places tak le jaayegi! 🌟' },
  { id: 'is-5', x: 66, y: 68, title: 'Dawn Comet', note: 'Wish yahi hai ki poora 2027 tumhare liye khoob saari smiles, confident choices aur unexpected good vibes lekar aaye!' },
];

/** 9. FINAL CHAPTER — Caramel Castle Celebration (Exact message from Abhimanyu) */
export const FINALE_CONTENT = {
  kicker: 'Caramel Castle Celebration · New Year 2027 Countdown',
  headline: '💗 THE FINAL CHAPTER… FOR MY BESTIE JIII! 🎀',
  paragraphs: [
    'OYYYY BESTIEEE JIIII! 🥹😂',
    'Soooo, madam jiii! Finally humari little wonderland journey ka last page bhi aa gaya! Kaisa laga ye surprise? Rating dena mat bhoolna, warna creator ko feedback kaise milega? 😂',
    'But jokes apart… ab kuch genuinely special kehna hai.',
    'HAPPYYYY NEW YEAR 2027, PARITAAA! 🎆💗',
    'I hope iss saal tumhari life mein aise moments aayein jinhe dekhkar tum khud bhi surprise ho jao. Tumhare ideas ko naye wings milein, tumhari mehnat achhe results laaye aur tumhe woh opportunities milen jinka tum wait kar rahi ho.',
    'Aur tumhari curiosity ka toh kya hi kehna! 😂 Kabhi mysteries, kabhi interesting topics, kabhi important discussions aur kabhi kisi cheez ko lekar different perspectives. Honestly, tumhare saath discuss karne ke liye topics ki kami nahi honi chahiye!',
    'But you know what? Ek friendship ko special banane ke liye har din koi extraordinary baat hona zaroori nahi. Kabhi ek meaningful conversation, kabhi ek different opinion, kabhi ek chhoti si funny moment… these little things matter too.',
    'Aur ab meri ek dil se nikli hui baat… ❤️',
    "Parita, I'm genuinely happy that we became friends. Main nahi chahta ki humari ye friendship bas kuch time ki ek memory bankar reh jaaye.",
    "I really wish ki hum dono hamesha friends rahein. Life mein chahe kitne bhi naye chapters aayein, humari friendship ko bhi ek achhi jagah milti rahe. We don't have to talk every single day or agree on everything. Bas friendship genuine rahe, respect bana rahe aur dono apni life mein khush rahein.",
    "I don't want to lose a friendship that I genuinely value. Aur meri taraf se, main hamesha is friendship ko respect aur sincerity ke saath maintain karne ki koshish karunga. 🤝",
    'And Bestie Jiii, one more thing…',
    'Kabhi apne dreams ko sirf dreams samajhkar chhod mat dena. Explore karna, experiment karna, naye experiences lena aur apni khud ki story likhna. Tumhari journey tumhari hai, so make it interesting in your own way!',
    'Aur haan, iss saal bhi apni woh thoughtful side, curiosity aur kabhi-kabhi wali funny side ko maintain rakhna. 😂',
    'Soooo… this little surprise was made with one simple thought: tumhare New Year ki beginning par ek aisi smile aaye jo kuch der tak bani rahe.',
    'I hope this little corner of the internet becomes a sweet memory of the beginning of 2027. 🥹✨',
    'NOW WAITTT… THE FINAL CELEBRATION IS HERE! 🚀',
    'No more scrolling, no more surprises to unlock…',
    'Just one last wish for you:',
    '🎆 HAPPY NEW YEAR 2027, PARITAAA! 🎀',
    'May your story be full of beautiful chapters, and may our friendship remain a lovely part of the journey. 💗',
    "LET'S MAKE SOME MEMORIES IN 2027! 🥳",
  ],
  closingLine: '— Abhimanyu 🤝',
  launchButton: 'Start 2027 Countdown',
};

/** 10. CERTIFICATE — Sugar Seal Vault (Portrait 9:16 1080×1920) */
export const CERTIFICATE_CONTENT = {
  eyebrow: 'Sugar Seal Vault · New Year 2027',
  title: 'New Year Keepsake',
  subtitle: 'Presented with Warm Regards to',
  recipient: 'PARITA',
  body: 'In celebration of New Year 2027 and the genuine friendship that brings laughter to ordinary days, honest curiosity to every conversation, and effortless warmth wherever she goes.\n\nMay 2027 bring fresh beginnings, peaceful mornings, bold dreams, exciting new adventures, and countless positive surprises worth keeping.',
  closing: 'Wishing you a bright & happy 2027,',
  signature: 'From Candy Kingdom',
};
