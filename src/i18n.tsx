import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type Lang = 'en' | 'fa';

const KEY = 'embraced.lang.v1';

const STRINGS = {
  // Home
  kicker: { en: 'FOR FRIENDS WHO TALK', fa: 'برای دوستانی که حرف می‌زنند' },
  homeSub: { en: 'Two ways to get closer tonight.', fa: 'دو راه برای نزدیک‌تر شدن امشب.' },
  tagSocial: { en: 'SOCIAL DEDUCTION', fa: 'بازی فکری گروهی' },
  mafiaDesc: {
    en: 'One group. Hidden roles. Find who is not on your side.',
    fa: 'یک جمع. نقش‌های پنهان. بفهم چه کسی با تو نیست.',
  },
  mafiaMeta: { en: '3 – 15 players · one phone or Multilocal', fa: '۳ تا ۱۵ بازیکن · یک گوشی یا چند گوشی' },
  tagCards: { en: 'TRUTH · SECRET · DARE', fa: 'حقیقت · راز · جرئت' },
  cardsTitle: { en: 'Toss & Card', fa: 'قرعه و کارت' },
  cardsDesc: {
    en: 'Toss a card. Do what it says. No plan, no escape.',
    fa: 'کارت بکش. هرچه گفت انجام بده. بی برنامه، بی فرار.',
  },
  cardsMeta: { en: 'Any group · always endless', fa: 'هر جمعی · بی‌پایان' },
  devMode: { en: 'Developer mode', fa: 'حالت سازنده' },
  footer: { en: 'Play safe. Keep it kind. Pass the phone.', fa: 'امن بازی کن. مهربان باش. گوشی را پاس بده.' },
  language: { en: 'Language', fa: 'زبان' },

  // Roles
  role_mafia: { en: 'Imposter', fa: 'مافیا' },
  role_doctor: { en: 'Healer', fa: 'طبیب' },
  role_detective: { en: 'Watcher', fa: 'دیده‌بان' },
  role_villager: { en: 'Villager', fa: 'روستایی' },
  role_diehard: { en: 'Die Hard', fa: 'جان سخت' },
  blurb_mafia: {
    en: 'Each night you take one player out. Stay hidden. Do not get caught.',
    fa: 'هر شب یک بازیکن را حذف می‌کنی. پنهان بمان و لو نرو.',
  },
  blurb_doctor: {
    en: 'You can save one player each night. Say the name when the host asks.',
    fa: 'هر شب می‌توانی یک بازیکن را نجات دهی. وقتی راوی پرسید، نام را بگو.',
  },
  blurb_detective: {
    en: 'You can check one player each night. The host tells you if they are an Imposter.',
    fa: 'هر شب می‌توانی یک بازیکن را بررسی کنی. راوی می‌گوید مافیا هست یا نه.',
  },
  blurb_villager: {
    en: 'You have no power. Talk, listen and vote out the Imposters.',
    fa: 'قدرت خاصی نداری. حرف بزن، گوش کن و مافیاها را بیرون بینداز.',
  },
  blurb_diehard: {
    en: 'You have 2 health. The first hit takes one health, not your life. You can see the role of every player who is out.',
    fa: 'دو جان داری. ضربه اول یک جان می‌گیرد، نه زندگی‌ات را. نقش هر بازیکنی که بیرون رفته را می‌بینی.',
  },
  health: { en: '{n} health', fa: '{n} جان' },
  healthLeft: { en: '{n} health left', fa: '{n} جان مانده' },
  noEffect: {
    en: 'Nothing happens. This player is still in.',
    fa: 'هیچ اتفاقی نیفتاد. این بازیکن هنوز در بازی است.',
  },
  healthShort: { en: 'HEALTH', fa: 'جان' },
  tellerBtn: { en: 'Teller', fa: 'راوی' },
  tellerTitle: { en: 'Teller view', fa: 'صفحه راوی' },
  tellerSub: {
    en: 'Only the teller should look at this screen. Every role is here.',
    fa: 'فقط راوی باید این صفحه را ببیند. همه نقش‌ها اینجاست.',
  },
  hideScreen: { en: 'Hide the screen', fa: 'پنهان کردن صفحه' },
  allRoles: { en: 'EVERY ROLE', fa: 'همه نقش‌ها' },
  outTag: { en: 'OUT', fa: 'بیرون' },
  countLabel: { en: 'HOW MANY PLAYERS?', fa: 'چند بازیکن؟' },
  countRange: {
    en: 'From 3 to 15 players. One teller holds the phone.',
    fa: 'از ۳ تا ۱۵ بازیکن. راوی گوشی را در دست دارد.',
  },
  startNames: { en: 'Start name pass', fa: 'شروع نوشتن نام‌ها' },
  namePassKicker: { en: 'PASS THE PHONE', fa: 'گوشی را پاس بده' },
  namePassTitle: { en: 'Write your name', fa: 'نامت را بنویس' },
  namePassSub: {
    en: 'Each player writes their own name, then passes the phone.',
    fa: 'هر بازیکن نام خودش را می‌نویسد و گوشی را پاس می‌دهد.',
  },
  playerOf: { en: 'PLAYER {n} OF {total}', fa: 'بازیکن {n} از {total}' },
  nextPlayer: { en: 'Next player', fa: 'بازیکن بعد' },
  nameRequired: { en: 'Type a name to continue.', fa: 'برای ادامه یک نام بنویس.' },
  backBtn: { en: 'Back', fa: 'بازگشت' },
  namesReady: { en: 'All names are in.', fa: 'همه نام‌ها نوشته شد.' },

  // Mafia mode choice
  mafiaTitle: { en: 'Embraced', fa: 'امبریسد' },
  modeTitle: { en: 'How do you want to play?', fa: 'چطور بازی می‌کنید؟' },
  modeSub: {
    en: 'Same game. Two ways to set it up.',
    fa: 'همان بازی. دو راه برای راه‌اندازی.',
  },
  modeSingle: { en: 'One phone', fa: 'یک گوشی' },
  modeSingleSub: {
    en: 'Add every player, then pass the phone in secret.',
    fa: 'همه بازیکنان را اضافه کن و گوشی را مخفیانه بچرخان.',
  },
  modeMulti: { en: 'Multilocal', fa: 'چند گوشی' },
  modeMultiSub: {
    en: 'One phone per player. Wi-Fi or hotspot.',
    fa: 'برای هر بازیکن یک گوشی. وای‌فای یا هات‌اسپات.',
  },
  modeMultiBadge: { en: 'ONE PHONE PER PLAYER', fa: 'هر بازیکن یک گوشی' },
  modeSingleBadge: { en: 'PASS AND PLAY', fa: 'دست‌به‌دست' },

  // One phone setup
  whoPlays: { en: 'Who is playing?', fa: 'چه کسانی بازی می‌کنند؟' },
  setupSub: {
    en: 'One phone. Add every player, then pass it around in secret.',
    fa: 'یک گوشی. همه را اضافه کن و مخفیانه بچرخان.',
  },
  playerNamePlaceholder: { en: 'Player name', fa: 'نام بازیکن' },
  noPlayers: {
    en: 'No players yet. Tap + to add, or press + with an empty field.',
    fa: 'هنوز بازیکنی نیست. + را بزن یا با نام خالی + را فشار بده.',
  },
  addMore: { en: 'ADD {n} MORE TO START', fa: '{n} بازیکن دیگر تا شروع' },
  rolesFor: { en: 'ROLES FOR {n} PLAYERS', fa: 'نقش‌ها برای {n} بازیکن' },
  minPlayers: { en: '3 players minimum', fa: 'حداقل ۳ بازیکن' },
  dealRoles: { en: 'Deal roles', fa: 'پخش نقش‌ها' },

  // Reveal
  secretRoles: { en: 'Secret roles', fa: 'نقش‌های پنهان' },
  passPhone: { en: 'PASS THE PHONE', fa: 'گوشی را پاس بده' },
  onlyYou: {
    en: 'Only you should look at this screen.',
    fa: 'فقط تو باید این صفحه را ببینی.',
  },
  hideBefore: {
    en: 'Hide the screen before you pass it on.',
    fa: 'قبل از پاس دادن، صفحه را بپوشان.',
  },
  tapToReveal: { en: 'TAP BELOW TO REVEAL', fa: 'برای دیدن نقش، پایین را بزن' },
  revealHint: {
    en: 'Your role stays on this screen until you hide it.',
    fa: 'نقش تو تا وقتی پنهانش نکنی روی صفحه می‌ماند.',
  },
  yourRoleTag: { en: 'YOUR ROLE', fa: 'نقش تو' },
  revealBtn: { en: 'Reveal my role', fa: 'نشانم بده' },
  hidePass: { en: 'Hide and pass', fa: 'پنهان کن و پاس بده' },
  startBtn: { en: 'Start the game', fa: 'شروع بازی' },

  // Table
  tableKicker: { en: 'THE TABLE', fa: 'میز بازی' },
  nightTitle: { en: 'Night {n}', fa: 'شب {n}' },
  dayTitle: { en: 'Day {n}', fa: 'روز {n}' },
  stillIn: { en: '{n} still in', fa: '{n} نفر در بازی' },
  gameOverSub: { en: 'The game is over.', fa: 'بازی تمام شد.' },
  voteHint: {
    en: 'Tap the player the group votes out.',
    fa: 'روی بازیکنی بزن که گروه بیرونش می‌کند.',
  },
  impostersLabel: { en: 'IMPOSTERS:', fa: 'مافیاها:' },
  peek: { en: 'PEEK', fa: 'نگاه' },
  storySoFar: { en: 'THE STORY SO FAR', fa: 'داستان تا اینجا' },
  nightLog: { en: 'Night {n} · {name} was {role}', fa: 'شب {n} · {name} نقش {role} داشت' },
  unknown: { en: 'Unknown', fa: 'نامشخص' },
  gameOverTag: { en: 'GAME OVER', fa: 'پایان بازی' },
  villagersWin: { en: 'Villagers win', fa: 'روستایی‌ها بردند' },
  impostersWin: { en: 'Imposters win', fa: 'مافیاها بردند' },
  keepSecret: {
    en: 'Keep your roles secret next round.',
    fa: 'نقش‌ها را برای دور بعد پنهان نگه دار.',
  },
  undo: { en: 'Undo', fa: 'بازگردانی' },
  playersBtn: { en: 'Players', fa: 'بازیکنان' },
  newGame: { en: 'New game', fa: 'بازی جدید' },
  leaveGame: { en: 'Leave the game', fa: 'خروج از بازی' },

  // Multilocal
  multiTitle: { en: 'Multilocal', fa: 'چند گوشی' },
  multiIntro: {
    en: 'One phone per player. All phones on the same Wi-Fi or hotspot.',
    fa: 'برای هر بازیکن یک گوشی. همه گوشی‌ها روی یک وای‌فای یا هات‌اسپات.',
  },
  createGame: { en: 'Create a game', fa: 'ساخت بازی' },
  createGameSub: {
    en: 'You are the game host and the teller.',
    fa: 'تو میزبان بازی و راوی هستی.',
  },
  joinGame: { en: 'Join a game', fa: 'ورود به بازی' },
  joinGameSub: { en: 'Find games on your Wi-Fi.', fa: 'بازی‌ها را در وای‌فای پیدا کن.' },
  searching: { en: 'Looking for games…', fa: 'در حال جست‌وجوی بازی…' },
  noGames: {
    en: 'No game yet. Ask the host to create one.',
    fa: 'بازی‌ای پیدا نشد. از میزبان بخواه بازی بسازد.',
  },
  joinByIp: { en: 'Join with an IP address', fa: 'ورود با آدرس IP' },
  ipPlaceholder: { en: '192.168.1.20', fa: '192.168.1.20' },
  ipHint: {
    en: 'The host sees this address on their screen.',
    fa: 'میزبان این آدرس را روی صفحه خودش می‌بیند.',
  },
  yourName: { en: 'Your name', fa: 'نام تو' },
  connect: { en: 'Connect', fa: 'اتصال' },
  connecting: { en: 'Connecting…', fa: 'در حال اتصال…' },
  connectFailed: {
    en: 'Could not connect. Check the Wi-Fi and the address.',
    fa: 'اتصال برقرار نشد. وای‌فای و آدرس را بررسی کن.',
  },
  lobby: { en: 'Lobby', fa: 'اتاق انتظار' },
  gameAddress: { en: 'Game address', fa: 'آدرس بازی' },
  hostHint: {
    en: 'Put every phone on the same Wi-Fi or hotspot. Players open Join a game.',
    fa: 'همه گوشی‌ها را به یک وای‌فای یا هات‌اسپات وصل کن. بازیکنان «ورود به بازی» را بزنند.',
  },
  waitingPlayers: { en: 'Waiting for players', fa: 'در انتظار بازیکنان' },
  readyBtn: { en: 'I am ready', fa: 'آماده‌ام' },
  notReadyBtn: { en: 'I am not ready', fa: 'آماده نیستم' },
  readyTag: { en: 'Ready', fa: 'آماده' },
  notReadyTag: { en: 'Not ready', fa: 'آماده نیست' },
  needThree: { en: 'At least 3 players must join.', fa: 'حداقل ۳ بازیکن باید وارد شوند.' },
  allReady: { en: 'All players are ready.', fa: 'همه بازیکنان آماده‌اند.' },
  waitingReady: {
    en: 'Waiting for players to press ready.',
    fa: 'در انتظار آماده شدن بازیکنان.',
  },
  teller: { en: 'Teller', fa: 'راوی' },
  yourRole: { en: 'Your role', fa: 'نقش تو' },
  yourTeam: { en: 'YOUR TEAM', fa: 'هم‌تیمی‌های تو' },
  youAreOut: { en: 'You are out. Watch the rest.', fa: 'تو بیرون هستی. بقیه را ببین.' },
  aliveList: { en: 'Still in', fa: 'باقی‌مانده‌ها' },
  tapToOut: { en: 'Tap a player to take them out.', fa: 'روی بازیکن بزن تا حذف شود.' },
  waitingHost: { en: 'Waiting for the host…', fa: 'در انتظار میزبان…' },
  hostLeft: { en: 'The host closed the game.', fa: 'میزبان بازی را بست.' },
  webOnly: {
    en: 'Multilocal works on phones only.',
    fa: 'بازی چند گوشی فقط روی گوشی کار می‌کند.',
  },
  playersLabel: { en: 'PLAYERS', fa: 'بازیکنان' },
  you: { en: 'you', fa: 'تو' },
  hostTag: { en: 'HOST', fa: 'میزبان' },
  networkOff: {
    en: 'No Wi-Fi address. Turn on Wi-Fi and try again.',
    fa: 'آدرس وای‌فای پیدا نشد. وای‌فای را روشن کن و دوباره تلاش کن.',
  },
  leaveRoom: { en: 'Leave the room', fa: 'خروج از اتاق' },
  startNeedReady: {
    en: 'Everyone must press ready first.',
    fa: 'اول همه باید آماده بزنند.',
  },

  // Cards
  cardsKicker: { en: 'NO PLAN, NO ESCAPE', fa: 'بی برنامه، بی فرار' },
  pickDeck: { en: 'Choose your deck', fa: 'دسته‌ات را انتخاب کن' },
  pickDeckSub: {
    en: 'Same cards game. Two different moods.',
    fa: 'همان بازی کارت. دو حال‌وهوای متفاوت.',
  },
  deckFamily: { en: 'Family', fa: 'خانوادگی' },
  deckFamilySub: {
    en: 'Safe for family and mixed groups.',
    fa: 'مناسب خانواده و جمع‌های مختلف.',
  },
  deckFriends: { en: 'Friends', fa: 'دوستانه' },
  deckFriendsSub: {
    en: 'A little rude and harder. Friends only.',
    fa: 'کمی بی‌ادبانه و سخت‌تر. فقط برای دوستان.',
  },
  changeDeck: { en: 'Change deck', fa: 'تغییر دسته' },
  cardsInDeck: { en: '{n} cards', fa: '{n} کارت' },
  drawFate: { en: 'Draw your fate', fa: 'قرعه‌ات را بکش' },
  allCards: { en: 'All', fa: 'همه' },
  kindTruth: { en: 'Truth', fa: 'حقیقت' },
  kindSecret: { en: 'Secret', fa: 'راز' },
  kindDare: { en: 'Dare', fa: 'جرئت' },
  hintTruth: { en: 'Answer out loud', fa: 'بلند جواب بده' },
  hintSecret: { en: 'Show or confess', fa: 'نشان بده یا اعتراف کن' },
  hintDare: { en: 'Do it now', fa: 'همین حالا انجام بده' },
  tapToss: { en: 'TAP TOSS TO DRAW A CARD', fa: 'برای برداشتن کارت بزن' },
  deckHint: {
    en: '{n} cards in this deck. Truth, secret or dare.',
    fa: '{n} کارت در این دسته. حقیقت، راز یا جرئت.',
  },
  tossCard: { en: 'Toss a card', fa: 'کارت بکش' },
  tossAgain: { en: 'Toss again', fa: 'دوباره بکش' },
  yourCustom: { en: 'Your custom card', fa: 'کارت ساخته خودت' },
  deckName: { en: 'Embraced deck', fa: 'دسته امبریسد' },
  tossed: { en: '{n} tossed', fa: '{n} بار' },

  // Developer mode
  devKicker: { en: 'CARD LAB', fa: 'کارگاه کارت' },
  writeOwn: { en: 'Write your own cards', fa: 'کارت خودت را بنویس' },
  devSub: {
    en: 'New cards go into the same deck. They stay on this device.',
    fa: 'کارت‌های جدید به همان دسته می‌روند و روی همین گوشی می‌مانند.',
  },
  cardType: { en: 'CARD TYPE', fa: 'نوع کارت' },
  cardTextLabel: { en: 'CARD TEXT', fa: 'متن کارت' },
  cardPlaceholder: { en: 'Say or do something brave…', fa: 'یک کار جسورانه بگو یا انجام بده…' },
  addCard: { en: 'Add card', fa: 'افزودن کارت' },
  yourCards: { en: 'YOUR CARDS', fa: 'کارت‌های تو' },
  devEmpty: {
    en: 'Nothing here yet. Add your first card above and it shows up in Toss & Card.',
    fa: 'هنوز چیزی نیست. اولین کارت را بالا اضافه کن تا در قرعه و کارت بیاید.',
  },
  deleteAll: { en: 'Delete all custom cards', fa: 'حذف همه کارت‌های ساخته‌شده' },
  deleteAllConfirm: {
    en: 'Tap again to delete all custom cards',
    fa: 'برای حذف همه، دوباره بزن',
  },
  dev: { en: 'DEV', fa: 'سازنده' },

  // Mafia developer mode
  mafiaDev: { en: 'Test room', fa: 'اتاق آزمایش' },
  mafiaDevShort: {
    en: 'Host a game with 15 test players. No extra phones needed.',
    fa: 'میزبانی یک بازی با ۱۵ بازیکن آزمایشی. بدون گوشی اضافه.',
  },
  mafiaDevBadge: { en: 'DEV', fa: 'سازنده' },
  mafiaDevSub: {
    en: '15 test players are ready. A real phone can also join with the address below.',
    fa: '۱۵ بازیکن آزمایشی آماده‌اند. یک گوشی واقعی هم می‌تواند با آدرس زیر وصل شود.',
  },
  mafiaDevPlayers: { en: '{n} test players', fa: '{n} بازیکن آزمایشی' },
  mafiaDevWatchHint: {
    en: 'Tap a player to take them out. Tap the eye to see their phone.',
    fa: 'برای حذف یک بازیکن روی آن بزن. برای دیدن گوشی‌اش روی چشم بزن.',
  },
  mafiaDevViewSub: { en: 'PLAYER PHONE', fa: 'گوشی بازیکن' },
  mafiaDevBack: { en: 'Back to host', fa: 'بازگشت به میزبان' },
  mafiaDevHostHint: {
    en: 'You are the host. Switch night and day, take players out, and open any player for the full detail.',
    fa: 'تو میزبان هستی. شب و روز را عوض کن، بازیکن‌ها را بیرون کن و برای جزئیات کامل روی هر بازیکن بزن.',
  },
  hostNight: { en: 'Night', fa: 'شب' },
  hostDay: { en: 'Day', fa: 'روز' },
  nextNight: { en: 'Next night', fa: 'شب بعد' },
  addTestPlayer: { en: 'Add test player', fa: 'افزودن بازیکن آزمایشی' },
  mafiaDevPlayer: { en: 'PLAYER DETAIL', fa: 'جزئیات بازیکن' },
  abilityLabel: { en: 'ABILITY', fa: 'توانایی' },
  healthLabel: { en: 'HEALTH', fa: 'جان' },
  statusLabel: { en: 'STATUS', fa: 'وضعیت' },
  inGameTag: { en: 'In the game', fa: 'در بازی' },
  knockOut: { en: 'Take out', fa: 'بیرون کن' },
  removePlayer: { en: 'Remove player', fa: 'حذف بازیکن' },
  seePhone: { en: 'See their phone', fa: 'دیدن گوشی او' },
  noRoleYet: { en: 'No role yet', fa: 'هنوز نقشی ندارد' },
  teammatesLabel: { en: 'TEAMMATES', fa: 'هم‌تیمی‌ها' },
} as const;

export type Key = keyof typeof STRINGS;

export function digits(lang: Lang, value: string | number) {
  const text = String(value);
  return lang === 'fa' ? text.replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]) : text;
}

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>) {
  let text: string = STRINGS[key][lang] || STRINGS[key].en;
  if (vars) {
    for (const name of Object.keys(vars)) {
      text = text.split(`{${name}}`).join(String(vars[name]));
    }
  }
  return digits(lang, text);
}

type Ctx = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<Ctx>({
  lang: 'en',
  setLang: () => {},
  toggle: () => {},
  t: (key) => STRINGS[key].en,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw === 'fa' || raw === 'en') setLangState(raw);
      })
      .catch(() => {});
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    AsyncStorage.setItem(KEY, next).catch(() => {});
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      toggle: () => setLang(lang === 'en' ? 'fa' : 'en'),
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
