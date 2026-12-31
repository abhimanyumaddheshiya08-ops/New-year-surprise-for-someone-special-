import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronRight,
  Crown,
  Eye,
  Heart,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  ASSETS,
  FUNNY_CHALLENGES,
  FUNNY_INTRO,
  FUNNY_ITEMS,
  SILLY_AWARDS,
} from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface FunnyCornerChapterProps {
  favoriteJokes: string[];
  onToggleFavorite: (id: string) => void;
  claimedAwards?: string[];
  onClaimAward?: (id: string) => void;
  onNext: () => void;
}

type FunnyTab = 'jokes' | 'dont-press' | 'quiz' | 'tests' | 'awards';

interface QuizQuestion {
  q: string;
  options: Array<{ text: string; reply: string; tag: 'chaos' | 'chill' | 'innocent' }>;
}

// All 4 questions are 100% distinct from FUNNY_CHALLENGES (Honesty Tests)
const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'Agar tumhare dimaag mein background music bajta toh woh kya hota?',
    options: [
      { text: 'Full Bollywood comedy entry tune', reply: 'Perfect! Normal din bhi movie lagta hai.', tag: 'chaos' },
      { text: 'Chill lo-fi & dreamy playlist', reply: 'Effortless calm vibe—respect! ✨', tag: 'chill' },
      { text: 'Detective mystery suspense theme', reply: 'Curiosity level 100/100 detected! 🕵️', tag: 'innocent' },
    ],
  },
  {
    q: 'Weekend plan banne ke baad sabse pehla legendary dialogue kya hota hai?',
    options: [
      { text: 'Bas 5 minute mein nikal rahi hoon', reply: 'Real arrival time: next week 📅', tag: 'chaos' },
      { text: 'Pehle snacks & chai decide karte hain', reply: 'Priority bilkul sahi hai! 🍕', tag: 'chill' },
      { text: 'Wait, pehle poora logic samjha do', reply: 'Certified thoughtful mastermind!', tag: 'innocent' },
    ],
  },
  {
    q: 'Group chat mein sabse dangerous notification kaunsa hota hai?',
    options: [
      { text: '17 voice notes back-to-back', reply: 'Documentary series officially premiered! 🎙️', tag: 'chaos' },
      { text: '"We need to talk… about dinner"', reply: 'Crisis averted, sirf food emergency thi!', tag: 'chill' },
      { text: 'Screenshot + "Notice kiya kuch?"', reply: 'FBI mode instantly activated! 😂', tag: 'innocent' },
    ],
  },
  {
    q: '2027 ke liye tumhari official superpower kya honi chahiye?',
    options: [
      { text: 'Unlimited free dessert & travel pass', reply: 'Best choice in the history of Candy Kingdom!', tag: 'chaos' },
      { text: 'Bina alarm ke fresh uth jaana', reply: 'Ye toh legendary miracle hoga! 😂', tag: 'chill' },
      { text: 'Har boring moment ko instant laugh banana', reply: 'Ye power toh already tumhare paas hai! 💗', tag: 'innocent' },
    ],
  },
];

const QUIZ_RESULTS: Record<'chaos' | 'chill' | 'innocent', { emoji: string; badge: string; title: string; desc: string }> = {
  chaos: {
    emoji: '🎉',
    badge: 'Official 2027 Title',
    title: 'CEO of Good Chaos',
    desc: 'Tumhare saath koi bhi normal din boring nahi ho sakta! Unexpected jokes, sudden plans aur genuine laughter—yahi tumhari signature vibe hai.',
  },
  chill: {
    emoji: '✨',
    badge: 'Official 2027 Title',
    title: 'Queen of Effortless Vibe',
    desc: 'Zero drama, smart humour aur full comfortable energy. Tum kisi bhi heavy din ko halka bana dene ka secret formula jaanti ho!',
  },
  innocent: {
    emoji: '👑',
    badge: 'Official 2027 Title',
    title: 'Chief Curiosity Officer',
    desc: 'Sharp dimaag, interesting questions aur sabko smile karwane wali innocent comedy—bilkul rare aur iconic combo!',
  },
};

interface PrankStage {
  label: string;
  headline: string;
  hint: string;
  gradient: string;
  shadowColor: string;
  emoji: string;
  sound: 'boing' | 'uhOh' | 'drumroll' | 'baDumTss' | 'applause' | 'sparkle' | 'countdownTick';
  dodgeX?: number;
  dodgeY?: number;
  scale?: number;
  rotate?: number;
  meter: number;
  error404?: boolean;
  bribe?: boolean;
  fakeLoad?: boolean;
  decoy?: boolean;
  countdown?: number;
  reverseTrap?: boolean;
  shakeCard?: boolean;
  finale?: boolean;
}

const PRANK_STAGES: PrankStage[] = [
  {
    label: 'DO NOT PRESS',
    headline: 'Royal Ruby Candy Vault · Sealed',
    hint: 'Ye 24K-framed strawberry-ruby button sirf museum display ke liye hai. Bestieee jiii, bilkul mat dabana!',
    gradient: 'linear-gradient(145deg, #ff7096 0%, #c8194a 58%, #7a0b2c 100%)',
    shadowColor: 'rgba(110, 10, 38, 0.72)',
    emoji: '🚫',
    sound: 'sparkle',
    meter: 100,
  },
  {
    label: 'REALLY?!',
    headline: 'Velvet Glass Dome Hata Diya?! 👀',
    hint: 'Arrey madam ji! Pehle hi touch pe security bell baj gayi—dobara touch strictly mana hai.',
    gradient: 'linear-gradient(145deg, #ff547d 0%, #a8123a 60%, #6d0924 100%)',
    shadowColor: 'rgba(98, 10, 34, 0.72)',
    emoji: '🚨',
    sound: 'boing',
    meter: 96,
  },
  {
    label: 'STOP!',
    headline: 'Oye Parita! Abhi Mana Kiya Tha 😂',
    hint: 'Chalo galti se finger slip hui hogi… maaf kiya! Ab pyaar se haath peeche kar lo.',
    gradient: 'linear-gradient(145deg, #ff8f54 0%, #c93710 60%, #7d1e06 100%)',
    shadowColor: 'rgba(104, 24, 6, 0.72)',
    emoji: '🤨',
    sound: 'uhOh',
    dodgeX: -54,
    meter: 92,
  },
  {
    label: 'MISS ME?',
    headline: 'Button Left Se Right Bhaag Gaya 😏',
    hint: 'Fast reflexes dikha rahi ho? Dekhte hain ye glossy candy jewel kitni der bachta hai!',
    gradient: 'linear-gradient(145deg, #f45ca6 0%, #a1145b 60%, #660a38 100%)',
    shadowColor: 'rgba(92, 12, 52, 0.72)',
    emoji: '🏃',
    sound: 'boing',
    dodgeX: 54,
    dodgeY: -10,
    meter: 88,
  },
  {
    label: 'SHRUNK!',
    headline: 'Stealth Jewel Mode · Mini Button! 🔍',
    hint: 'Ab button itna chhota ho gaya ki magnifying glass lagana padega—still tapping?',
    gradient: 'linear-gradient(145deg, #f9a8d4 0%, #be185d 60%, #70103a 100%)',
    shadowColor: 'rgba(98, 14, 52, 0.72)',
    emoji: '🤏',
    sound: 'boing',
    scale: 0.72,
    dodgeX: -32,
    dodgeY: 12,
    meter: 84,
  },
  {
    label: 'SHHH…',
    headline: 'Butler Alarm: "Kripya Shant Rahein" 🎩',
    hint: 'Candy Kingdom ke royal guards chai chhod kar dekh rahe hain ki next click hoga ya nahi!',
    gradient: 'linear-gradient(145deg, #fde68a 0%, #b45309 62%, #6b2e06 100%)',
    shadowColor: 'rgba(92, 42, 6, 0.72)',
    emoji: '🎩',
    sound: 'uhOh',
    meter: 80,
  },
  {
    label: 'WHICH ONE?',
    headline: 'Cloning Magic! Asli Jewel Dhoondho 👯',
    hint: 'Security ne ek fake sugar-decoy twin bana diya hai—dhyan se asli button pakadna!',
    gradient: 'linear-gradient(145deg, #ff85b3 0%, #b52058 60%, #6e0f34 100%)',
    shadowColor: 'rgba(98, 14, 46, 0.72)',
    emoji: '🎭',
    sound: 'sparkle',
    decoy: true,
    meter: 76,
  },
  {
    label: 'NOPE!',
    headline: 'Sapphire Lock Activated · Access Denied 💎',
    hint: 'Triple-diamond passcode maang raha hai… par tumhara curiosity energy khud master key hai!',
    gradient: 'linear-gradient(145deg, #93c5fd 0%, #1d4ed8 60%, #172554 100%)',
    shadowColor: 'rgba(20, 42, 112, 0.72)',
    emoji: '💎',
    sound: 'boing',
    dodgeX: 40,
    meter: 72,
  },
  {
    label: 'UPSIDE DOWN',
    headline: 'Gravity Glitch! Button Ulta Ho Gaya 🙃',
    hint: 'Tumhari zid ne Sugarplum Salon ki physics hi 180° ghuma di!',
    gradient: 'linear-gradient(145deg, #c4b5fd 0%, #6d28d9 60%, #3b0764 100%)',
    shadowColor: 'rgba(54, 16, 112, 0.72)',
    emoji: '🌀',
    sound: 'boing',
    rotate: 180,
    scale: 0.92,
    meter: 68,
  },
  {
    label: 'BOUNCED!',
    headline: 'Gold Laser Firewall ON! ⚡',
    hint: 'Okay wow… laser grid bhi cross kar liya? Bestieee jiii, tum unstoppable ho!',
    gradient: 'linear-gradient(145deg, #fbbf24 0%, #d97706 58%, #78350f 100%)',
    shadowColor: 'rgba(96, 42, 4, 0.72)',
    emoji: '⚡',
    sound: 'sparkle',
    dodgeX: -46,
    dodgeY: -12,
    shakeCard: true,
    meter: 64,
  },
  {
    label: 'LOADING…',
    headline: 'Fake Self-Destruct Checking… ⏳',
    hint: '99% pe atak gaya kyunki Candy Server ko khud hasi aa rahi hai!',
    gradient: 'linear-gradient(145deg, #fdba74 0%, #c2410c 60%, #7c2d12 100%)',
    shadowColor: 'rgba(104, 30, 8, 0.72)',
    emoji: '📡',
    sound: 'countdownTick',
    fakeLoad: true,
    meter: 60,
  },
  {
    label: 'OVERRIDE',
    headline: 'System Crash! Error 404 Detected 🤖',
    hint: 'WARNING: Subject Parita ka curiosity level normal limits se 500% upar hai!',
    gradient: 'linear-gradient(145deg, #d8b4fe 0%, #7e22ce 60%, #3b0764 100%)',
    shadowColor: 'rgba(66, 18, 108, 0.72)',
    emoji: '⚠️',
    sound: 'uhOh',
    error404: true,
    shakeCard: true,
    meter: 56,
  },
  {
    label: 'MIRROR!',
    headline: 'Double Trouble! Ek Aur Fake Twin 🪞',
    hint: 'Ab mirror reflection ne bhi dhoka de diya—kaunsa real hai check karo!',
    gradient: 'linear-gradient(145deg, #f9a8d4 0%, #9d174d 60%, #500724 100%)',
    shadowColor: 'rgba(84, 12, 40, 0.72)',
    emoji: '🪞',
    sound: 'sparkle',
    decoy: true,
    rotate: -10,
    meter: 52,
  },
  {
    label: 'SERIOUS?!',
    headline: 'Aakhiri Pyaar Bhari Request 🥺',
    hint: 'Pinky promise agar ab ruk jaogi toh ek extra chocolate brownie respect points milenge!',
    gradient: 'linear-gradient(145deg, #fda4af 0%, #be123c 60%, #4c0519 100%)',
    shadowColor: 'rgba(88, 10, 32, 0.72)',
    emoji: '🥺',
    sound: 'uhOh',
    scale: 1.04,
    meter: 48,
  },
  {
    label: 'WAIT 5!',
    headline: 'Royal Alarm ON · Countdown 5… 🔔',
    hint: 'Ab sach mein full Bollywood dramatic countdown start ho gaya hai!',
    gradient: 'linear-gradient(145deg, #fb7185 0%, #9f1239 60%, #4c0519 100%)',
    shadowColor: 'rgba(92, 12, 36, 0.74)',
    emoji: '5️⃣',
    sound: 'countdownTick',
    countdown: 5,
    shakeCard: true,
    meter: 44,
  },
  {
    label: 'WAIT 4!',
    headline: 'Countdown 4… Velvet Curtains Band! 🎭',
    hint: 'Spotlight sirf tumhari finger pe hai—audience bilkul silent!',
    gradient: 'linear-gradient(145deg, #f472b6 0%, #86198f 60%, #3b0764 100%)',
    shadowColor: 'rgba(72, 12, 78, 0.74)',
    emoji: '4️⃣',
    sound: 'countdownTick',
    countdown: 4,
    dodgeX: -28,
    shakeCard: true,
    meter: 40,
  },
  {
    label: 'WAIT 3!',
    headline: 'Countdown 3… Confetti Cannons Ready! 💣',
    hint: 'Abhi bhi reverse gear maar sakti ho bestieee jiii…',
    gradient: 'linear-gradient(145deg, #f43f5e 0%, #881337 60%, #4c0519 100%)',
    shadowColor: 'rgba(98, 12, 38, 0.74)',
    emoji: '3️⃣',
    sound: 'countdownTick',
    countdown: 3,
    dodgeX: 28,
    shakeCard: true,
    meter: 36,
  },
  {
    label: 'WAIT 2!',
    headline: 'Countdown 2… Haath Upar Kar Lo! 🙆',
    hint: 'Giant strawberry marshmallow upar se ready baitha hai!',
    gradient: 'linear-gradient(145deg, #fb923c 0%, #9a3412 60%, #431407 100%)',
    shadowColor: 'rgba(96, 30, 8, 0.74)',
    emoji: '2️⃣',
    sound: 'countdownTick',
    countdown: 2,
    scale: 1.08,
    shakeCard: true,
    meter: 30,
  },
  {
    label: 'WAIT 1!',
    headline: 'Countdown 1… Pakka Dabana Hai?! 😱',
    hint: 'Full 3D slow-motion zoom-in… dhadkan 180 BPM!',
    gradient: 'linear-gradient(145deg, #f59e0b 0%, #b45309 60%, #451a03 100%)',
    shadowColor: 'rgba(98, 42, 6, 0.74)',
    emoji: '1️⃣',
    sound: 'drumroll',
    countdown: 1,
    scale: 1.14,
    shakeCard: true,
    meter: 24,
  },
  {
    label: 'PSYCH! 😂',
    headline: 'Kuch Nahi Phatta! Sirf Prank Tha 🤡',
    hint: 'Itna dar gayi thi kya?! Button toh caramel pudding ka nikla!',
    gradient: 'linear-gradient(145deg, #6ee7b7 0%, #059669 60%, #064e3b 100%)',
    shadowColor: 'rgba(6, 78, 56, 0.72)',
    emoji: '🎉',
    sound: 'baDumTss',
    meter: 20,
  },
  {
    label: 'BRIBE?',
    headline: 'Emergency Peace Treaty Signed! 🍕',
    hint: 'Button haath jod kar bol raha hai: ye lo royal bribe voucher, ab mujhe rest karne do!',
    gradient: 'linear-gradient(145deg, #fde68a 0%, #d97706 60%, #78350f 100%)',
    shadowColor: 'rgba(96, 46, 4, 0.72)',
    emoji: '📜',
    sound: 'baDumTss',
    bribe: true,
    meter: 16,
  },
  {
    label: 'OK, PRESS ME',
    headline: 'Reverse Psychology Activated! 🧠',
    hint: 'Thik hai ab dabao—jitna mann kare! (Dekho ab maza aata hai ya nahi…)',
    gradient: 'linear-gradient(145deg, #93c5fd 0%, #2563eb 60%, #1e3a8a 100%)',
    shadowColor: 'rgba(24, 52, 128, 0.72)',
    emoji: '😌',
    sound: 'sparkle',
    reverseTrap: true,
    scale: 0.84,
    meter: 12,
  },
  {
    label: 'GOTCHA!',
    headline: 'Haha Phir Se Mana Kar Diya! 😜',
    hint: 'Bola tha na ye button full nautanki karta hai—bas royal finale door hai!',
    gradient: 'linear-gradient(145deg, #f472b6 0%, #86198f 60%, #4a044e 100%)',
    shadowColor: 'rgba(84, 16, 92, 0.72)',
    emoji: '😝',
    sound: 'boing',
    dodgeX: -36,
    rotate: -14,
    meter: 8,
  },
  {
    label: 'MUMMY? 😱',
    headline: 'Aakhiri Warning: Mummy Ko Bataun?! 🩴',
    hint: 'Chancla satellite lock on target! Ab bhi tap karne ki himmat bachi hai?',
    gradient: 'linear-gradient(145deg, #fb7185 0%, #be123c 60%, #4c0519 100%)',
    shadowColor: 'rgba(92, 10, 34, 0.72)',
    emoji: '🩴',
    sound: 'uhOh',
    dodgeX: 44,
    dodgeY: -8,
    shakeCard: true,
    meter: 11,
  },
  {
    label: 'SMILE GST',
    headline: '₹500 Smile Tax Lag Gaya! 🧾',
    hint: 'Bill generate ho raha hai… payable currency: 1 extra chocolate pastry + 2 laughs!',
    gradient: 'linear-gradient(145deg, #fde68a 0%, #d97706 60%, #78350f 100%)',
    shadowColor: 'rgba(96, 46, 4, 0.72)',
    emoji: '🧾',
    sound: 'baDumTss',
    scale: 0.94,
    meter: 10,
  },
  {
    label: 'NOT A CAT?',
    headline: 'Security Captcha: Are You a Curious Cat? 🐱',
    hint: 'Select all squares containing a button that should NOT be pressed… (hint: all of them!).',
    gradient: 'linear-gradient(145deg, #c4b5fd 0%, #6d28d9 60%, #3b0764 100%)',
    shadowColor: 'rgba(54, 16, 112, 0.72)',
    emoji: '🐱',
    sound: 'boing',
    decoy: true,
    meter: 9,
  },
  {
    label: 'WIFI GAYA',
    headline: 'Buffering… 99% Se Wapas 2% Pe! 📶',
    hint: 'Arre router ko phoonk maar ke dekho—shayed button ka attitude theek ho jaaye!',
    gradient: 'linear-gradient(145deg, #93c5fd 0%, #1d4ed8 60%, #172554 100%)',
    shadowColor: 'rgba(20, 42, 112, 0.72)',
    emoji: '📶',
    sound: 'countdownTick',
    fakeLoad: true,
    meter: 8,
  },
  {
    label: 'CHAI BREAK',
    headline: 'Button Is On Official Masala Chai Break ☕',
    hint: 'Do biscuit aur ek cutting chai ke bina ab next stage load nahi hoga—please wait (ya tap kar do 😂).',
    gradient: 'linear-gradient(145deg, #fdba74 0%, #b45309 60%, #6b2e06 100%)',
    shadowColor: 'rgba(92, 42, 6, 0.72)',
    emoji: '☕',
    sound: 'uhOh',
    rotate: 12,
    meter: 7,
  },
  {
    label: 'LAWYER ⚖️',
    headline: 'Candy Supreme Court Ka Notice Aaya! 📜',
    hint: 'Section 2027-A: Lagataar bina permission luxury button dabana full iconic harkat mana jayega!',
    gradient: 'linear-gradient(145deg, #f8fafc 0%, #64748b 60%, #1e293b 100%)',
    shadowColor: 'rgba(30, 41, 59, 0.72)',
    emoji: '⚖️',
    sound: 'drumroll',
    error404: true,
    meter: 6,
  },
  {
    label: 'TINY!!',
    headline: 'Microscope Jewel Mode Unlocked! 🔬',
    hint: 'Button ne apna diet plan follow kar liya—itna chhota ho kar bhi pakda gaya?!',
    gradient: 'linear-gradient(145deg, #f9a8d4 0%, #be185d 60%, #500724 100%)',
    shadowColor: 'rgba(98, 14, 52, 0.72)',
    emoji: '🔬',
    sound: 'boing',
    scale: 0.68,
    dodgeX: -48,
    dodgeY: 14,
    meter: 5,
  },
  {
    label: 'GHOST BOO',
    headline: 'Stealth Invisible Ninja Mode! 👻',
    hint: 'Button socha chhup jayega… par tumhara sniper aim alag level ka nikla!',
    gradient: 'linear-gradient(145deg, #e2e8f0 0%, #7c3aed 62%, #2e1065 100%)',
    shadowColor: 'rgba(46, 16, 101, 0.72)',
    emoji: '👻',
    sound: 'sparkle',
    rotate: -180,
    dodgeX: 46,
    meter: 4,
  },
  {
    label: 'PLOT TWIST',
    headline: 'Emotional Confession Loading… 🥹',
    hint: 'Sach boloon? Button bas attention ke liye bhaag raha tha… asal mein ise tumhare taps pasand hain!',
    gradient: 'linear-gradient(145deg, #fda4af 0%, #e11d48 58%, #881337 100%)',
    shadowColor: 'rgba(98, 14, 46, 0.72)',
    emoji: '🥹',
    sound: 'sparkle',
    scale: 1.05,
    meter: 4,
  },
  {
    label: 'PAPARAZZI',
    headline: 'Red Carpet Flash! Smile For Camera 📸',
    hint: 'Breaking News: Parita ne officially Guinness Record for Curiosity tod diya!',
    gradient: 'linear-gradient(145deg, #fef08a 0%, #ec4899 58%, #701a75 100%)',
    shadowColor: 'rgba(92, 16, 86, 0.72)',
    emoji: '📸',
    sound: 'applause',
    shakeCard: true,
    meter: 3,
  },
  {
    label: 'ATCHOO! 🤧',
    headline: 'Drumroll 2.0… Wait… ATCHOO! Bless You!',
    hint: 'Oops! Final reveal se pehle button ko khud chheenk aa gayi—pakka ab real VIP gate hai!',
    gradient: 'linear-gradient(145deg, #6ee7b7 0%, #0d9488 60%, #134e4a 100%)',
    shadowColor: 'rgba(19, 78, 74, 0.72)',
    emoji: '🤧',
    sound: 'baDumTss',
    dodgeX: 24,
    meter: 3,
  },
  {
    label: 'STAMP OK',
    headline: 'Royal Ink Stamp Approved · Verified ✅',
    hint: 'Curiosity Department ne official green signal de diya hai… ab velvet rope khulne wali hai!',
    gradient: 'linear-gradient(145deg, #a7f3d0 0%, #059669 60%, #064e3b 100%)',
    shadowColor: 'rgba(6, 78, 56, 0.72)',
    emoji: '✅',
    sound: 'sparkle',
    scale: 1.02,
    meter: 2,
  },
  {
    label: 'VIP ROPE',
    headline: 'Golden Velvet Rope Open Ho Gayi! ✨',
    hint: 'Chalo respect! 35 warning boards tod kar VIP lounge tak pahunch gayi ho!',
    gradient: 'linear-gradient(145deg, #f9d88b 0%, #b45309 60%, #5e2408 100%)',
    shadowColor: 'rgba(96, 40, 8, 0.72)',
    emoji: '🥂',
    sound: 'sparkle',
    meter: 1,
  },
  {
    label: 'FINAL TAP',
    headline: 'Royal Spotlight ON · Drumroll 🥁',
    hint: 'Okay legend Parita! Agle tap pe tumhara permanent 2027 Candy Kingdom VIP Pass lock hoga!',
    gradient: 'linear-gradient(145deg, #f9a8d4 0%, #be185d 58%, #500724 100%)',
    shadowColor: 'rgba(98, 14, 52, 0.74)',
    emoji: '🥁',
    sound: 'drumroll',
    scale: 1.08,
    meter: 1,
  },
  {
    label: 'CROWNED',
    headline: 'Queen of Curiosity 2027! 👑',
    hint: 'Royal VIP crown forever unlocked! Chaaho toh taaliyan bajati raho, ya neeche "Replay From Stage 1" se phir shuru karo.',
    gradient: 'linear-gradient(145deg, #fff6cf 0%, #f2c46d 45%, #c5821d 100%)',
    shadowColor: 'rgba(116, 72, 8, 0.74)',
    emoji: '👑',
    sound: 'applause',
    finale: true,
    meter: 0,
  },
];

const FINALE_EXTRA_NOTES = [
  'Already unlocked hai Queen! Button ab sirf royal taaliyan baja raha hai 👏👑',
  'Still tapping? Respect! +1000 Curiosity Points for Parita, meri bestieee jiii 😂',
  'Ye button ab permanent VIP mode pe hai — restart karna ho toh neeche "Replay From Stage 1" dabao!',
  'Zero regrets, maximum smiles — Queen of Curiosity title ab hamesha tumhara hai ✨',
  'Button thak gaya par tum nahi! Official Trophy: Finger of Steel 2027 🏆',
  'Arre ab chai pi lo madam, saare 38 stages already conquer ho chuke hain ☕😄',
  'Breaking news: ye button ab har tap pe invisible confetti fek raha hai 🎉',
  'No auto-replay! Ye crown forever save ho gaya — chaaho toh neeche Replay button se fresh tour maaro 👑',
];

const REACTION_EMOJIS = ['😂', '🤣', '😭', '👏'];

interface FloatingEmoji {
  id: number;
  x: number;
  emoji: string;
}

export const FunnyCornerChapter: React.FC<FunnyCornerChapterProps> = ({
  favoriteJokes,
  onToggleFavorite,
  claimedAwards = [],
  onClaimAward,
  onNext,
}) => {
  const [tab, setTab] = useState<FunnyTab>('jokes');
  const [flying, setFlying] = useState<FloatingEmoji[]>([]);
  const timersRef = useRef<number[]>([]);

  // Local fallback if parent doesn't supply optional award persistence
  const [localAwards, setLocalAwards] = useState<string[]>([]);
  const awardSet = new Set(onClaimAward ? claimedAwards : localAwards);

  // Comedy Deck (strict end — never silently wraps back to Card #1)
  const [cardIdx, setCardIdx] = useState(0);
  const [jokesFinished, setJokesFinished] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Don't Press Prank Button (38 stages, NEVER auto-replays on last stage!)
  const [prankStep, setPrankStep] = useState(0);
  const [totalPresses, setTotalPresses] = useState(0);
  const [finaleTaps, setFinaleTaps] = useState(0);
  const [wobble, setWobble] = useState(false);
  const [shakeStage, setShakeStage] = useState(false);
  const [decoyNote, setDecoyNote] = useState<string | null>(null);
  const [fakeLoadPct, setFakeLoadPct] = useState(0);

  // Fun Quiz
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [tagScores, setTagScores] = useState<Record<string, number>>({});
  const [quizDone, setQuizDone] = useState(false);

  // Honesty Tests
  const [challengeChoices, setChallengeChoices] = useState<Record<string, number>>({});

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  const launchBurst = (emoji: string, count = 6) => {
    const base = Date.now() + Math.floor(Math.random() * 1000);
    const items: FloatingEmoji[] = Array.from({ length: count }, (_, i) => ({
      id: base + i,
      x: 16 + Math.random() * 68,
      emoji,
    }));
    setFlying((prev) => [...prev.slice(-10), ...items]);
    scheduleTimeout(() => {
      setFlying((prev) => prev.filter((e) => !items.some((x) => x.id === e.id)));
    }, 950);
  };

  const deckItems = showSavedOnly
    ? FUNNY_ITEMS.filter((it) => favoriteJokes.includes(it.id))
    : FUNNY_ITEMS;
  const safeDeckIdx = deckItems.length > 0 ? Math.min(cardIdx, deckItems.length - 1) : 0;
  const activeCard = deckItems[safeDeckIdx] ?? null;
  const isLiked = activeCard ? favoriteJokes.includes(activeCard.id) : false;

  const moveCard = (delta: number) => {
    if (deckItems.length === 0) return;
    sfx.click();
    setRevealed(false);
    const next = safeDeckIdx + delta;
    if (next < 0) {
      setCardIdx(0);
      return;
    }
    if (next >= deckItems.length) {
      sfx.applause();
      launchBurst('😂', 10);
      setJokesFinished(true);
      return;
    }
    setJokesFinished(false);
    setCardIdx(next);
  };

  const randomCard = () => {
    if (deckItems.length <= 1) return;
    sfx.boing();
    setRevealed(false);
    setJokesFinished(false);
    let next = Math.floor(Math.random() * deckItems.length);
    if (next === safeDeckIdx) next = (next + 1) % deckItems.length;
    setCardIdx(next);
  };

  const handlePrankPress = () => {
    sfx.unlockAudio();
    setDecoyNote(null);
    // CRITICAL: Pressing the main button on the final stage NEVER replays/resets!
    if (prankStep >= PRANK_STAGES.length - 1) {
      sfx.applause();
      setTotalPresses((p) => p + 1);
      setFinaleTaps((t) => t + 1);
      launchBurst('👑', 14);
      setWobble(true);
      scheduleTimeout(() => setWobble(false), 260);
      return;
    }
    setTotalPresses((p) => p + 1);
    const next = prankStep + 1;
    setPrankStep(next);
    const st = PRANK_STAGES[next];
    if (st.sound === 'countdownTick') sfx.countdownTick(st.countdown === 1);
    else sfx[st.sound]();
    launchBurst(st.emoji, next === PRANK_STAGES.length - 1 ? 18 : 7);
    setWobble(true);
    scheduleTimeout(() => setWobble(false), 260);
    if (st.shakeCard) {
      setShakeStage(true);
      scheduleTimeout(() => setShakeStage(false), 420);
    }
    if (st.fakeLoad) {
      setFakeLoadPct(22);
      scheduleTimeout(() => setFakeLoadPct(68), 220);
      scheduleTimeout(() => setFakeLoadPct(99), 520);
    } else {
      setFakeLoadPct(0);
    }
  };

  const handleDecoyPress = () => {
    sfx.unlockAudio();
    sfx.boing();
    setTotalPresses((p) => p + 1);
    setDecoyNote('Haha! Ye fake decoy tha 😝 Doosre wale button ko tap karo!');
    launchBurst('🤡', 5);
    setShakeStage(true);
    scheduleTimeout(() => setShakeStage(false), 380);
  };

  const handlePickAnswer = (optIdx: number, tag: 'chaos' | 'chill' | 'innocent') => {
    if (pickedOpt !== null) return;
    sfx.pop(optIdx + 1);
    setPickedOpt(optIdx);
    setTagScores((prev) => ({ ...prev, [tag]: (prev[tag] ?? 0) + 1 }));
    launchBurst('😄', 4);
  };

  const handleNextQuestion = () => {
    if (qIdx < QUIZ_QUESTIONS.length - 1) {
      sfx.click();
      setQIdx((q) => q + 1);
      setPickedOpt(null);
    } else {
      sfx.applause();
      launchBurst('🎉', 10);
      setQuizDone(true);
    }
  };

  const resetQuiz = () => {
    sfx.click();
    setQIdx(0);
    setPickedOpt(null);
    setTagScores({});
    setQuizDone(false);
  };

  const claimAward = (id: string) => {
    if (awardSet.has(id)) return;
    sfx.applause();
    launchBurst('🏆', 8);
    if (onClaimAward) {
      onClaimAward(id);
    } else {
      setLocalAwards((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const winningTag = (Object.entries(tagScores).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'chaos') as
    | 'chaos'
    | 'chill'
    | 'innocent';
  const quizResult = QUIZ_RESULTS[winningTag];
  const currentQuestion = QUIZ_QUESTIONS[qIdx];
  const currentPrank = PRANK_STAGES[prankStep];

  const tabs: Array<{ id: FunnyTab; label: string; icon: React.FC<{ className?: string }>; hot?: boolean }> = [
    { id: 'jokes', label: 'Jokes', icon: MessageSquare },
    { id: 'dont-press', label: "Don't Press", icon: ShieldAlert, hot: true },
    { id: 'quiz', label: 'Fun Quiz', icon: HelpCircle },
    { id: 'tests', label: 'Honesty Tests', icon: Eye },
    { id: 'awards', label: `Awards (${awardSet.size}/${SILLY_AWARDS.length})`, icon: Trophy },
  ];

  return (
    <section className="relative min-h-[100svh] w-full pt-20 pb-28 px-4 text-[#fff8f0] overflow-x-clip">
      {/* Sugarplum Comedy Salon — Luxury Candy Boulevard Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#1e0b1a]">
        <img
          src={ASSETS.luxuryLounge}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-58 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 14%, rgba(245,163,190,0.22), transparent 45%), radial-gradient(circle at 82% 20%, rgba(242,196,109,0.22), transparent 44%), linear-gradient(178deg, rgba(28,10,26,0.76) 0%, rgba(36,13,34,0.85) 55%, rgba(20,7,18,0.95) 100%)',
          }}
        />
      </div>

      {/* Gentle Floating Reaction Burst */}
      <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden" aria-hidden="true">
        {flying.map((item) => (
          <span
            key={item.id}
            style={{ left: `${item.x}%`, bottom: '28%' }}
            className="absolute text-4xl animate-emoji-float drop-shadow-md"
          >
            {item.emoji}
          </span>
        ))}
      </div>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <header className="text-center space-y-2.5 animate-fade-up pt-2">
          <p className="text-xs font-mono tracking-[0.2em] text-[#f5cb7a]">
            04 · {FUNNY_INTRO.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-gold-gradient leading-[1.08] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
            {FUNNY_INTRO.headline}
          </h1>
          <p className="text-sm sm:text-base text-[#f2dce8]/86 max-w-2xl mx-auto leading-relaxed">
            {FUNNY_INTRO.note}
          </p>

          {/* Quiet Unboxed Metadata */}
          <div className="pt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-mono text-[#ffbfd6] tabular-nums">
            <span>{FUNNY_ITEMS.length} Jokes</span>
            <span className="text-white/25" aria-hidden="true">·</span>
            <span>{favoriteJokes.length} Saved</span>
            <span className="text-white/25" aria-hidden="true">·</span>
            <span>{awardSet.size}/{SILLY_AWARDS.length} Awards</span>
            {tab !== 'dont-press' && (
              <>
                <span className="text-white/25" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => {
                    sfx.unlockAudio();
                    sfx.boing();
                    setTab('dont-press');
                  }}
                  className="text-[#f5cb7a] underline underline-offset-4 hover:text-[#ffe8a6] cursor-pointer"
                >
                  Open Don&apos;t Press Button →
                </button>
              </>
            )}
          </div>
        </header>

        {/* Clean Single-Row Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Funny Corner sections"
          className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[#27102c]/88 border border-[#f2c46d]/25 backdrop-blur-md shadow-xl"
        >
          {tabs.map(({ id, label, icon: Icon, hot }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  sfx.unlockAudio();
                  sfx.click();
                  setTab(id);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? hot
                      ? 'bg-gradient-to-r from-[#ff4f72] to-[#c01843] text-white shadow-lg'
                      : 'bg-gradient-to-r from-[#f5cb7a] to-[#f4a6c2] text-[#281122] shadow-md'
                    : hot
                    ? 'text-[#ff9eb8] hover:bg-[#ff4f72]/16 hover:text-white'
                    : 'text-[#f0d8e4]/82 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Card */}
        <div className="rounded-[28px] candy-glass-dark p-6 sm:p-10">
          {/* TAB 1: COMEDY DECK (All 10 Jokes + Saved Filter) */}
          {tab === 'jokes' && (
            <div className="space-y-6 max-w-2xl mx-auto text-center animate-page-reveal">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#e8c6d8]">
                <span className="tabular-nums">
                  {activeCard
                    ? `Card ${safeDeckIdx + 1} of ${deckItems.length} · `
                    : 'No saved jokes yet · '}
                  {activeCard && <strong className="text-[#f5cb7a]">{activeCard.label}</strong>}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setRevealed(false);
                    setJokesFinished(false);
                    setCardIdx(0);
                    setShowSavedOnly((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    showSavedOnly
                      ? 'bg-[#e04f80]/25 border-[#ff9ec2] text-[#ffd4e4]'
                      : 'bg-white/8 border-white/18 text-[#f3dce7] hover:bg-white/14'
                  }`}
                >
                  <Heart className={`w-3 h-3 ${showSavedOnly ? 'fill-current' : ''}`} />
                  <span>{showSavedOnly ? `Saved (${favoriteJokes.length})` : `Filter Saved (${favoriteJokes.length})`}</span>
                </button>
              </div>

              {!activeCard ? (
                <div className="py-10 space-y-4">
                  <p className="text-sm sm:text-base text-[#ebd6e2]/85">
                    Abhi koi joke Save nahi kiya hai—pehle All Jokes dekho aur jo favourite lage uska heart dabao!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setShowSavedOnly(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#f4a6c2] text-[#281122] text-xs font-bold cursor-pointer"
                  >
                    Show All {FUNNY_ITEMS.length} Jokes
                  </button>
                </div>
              ) : jokesFinished ? (
                <div className="py-10 space-y-4 animate-bloom-pop">
                  <div className="text-5xl">🎉</div>
                  <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#f5cb7a]">
                    All {deckItems.length} Jokes Complete!
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-gold-gradient">
                    Poora Comedy Deck Khatam!
                  </h2>
                  <p className="text-sm text-[#f0d8e4]/86 max-w-md mx-auto">
                    Has ke thak gayi? Chalo ab Don&apos;t Press button ko thoda chedte hain, ya neeche se phir shuru karo!
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setJokesFinished(false);
                        setCardIdx(0);
                        setRevealed(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Start Over From #1
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.boing();
                        setTab('dont-press');
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff547d] to-[#c01843] text-xs font-bold text-white cursor-pointer shadow-lg"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" /> Open Don&apos;t Press Button →
                    </button>
                  </div>
                </div>
              ) : (
                <div key={activeCard.id} className="space-y-6 animate-page-reveal">
                  <div className="space-y-4 py-3 min-h-[150px] flex flex-col justify-center">
                    <h2 className="font-display text-2xl sm:text-3xl text-[#fff8f0] leading-snug text-balance">
                      {activeCard.setup}
                    </h2>

                    {revealed ? (
                      <div className="pt-5 border-t border-white/14 space-y-3 animate-bloom-pop">
                        <p className="text-lg sm:text-xl font-bold leading-relaxed text-[#ffbcd4]">
                          {activeCard.punchline}
                        </p>
                        {activeCard.extra && (
                          <p className="text-xs sm:text-sm text-[#e8d3e0]/82">{activeCard.extra}</p>
                        )}
                        <div className="pt-2 flex justify-center gap-2.5">
                          {REACTION_EMOJIS.map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() => {
                                sfx.pop(3);
                                launchBurst(em, 7);
                              }}
                              className="w-11 h-11 rounded-full bg-white/10 border border-white/20 text-xl hover:scale-115 active:scale-90 transition cursor-pointer"
                              aria-label={`React with ${em}`}
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="pt-3">
                        <button
                          type="button"
                          onClick={() => {
                            sfx.unlockAudio();
                            sfx.baDumTss();
                            launchBurst('😂', 6);
                            setRevealed(true);
                          }}
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#d44679] to-[#d9783e] text-white text-sm font-bold shadow-lg hover:scale-[1.03] active:scale-[0.97] transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span>Reveal Punchline</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      disabled={safeDeckIdx === 0}
                      onClick={() => moveCard(-1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 disabled:opacity-35 text-xs font-semibold text-white transition cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Prev
                    </button>
                    <button
                      type="button"
                      onClick={randomCard}
                      disabled={deckItems.length <= 1}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#f2c46d] text-[#241320] text-xs font-bold hover:brightness-105 disabled:opacity-40 transition cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" /> Random
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        onToggleFavorite(activeCard.id);
                        if (!isLiked) launchBurst('💗', 5);
                      }}
                      className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        isLiked
                          ? 'bg-[#e04f80]/25 border-[#ff9ec2] text-[#ffd4e4]'
                          : 'bg-white/8 border-white/20 text-white/90 hover:bg-white/14'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                      <span>{isLiked ? 'Saved' : 'Save'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCard(1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-white transition cursor-pointer"
                    >
                      {safeDeckIdx < deckItems.length - 1 ? 'Next' : 'Finish Deck'} <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: THE ICONIC 38-STAGE DON'T PRESS PRANK BUTTON */}
          {tab === 'dont-press' && (
            <div className={`space-y-6 text-center max-w-xl mx-auto animate-page-reveal ${shakeStage ? 'animate-vault-shake' : ''}`}>
              <div className="space-y-2">
                <p className="text-xs font-mono tracking-[0.2em] text-[#ff9eb8] tabular-nums">
                  Stage {prankStep + 1} of {PRANK_STAGES.length} · Presses: {totalPresses}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl text-[#fff8f0] leading-tight text-balance">
                  {currentPrank.headline}
                </h2>
                <p className="text-sm text-[#f0d8e4]/86 leading-relaxed">{currentPrank.hint}</p>
              </div>

              {/* Resistance Meter */}
              <div className="space-y-1.5 max-w-sm mx-auto">
                <div className="flex justify-between text-[11px] font-mono text-[#e8c6d8] tabular-nums">
                  <span>Self-Control Meter</span>
                  <span>{currentPrank.meter}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/10 border border-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${currentPrank.meter}%`,
                      background:
                        currentPrank.meter > 50
                          ? 'linear-gradient(90deg, #f5cb7a 0%, #6ee7b7 100%)'
                          : 'linear-gradient(90deg, #ff4f72 0%, #f5cb7a 100%)',
                    }}
                  />
                </div>
              </div>

              {/* Special Stage Overlays */}
              {currentPrank.fakeLoad && (
                <div className="rounded-2xl bg-[#1a0a1e] border border-[#fb923c]/55 p-4 text-left space-y-2 animate-bloom-pop shadow-xl">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-[#fdba74] tabular-nums">
                    <span>CANDY_SERVER_VERIFICATION.EXE</span>
                    <span>{fakeLoadPct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#fb923c] to-[#f5cb7a] transition-all duration-300"
                      style={{ width: `${fakeLoadPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#fde6cf]/85">
                    Status: Stuck at 99% because curiosity won&apos;t stop clicking… tap again to force bypass!
                  </p>
                </div>
              )}

              {currentPrank.error404 && (
                <div className="rounded-2xl bg-[#160a1e] border border-[#c084fc]/55 p-4 text-left space-y-1.5 animate-bloom-pop shadow-xl">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#d8b4fe]">
                    <AlertTriangle className="w-4 h-4" />
                    <span>ERROR_404_PATIENCE_NOT_FOUND</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#f0e4ff]/90">
                    Warning: Subject Parita ne saare warning boards ignore kar diye hain. Firewall ab emergency countdown pe switch ho raha hai.
                  </p>
                </div>
              )}

              {typeof currentPrank.countdown === 'number' && (
                <div className="rounded-2xl bg-[#340d1d] border-2 border-[#fb7185]/70 p-4 text-center space-y-1 animate-bloom-pop shadow-[0_0_32px_rgba(244,63,94,0.3)]">
                  <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#fda4af]">
                    Dramatic Confetti Warning
                  </p>
                  <p className="font-display text-3xl text-[#fff0f4] tabular-nums">
                    T-MINUS {currentPrank.countdown}…
                  </p>
                </div>
              )}

              {currentPrank.bribe && (
                <div className="rounded-2xl bg-gradient-to-r from-[#3d2511] to-[#2e1624] border border-[#fbbf24]/60 p-4 text-center space-y-1 animate-bloom-pop shadow-xl">
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#fde68a]">
                    Official Candy Peace Voucher
                  </p>
                  <p className="font-display text-lg text-[#fff7e2]">
                    1 Free Imaginary Chocolate Pizza + Unlimited Respect 🍕
                  </p>
                  <p className="text-xs text-[#f7dfb4]/82">
                    Condition: Button ko ab shanti se chhod do (ya next tap pe reverse psychology try karo)!
                  </p>
                </div>
              )}

              {currentPrank.reverseTrap && (
                <div className="rounded-2xl bg-[#111f3f]/90 border border-[#60a5fa]/55 p-3.5 text-xs sm:text-sm text-[#dbeafe] animate-bloom-pop">
                  Oh? Ab &ldquo;OK, PRESS ME&rdquo; bol diya toh phir bhi dabaya jaa raha hai? Legend behavior!
                </div>
              )}

              {decoyNote && (
                <div className="rounded-xl bg-[#3f1428] border border-[#ff85b3]/60 px-4 py-2 text-xs font-semibold text-[#ffd1e2] animate-bloom-pop">
                  {decoyNote}
                </div>
              )}

              {currentPrank.finale && (
                <div className="rounded-3xl bg-gradient-to-br from-[#3a1f28] via-[#2b1433] to-[#3f2c12] border-2 border-[#f2c46d]/85 p-6 space-y-2.5 animate-bloom-pop shadow-[0_0_52px_rgba(242,196,109,0.34)]">
                  <Crown className="w-11 h-11 mx-auto text-[#f5cb7a] drop-shadow" />
                  <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#ffe29e]">
                    2027 Holographic Candy VIP Pass · Permanently Unlocked
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl text-gold-gradient">
                    Parita · Queen of Curiosity
                  </h3>
                  <p className="text-xs sm:text-sm text-[#f3e1ec]/90">
                    Saare {PRANK_STAGES.length} royal stages {totalPresses} taps mein unlock kar liye!
                  </p>
                  {finaleTaps > 0 && (
                    <p className="pt-2 border-t border-[#f2c46d]/30 text-xs font-semibold text-[#ffe8a6] animate-fade-up">
                      {FINALE_EXTRA_NOTES[(finaleTaps - 1) % FINALE_EXTRA_NOTES.length]}
                    </p>
                  )}
                </div>
              )}

              {/* Fabergé Royal Velvet Jewel Vault Pedestal & Sleek Jewelled Cabochon Button */}
              <div className="relative pt-8 pb-6 px-5 rounded-[30px] bg-[radial-gradient(circle_at_50%_40%,_rgba(245,203,122,0.22),_rgba(44,12,38,0.88)_58%,_rgba(20,6,22,0.96)_100%)] border-2 border-[#e3b968]/65 flex flex-col items-center justify-center gap-5 min-h-[235px] overflow-hidden shadow-[0_24px_65px_rgba(0,0,0,0.52),inset_0_0_0_1px_rgba(255,245,210,0.18)]">
                {/* Double hairline inner gold frame & corner diamond studs */}
                <span className="pointer-events-none absolute inset-2 rounded-[22px] border border-[#f5cb7a]/28" aria-hidden="true" />
                <span className="pointer-events-none absolute top-3.5 left-3.5 w-2 h-2 rotate-45 bg-gradient-to-br from-[#fff9e2] to-[#d99d3b] shadow-sm" aria-hidden="true" />
                <span className="pointer-events-none absolute top-3.5 right-3.5 w-2 h-2 rotate-45 bg-gradient-to-br from-[#fff9e2] to-[#d99d3b] shadow-sm" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-3.5 left-3.5 w-2 h-2 rotate-45 bg-gradient-to-br from-[#fff9e2] to-[#d99d3b] shadow-sm" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-3.5 right-3.5 w-2 h-2 rotate-45 bg-gradient-to-br from-[#fff9e2] to-[#d99d3b] shadow-sm" aria-hidden="true" />

                {/* Ambient gold vault spotlight rings */}
                <span
                  className="pointer-events-none absolute w-48 h-48 rounded-full border border-dashed border-[#f2c46d]/28 animate-ring-spin"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute w-36 h-36 rounded-full bg-[radial-gradient(circle,_rgba(246,210,126,0.22),_transparent_70%)]"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex flex-wrap items-center justify-center gap-6">
                  {currentPrank.decoy && (
                    <button
                      type="button"
                      onClick={handleDecoyPress}
                      className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1.5 cursor-pointer transition-transform hover:scale-105 active:scale-95 select-none"
                      style={{
                        background: 'linear-gradient(145deg, #fff0c2 0%, #c8912d 55%, #7c5012 100%)',
                        boxShadow: '0 10px 24px rgba(0,0,0,0.5)',
                      }}
                    >
                      <span
                        className="w-full h-full rounded-full flex flex-col items-center justify-center gap-0.5 font-display font-bold text-xs tracking-wide text-white border-2 border-white/40"
                        style={{
                          background: 'linear-gradient(145deg, #ff7aa8 0%, #9d174d 100%)',
                          boxShadow: 'inset 0 6px 12px rgba(255,255,255,0.42), inset 0 -5px 10px rgba(0,0,0,0.28)',
                        }}
                      >
                        <span className="text-lg">🎪</span>
                        <span className="px-1.5 leading-tight">PICK ME?</span>
                      </span>
                    </button>
                  )}

                  <div
                    className="relative z-10 transition-transform duration-300"
                    style={{
                      transform: `translate(${currentPrank.dodgeX ?? 0}px, ${currentPrank.dodgeY ?? 0}px) scale(${currentPrank.scale ?? 1}) rotate(${currentPrank.rotate ?? 0}deg) ${wobble ? 'scale(0.91)' : ''}`,
                    }}
                  >
                    {/* Outer 24K Gold Jewelled Fabergé Bezel with 4 Cardinal Diamond Studs */}
                    <div
                      className="relative p-2 sm:p-2.5 rounded-full shadow-[0_18px_46px_rgba(0,0,0,0.68),0_0_34px_rgba(242,196,109,0.34)]"
                      style={{
                        background: 'conic-gradient(from 40deg, #fff6d4, #c98e2c, #f8d88e, #8d5c14, #fff0ba, #c98e2c, #fff6d4)',
                      }}
                    >
                      <span className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-white via-[#fff3cc] to-[#e4b354] border border-[#8d5c14]/45 shadow-md z-20" aria-hidden="true" />
                      <span className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-white via-[#fff3cc] to-[#e4b354] border border-[#8d5c14]/45 shadow-md z-20" aria-hidden="true" />
                      <span className="pointer-events-none absolute top-1/2 -left-1 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-white via-[#fff3cc] to-[#e4b354] border border-[#8d5c14]/45 shadow-md z-20" aria-hidden="true" />
                      <span className="pointer-events-none absolute top-1/2 -right-1 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-white via-[#fff3cc] to-[#e4b354] border border-[#8d5c14]/45 shadow-md z-20" aria-hidden="true" />

                      <div className="p-0.5 rounded-full bg-[#240a1c]/80">
                        <button
                          type="button"
                          onClick={handlePrankPress}
                          className="relative overflow-hidden w-28 h-28 sm:w-32 sm:h-32 rounded-full font-display font-bold text-xs sm:text-sm tracking-wide cursor-pointer transition-transform hover:scale-[1.04] active:translate-y-1 select-none flex flex-col items-center justify-center gap-0.5 border-[3px] border-[#fff6de]/70"
                          style={{
                            background: currentPrank.gradient,
                            boxShadow: `0 7px 0 ${currentPrank.shadowColor}, 0 16px 32px rgba(0,0,0,0.52), inset 0 9px 18px rgba(255,255,255,0.55), inset 0 -8px 14px rgba(0,0,0,0.28)`,
                            color: currentPrank.finale ? '#2a1608' : '#ffffff',
                          }}
                        >
                          {/* Glossy Sugar-Glass Specular Highlight */}
                          <span
                            className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 w-16 h-6 rounded-full bg-white/40 blur-[2px]"
                            aria-hidden="true"
                          />
                          <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/24 to-transparent animate-foil-shimmer" aria-hidden="true" />
                          <span className="relative z-10 text-2xl drop-shadow">{currentPrank.emoji}</span>
                          <span className="relative z-10 px-2 leading-tight drop-shadow-sm">{currentPrank.label}</span>
                          <span className="relative z-10 text-[8px] font-mono uppercase tracking-[0.18em] opacity-85">
                            {currentPrank.finale ? 'VIP LOCKED' : `${prankStep + 1}/${PRANK_STAGES.length}`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Engraved Satin-Gold Museum Nameplate */}
                <div className="relative z-10 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#2c1220] via-[#4a2614] to-[#2c1220] border border-[#e6be70]/55 shadow-md">
                  <p className="text-[9px] font-mono uppercase tracking-[0.26em] text-[#fce3a2]">
                    ✦ Royal Curiosity Vault · Edition 2027 ✦
                  </p>
                </div>
              </div>

              {(prankStep > 0 || totalPresses > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setPrankStep(0);
                    setTotalPresses(0);
                    setFinaleTaps(0);
                    setDecoyNote(null);
                    setFakeLoadPct(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-[#f2c46d]/25 text-xs font-semibold text-[#ffe8ba] cursor-pointer transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Replay From Stage 1
                </button>
              )}
            </div>
          )}

          {/* TAB 3: FUN QUIZ */}
          {tab === 'quiz' && (
            <div className="max-w-xl mx-auto animate-page-reveal">
              {!quizDone ? (
                <div key={qIdx} className="space-y-6 animate-page-reveal">
                  <div className="space-y-2 text-center">
                    <p className="text-xs font-mono text-[#ff9ec2] tabular-nums">
                      Question {qIdx + 1} of {QUIZ_QUESTIONS.length}
                    </p>
                    <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ff88b2] to-[#f2c46d] transition-all duration-300"
                        style={{ width: `${((qIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                      />
                    </div>
                    <h2 className="pt-2 font-display text-2xl sm:text-3xl text-[#fff8f0] leading-snug text-balance">
                      {currentQuestion.q}
                    </h2>
                  </div>

                  <div className="space-y-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const chosen = pickedOpt === idx;
                      const dimmed = pickedOpt !== null && !chosen;
                      return (
                        <button
                          key={opt.text}
                          type="button"
                          onClick={() => handlePickAnswer(idx, opt.tag)}
                          className={`w-full text-left px-5 py-4 rounded-2xl border text-sm sm:text-base font-medium transition cursor-pointer ${
                            chosen
                              ? 'bg-[#f2c46d] text-[#241320] border-[#f2c46d] shadow-md font-bold'
                              : dimmed
                              ? 'bg-white/5 text-white/45 border-transparent'
                              : 'bg-[#2e1636]/90 border-white/14 text-[#fff4ea] hover:border-[#ff9ec2]/65 hover:bg-[#3a1d44]'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  {pickedOpt !== null && (
                    <div className="pt-2 space-y-4 text-center animate-bloom-pop">
                      <p className="text-sm sm:text-base font-semibold text-[#ffbfd6]">
                        {currentQuestion.options[pickedOpt].reply}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f5cb7a] to-[#f4a6c2] text-[#281122] text-sm font-bold cursor-pointer hover:brightness-105"
                      >
                        <span>{qIdx < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'See My 2027 Title'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center space-y-4 py-4 animate-bloom-pop">
                  <div className="text-5xl">{quizResult.emoji}</div>
                  <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#f5cb7a]">
                    {quizResult.badge}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl text-gold-gradient">
                    {quizResult.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#f0d8e4]/88 leading-relaxed max-w-md mx-auto">
                    {quizResult.desc}
                  </p>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-white cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: HONESTY TESTS (Distinct from Fun Quiz) */}
          {tab === 'tests' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-page-reveal">
              {FUNNY_CHALLENGES.map((ch, idx) => {
                const picked = challengeChoices[ch.id];
                return (
                  <div
                    key={ch.id}
                    className="rounded-2xl bg-[#2b1332]/90 border border-[#f2c46d]/22 p-5 sm:p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-[11px] font-mono text-[#ffbfd6]">
                        Honesty Test 0{idx + 1}
                      </p>
                      <h2 className="font-display text-xl text-[#fff8f0] leading-snug">
                        {ch.prompt}
                      </h2>
                    </div>

                    <div className="space-y-2">
                      {ch.choices.map((choice, cIdx) => {
                        const selected = picked === cIdx;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => {
                              sfx.pop(cIdx + 1);
                              launchBurst('😏', 4);
                              setChallengeChoices((prev) => ({ ...prev, [ch.id]: cIdx }));
                            }}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer ${
                              selected
                                ? 'bg-[#f2c46d] text-[#241320] border-[#f2c46d] font-bold'
                                : 'bg-white/6 border-white/14 text-[#f5e3ed] hover:border-[#f5cb7a]/50 hover:bg-white/10'
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>

                    {picked !== undefined && (
                      <p className="text-xs sm:text-sm font-semibold text-[#ffe3a3] animate-bloom-pop pt-2 border-t border-white/12">
                        {ch.reactions[picked]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 5: SILLY AWARDS */}
          {tab === 'awards' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-page-reveal">
              {SILLY_AWARDS.map((aw, idx) => {
                const claimed = awardSet.has(aw.id);
                return (
                  <div
                    key={aw.id}
                    className={`rounded-2xl p-5 sm:p-6 border flex flex-col justify-between gap-4 transition ${
                      claimed
                        ? 'bg-[#331a3a] border-[#f2c46d]/65 shadow-[0_12px_30px_rgba(242,196,109,0.16)]'
                        : 'bg-[#2a1230]/85 border-white/14'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-[#e8c6d8]">
                          Award 0{idx + 1}
                        </span>
                        <Award className="w-5 h-5" style={{ color: claimed ? '#f5cb7a' : aw.accent }} />
                      </div>
                      <h2 className="font-display text-xl text-[#fff8f0] leading-snug">
                        {aw.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#e8d5e2]/84 leading-relaxed">
                        {aw.reason}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => claimAward(aw.id)}
                      disabled={claimed}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        claimed
                          ? 'bg-[#f2c46d]/20 text-[#ffe6a8] border border-[#f2c46d]/45 cursor-default'
                          : 'bg-gradient-to-r from-[#f5cb7a] to-[#f4a6c2] text-[#281122] hover:brightness-105'
                      }`}
                    >
                      {claimed ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Claimed
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" /> Claim Award
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Next Chapter CTA */}
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => {
              sfx.pageTurn();
              onNext();
            }}
            className="candy-satin-cta inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold hover:brightness-105 transition cursor-pointer"
          >
            <span>Next: Cotton-Cloud Wish Terrace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
