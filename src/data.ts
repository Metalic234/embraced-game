import type { Key } from './i18n';
import type { CardKind, CardMode, GameCard, Player } from './types';

export const CARD_KINDS: { id: CardKind; color: string; nameKey: Key; hintKey: Key }[] = [
  { id: 'truth', color: '#A78BFA', nameKey: 'kindTruth', hintKey: 'hintTruth' },
  { id: 'secret', color: '#7FE7C4', nameKey: 'kindSecret', hintKey: 'hintSecret' },
  { id: 'dare', color: '#FFC46B', nameKey: 'kindDare', hintKey: 'hintDare' },
];

export const kindColor = (kind: CardKind) =>
  CARD_KINDS.find((k) => k.id === kind)?.color ?? '#A78BFA';

export const kindNameKey = (kind: CardKind): Key =>
  CARD_KINDS.find((k) => k.id === kind)?.nameKey ?? 'kindTruth';

type SeedCard = { kind: CardKind; text: string; textFa: string };

const FAMILY: SeedCard[] = [
  {
    kind: 'truth',
    text: 'What is the last lie you told someone in this room?',
    textFa: 'آخرین دروغی که به کسی در این جمع گفتی چه بود؟',
  },
  {
    kind: 'truth',
    text: 'What do you notice first about a person?',
    textFa: 'اولین چیزی که در یک آدم به چشمت می‌آید چیست؟',
  },
  {
    kind: 'truth',
    text: 'Who in this room would you call at 3 a.m.?',
    textFa: 'کدام یکی از این جمع را ساعت ۳ صبح بیدار می‌کنی؟',
  },
  {
    kind: 'truth',
    text: 'What is one thing you pretend not to care about?',
    textFa: 'چه چیزی هست که تظاهر می‌کنی برایت مهم نیست؟',
  },
  {
    kind: 'truth',
    text: 'What compliment do you wish someone would give you?',
    textFa: 'دوست داری کسی چه تعریفی از تو بکند؟',
  },
  {
    kind: 'truth',
    text: 'What is the bravest thing you did this year?',
    textFa: 'شجاعانه‌ترین کاری که امسال کردی چه بود؟',
  },
  {
    kind: 'truth',
    text: 'Which of your habits would you like to lose?',
    textFa: 'کدام عادتت را دوست داری کنار بگذاری؟',
  },
  {
    kind: 'truth',
    text: 'What is a small thing that always makes your day better?',
    textFa: 'چه چیز کوچکی همیشه حالت را خوب می‌کند؟',
  },
  {
    kind: 'truth',
    text: 'Who was your first real crush?',
    textFa: 'اولین عشقت کی بود؟',
  },
  {
    kind: 'truth',
    text: 'What do you wish people asked you more often?',
    textFa: 'دوست داری مردم بیشتر چه چیزی از تو بپرسند؟',
  },
  {
    kind: 'truth',
    text: 'What is the kindest thing someone here has done for you?',
    textFa: 'مهربان‌ترین کاری که کسی در این جمع برایت کرد چه بود؟',
  },
  {
    kind: 'truth',
    text: 'What do you do when you feel lonely?',
    textFa: 'وقتی احساس تنهایی می‌کنی چه می‌کنی؟',
  },
  {
    kind: 'truth',
    text: 'What is your favourite food from your childhood?',
    textFa: 'غذای مورد علاقه کودکی‌ات چیست؟',
  },
  {
    kind: 'truth',
    text: 'What is one rule in your family that everyone follows?',
    textFa: 'کدام قانون خانه‌تان را همه رعایت می‌کنند؟',
  },
  {
    kind: 'truth',
    text: 'What is the funniest thing you saw this year?',
    textFa: 'خنده‌دارترین چیزی که امسال دیدی چه بود؟',
  },
  {
    kind: 'truth',
    text: 'Who in this room makes you laugh the most?',
    textFa: 'کدام یکی از این جمع بیشتر از همه می‌خنداندت؟',
  },

  {
    kind: 'secret',
    text: 'Say the first thing you thought when you woke up today.',
    textFa: 'اولین فکری که امروز صبح با بیدار شدن به سرت آمد را بگو.',
  },
  {
    kind: 'secret',
    text: 'Name one song you are embarrassed to love.',
    textFa: 'اسم آهنگی را بگو که خجالت می‌کشی دوستش داشته باشی.',
  },
  {
    kind: 'secret',
    text: 'Show your most used emoji.',
    textFa: 'ایموجی‌ای که بیشتر از همه استفاده می‌کنی را نشان بده.',
  },
  {
    kind: 'secret',
    text: 'Tell the room one thing you have never told them.',
    textFa: 'یک چیز را بگو که تا حالا به این جمع نگفته‌ای.',
  },
  {
    kind: 'secret',
    text: 'Name a person you follow but never talk to. Say why.',
    textFa: 'اسم کسی را بگو که دنبالش می‌کنی ولی هیچ‌وقت با او حرف نمی‌زنی. بگو چرا.',
  },
  {
    kind: 'secret',
    text: 'Say one thing you like about the person on your left.',
    textFa: 'یک چیز را بگو که در نفر سمت چپت دوست داری.',
  },
  {
    kind: 'secret',
    text: 'Describe your worst haircut.',
    textFa: 'بدترین مدل موی عمرت را توصیف کن.',
  },
  {
    kind: 'secret',
    text: 'Say the nickname your family uses for you.',
    textFa: 'لقبی که خانواده‌ات برایت می‌گذارند را بگو.',
  },
  {
    kind: 'secret',
    text: 'Tell one small wish for next year.',
    textFa: 'یک آرزوی کوچک برای سال بعد بگو.',
  },
  {
    kind: 'secret',
    text: 'Name a film you pretend to have seen.',
    textFa: 'اسم فیلمی را بگو که تظاهر می‌کنی دیده‌ای.',
  },
  {
    kind: 'secret',
    text: 'Show the last photo in your camera roll.',
    textFa: 'آخرین عکس گالری‌ات را نشان بده.',
  },
  {
    kind: 'secret',
    text: 'Read your last sent message out loud. Hide the name.',
    textFa: 'آخرین پیامی که فرستادی را بلند بخوان. اسم را پنهان کن.',
  },
  {
    kind: 'secret',
    text: 'Say one thing you are proud of this year.',
    textFa: 'یک چیز را بگو که امسال به آن افتخار می‌کنی.',
  },
  {
    kind: 'secret',
    text: 'Show the wallpaper on your phone and say why you chose it.',
    textFa: 'عکس پس‌زمینه گوشی‌ات را نشان بده و بگو چرا آن را انتخاب کردی.',
  },
  {
    kind: 'secret',
    text: 'Do a small talent for the group right now.',
    textFa: 'همین حالا یک هنر کوچک برای جمع اجرا کن.',
  },
  {
    kind: 'secret',
    text: 'Name a friend you miss and say why.',
    textFa: 'اسم دوستی را بگو که دلت برایش تنگ شده و بگو چرا.',
  },

  {
    kind: 'dare',
    text: 'Speak in an accent until your next turn.',
    textFa: 'تا نوبت بعدی‌ات با لهجه حرف بزن.',
  },
  {
    kind: 'dare',
    text: 'Give a 15 second speech about the person on your right.',
    textFa: 'یک سخنرانی ۱۵ ثانیه‌ای درباره نفر سمت راستت بگو.',
  },
  {
    kind: 'dare',
    text: 'Do your best impression of someone in this room.',
    textFa: 'تا می‌توانی خودت را جای یکی از این جمع جا بزن.',
  },
  {
    kind: 'dare',
    text: 'Say a tongue twister three times fast.',
    textFa: 'یک عبارت سخت را سه بار پشت سر هم تند بگو.',
  },
  {
    kind: 'dare',
    text: 'Compliment every person here in one sentence.',
    textFa: 'هر کسی که اینجاست را در یک جمله تعریف کن.',
  },
  {
    kind: 'dare',
    text: 'Sing the chorus of the last song you listened to.',
    textFa: 'کوپل آخرین آهنگی که گوش دادی را بخوان.',
  },
  {
    kind: 'dare',
    text: 'Talk without saying the word "I" until your next turn.',
    textFa: 'تا نوبت بعدی‌ات بدون گفتن کلمه «من» حرف بزن.',
  },
  {
    kind: 'dare',
    text: 'Hold a plank until the next person draws.',
    textFa: 'پلانک بگیر تا نفر بعدی کارت بکشد.',
  },
  {
    kind: 'dare',
    text: 'Take ten slow breaths with your eyes closed. The room stays quiet.',
    textFa: 'با چشم‌های بسته ده نفس آرام بکش. همه ساکت می‌مانند.',
  },
  {
    kind: 'dare',
    text: 'Give a high five or a hug to everyone who wants one.',
    textFa: 'به هر کسی که بخواهد، دست بده یا بغلش کن.',
  },
  {
    kind: 'dare',
    text: 'Let the room name your next profile photo caption.',
    textFa: 'بگذار جمع، کپشن عکس پروفایل بعدی‌ات را انتخاب کند.',
  },
  {
    kind: 'dare',
    text: 'Say the alphabet backwards. Stop when the group laughs.',
    textFa: 'الفبا را از آخر به اول بگو. وقتی جمع خندید، بس کن.',
  },
  {
    kind: 'dare',
    text: 'Copy the voice of a cartoon character for one minute.',
    textFa: 'یک دقیقه با صدای یک شخصیت کارتونی حرف بزن.',
  },
  {
    kind: 'dare',
    text: 'Draw a quick portrait of the person on your right.',
    textFa: 'یک نقاشی سریع از نفر سمت راستت بکش.',
  },
  {
    kind: 'dare',
    text: 'Dance for 20 seconds with no music.',
    textFa: 'بیست ثانیه بدون موسیقی برقص.',
  },
  {
    kind: 'dare',
    text: 'Say three kind words to every player here.',
    textFa: 'به هر بازیکن اینجا سه کلمه مهربان بگو.',
  },
];

const FRIENDS: SeedCard[] = [
  {
    kind: 'truth',
    text: 'Who here would you call first after a disaster?',
    textFa: 'بعد از یک اتفاق بد، اول به کدام یکی از این جمع زنگ می‌زنی؟',
  },
  {
    kind: 'truth',
    text: 'What is the worst thing you have ever done on a dare?',
    textFa: 'بدترین کاری که به خاطر یک جرئت انجام دادی چه بود؟',
  },
  {
    kind: 'truth',
    text: 'Who in this room would survive a zombie attack with you?',
    textFa: 'کدام یکی از این جمع در حمله زامبی با تو زنده می‌ماند؟',
  },
  {
    kind: 'truth',
    text: 'What is the biggest secret you have kept from your friends?',
    textFa: 'بزرگ‌ترین رازی که از دوستانت پنهان کردی چیست؟',
  },
  {
    kind: 'truth',
    text: 'Whose profile did you check last on social media?',
    textFa: 'آخرین بار پروفایل چه کسی را در شبکه‌های اجتماعی دید زدی؟',
  },
  {
    kind: 'truth',
    text: 'What is the most embarrassing thing in your search history?',
    textFa: 'خجالت‌آورترین چیزی که در جست‌وجوهایت هست چیست؟',
  },
  {
    kind: 'truth',
    text: 'Which player here would you trust with your unlocked phone?',
    textFa: 'گوشی بازت را به کدام بازیکن اینجا می‌سپاری؟',
  },
  {
    kind: 'truth',
    text: 'What is the pettiest reason you stopped talking to someone?',
    textFa: 'بی‌اهمیت‌ترین دلیلی که باعث شد با کسی قطع ارتباط کنی چه بود؟',
  },
  {
    kind: 'truth',
    text: 'Who was your worst date, and what went wrong?',
    textFa: 'بدترین قرار عاشقانه‌ات با چه کسی بود و چه چیزی خراب شد؟',
  },
  {
    kind: 'truth',
    text: 'What is one rumour about you that is actually true?',
    textFa: 'کدام شایعه درباره تو واقعاً درست است؟',
  },
  {
    kind: 'truth',
    text: 'Which player here would you fight if you had no choice?',
    textFa: 'اگر مجبور بودی، با کدام بازیکن اینجا می‌جنگیدی؟',
  },
  {
    kind: 'truth',
    text: 'What is the last thing you lied to your parents about?',
    textFa: 'آخرین دروغی که به پدر و مادرت گفتی چه بود؟',
  },

  {
    kind: 'secret',
    text: 'Read your last message to your best friend. Hide the name.',
    textFa: 'آخرین پیامت به بهترین دوستت را بخوان. اسم را پنهان کن.',
  },
  {
    kind: 'secret',
    text: 'Show a photo you have hidden from your family.',
    textFa: 'عکسی را نشان بده که از خانواده‌ات پنهان کرده‌ای.',
  },
  {
    kind: 'secret',
    text: 'Say the name of your crush out loud.',
    textFa: 'اسم کسی که دوستش داری را بلند بگو.',
  },
  {
    kind: 'secret',
    text: 'Admit one thing you did only for a photo.',
    textFa: 'یک کار را اعتراف کن که فقط برای یک عکس انجام دادی.',
  },
  {
    kind: 'secret',
    text: 'Say the nickname your friends use when you are not there.',
    textFa: 'لقبی که دوستانت پشت سرت استفاده می‌کنند را بگو.',
  },
  {
    kind: 'secret',
    text: 'Reveal the most you have ever spent on one night out.',
    textFa: 'بیشترین پولی که در یک شب بیرون رفتن خرج کردی چقدر بود؟',
  },
  {
    kind: 'secret',
    text: 'Name the app you are ashamed to open in public.',
    textFa: 'اسم اپی را بگو که خجالت می‌کشی جلوی مردم بازش کنی.',
  },
  {
    kind: 'secret',
    text: 'Name the person here you text the most.',
    textFa: 'اسم کسی در این جمع که بیشتر از همه به او پیام می‌دهی را بگو.',
  },
  {
    kind: 'secret',
    text: 'Read the strangest note you have in your phone.',
    textFa: 'عجیب‌ترین یادداشت گوشی‌ات را بخوان.',
  },
  {
    kind: 'secret',
    text: 'Say when you last cried and why.',
    textFa: 'بگو آخرین بار کِی و چرا گریه کردی.',
  },
  {
    kind: 'secret',
    text: 'Say one bad habit you still have and will not stop.',
    textFa: 'یک عادت بد را بگو که داری و نمی‌خواهی ترکش کنی.',
  },
  {
    kind: 'secret',
    text: 'Tell the group what you really think of their group chat.',
    textFa: 'بگو واقعاً درباره گروه چت جمع چه فکر می‌کنی.',
  },

  {
    kind: 'dare',
    text: 'Let the player on your right write your next status.',
    textFa: 'بگذار بازیکن سمت راستت استاتوس بعدی‌ات را بنویسد.',
  },
  {
    kind: 'dare',
    text: 'Send a random emoji to the third person in your chat list.',
    textFa: 'به نفر سوم لیست چتت یک ایموجی تصادفی بفرست.',
  },
  {
    kind: 'dare',
    text: 'Complain about something for 15 seconds without stopping.',
    textFa: 'پانزده ثانیه بدون توقف از یک چیز شکایت کن.',
  },
  {
    kind: 'dare',
    text: 'Impersonate a player until the group guesses who it is.',
    textFa: 'خودت را جای یک بازیکن بگذار تا جمع حدس بزند کیست.',
  },
  {
    kind: 'dare',
    text: 'Let the group read your last five search words.',
    textFa: 'بگذار جمع پنج کلمه آخر جست‌وجوی تو را ببیند.',
  },
  {
    kind: 'dare',
    text: 'Make a fake marriage proposal to the player in front of you.',
    textFa: 'به بازیکن روبه‌رویت یک خواستگاری الکی بگو.',
  },
  {
    kind: 'dare',
    text: 'Sing a song with your nose held shut.',
    textFa: 'با بینی گرفته یک آهنگ بخوان.',
  },
  {
    kind: 'dare',
    text: 'Say one compliment and one honest insult to each player.',
    textFa: 'به هر بازیکن یک تعریف و یک انتقاد صادقانه بگو.',
  },
  {
    kind: 'dare',
    text: 'Speak in a loud whisper until someone tells you to stop.',
    textFa: 'تا وقتی کسی نگوید بس کن، با صدای پچ‌پچ بلند حرف بزن.',
  },
  {
    kind: 'dare',
    text: 'Do your worst dance move and hold it for 10 seconds.',
    textFa: 'بدترین حرکت رقصت را انجام بده و ده ثانیه نگهش دار.',
  },
  {
    kind: 'dare',
    text: 'Say the most embarrassing thing you have said out loud by mistake.',
    textFa: 'خجالت‌آورترین چیزی که اشتباهی بلند گفتی را بگو.',
  },
  {
    kind: 'dare',
    text: 'Give your phone to the player on your left for 30 seconds.',
    textFa: 'گوشی‌ات را سی ثانیه به بازیکن سمت چپت بده.',
  },
];

export const DEFAULT_CARDS: GameCard[] = [
  ...FAMILY.map((card, i) => ({ ...card, id: `family-${i}`, mode: 'family' as CardMode })),
  ...FRIENDS.map((card, i) => ({ ...card, id: `friends-${i}`, mode: 'friends' as CardMode })),
];

// Built-in cards have a Persian version. Custom cards keep the text the user typed.
export function cardText(card: GameCard, lang: 'en' | 'fa') {
  if (lang === 'fa' && card.textFa) return card.textFa;
  return card.text;
}

// Custom cards have no mode, so they show up in both decks.
export function deckFor(cards: GameCard[], mode: CardMode) {
  return cards.filter((c) => c.mode === undefined || c.mode === mode);
}

export type RoleId = 'mafia' | 'doctor' | 'detective' | 'villager' | 'diehard';

export const ROLE_COLORS: Record<RoleId, string> = {
  mafia: '#FF5C8A',
  doctor: '#7FE7C4',
  detective: '#A78BFA',
  villager: '#FFC46B',
  diehard: '#8FD8FF',
};

export const ROLE_NAME: Record<RoleId, Key> = {
  mafia: 'role_mafia',
  doctor: 'role_doctor',
  detective: 'role_detective',
  villager: 'role_villager',
  diehard: 'role_diehard',
};

export const ROLE_BLURB: Record<RoleId, Key> = {
  mafia: 'blurb_mafia',
  doctor: 'blurb_doctor',
  detective: 'blurb_detective',
  villager: 'blurb_villager',
  diehard: 'blurb_diehard',
};

export const MAX_PLAYERS = 15;
export const MIN_PLAYERS = 3;
export const DIEHARD_HEALTH = 2;

export function roleHealth(role: RoleId) {
  return role === 'diehard' ? DIEHARD_HEALTH : 1;
}

export function mafiaCount(count: number) {
  if (count >= 13) return 5;
  if (count >= 10) return 4;
  if (count >= 7) return 3;
  if (count >= 5) return 2;
  return 1;
}

export function rolePlan(count: number): RoleId[] {
  const mafia = mafiaCount(count);
  const detective = count >= 5 ? 1 : 0;
  const doctor = count >= 4 ? 1 : 0;
  const diehard = count >= 6 ? 1 : 0;
  const villagers = Math.max(0, count - mafia - detective - doctor - diehard);
  const plan: RoleId[] = [];
  for (let i = 0; i < mafia; i++) plan.push('mafia');
  if (doctor) plan.push('doctor');
  if (detective) plan.push('detective');
  if (diehard) plan.push('diehard');
  for (let i = 0; i < villagers; i++) plan.push('villager');
  return plan;
}

export function roleSummary(count: number, t: (key: Key) => string) {
  const plan = rolePlan(count);
  const tally: Record<string, number> = {};
  plan.forEach((r) => {
    const name = t(ROLE_NAME[r]);
    tally[name] = (tally[name] ?? 0) + 1;
  });
  return Object.entries(tally)
    .map(([name, n]) => `${n} ${name}`)
    .join(' · ');
}

export function shuffle<T>(input: T[]): T[] {
  const list = [...input];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function newId(prefix = 'p') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export type Dealt = { player: Player; role: RoleId };

export function dealRoles(players: Player[]): Dealt[] {
  const roles = shuffle(rolePlan(players.length));
  return players.map((player, i) => ({ player, role: roles[i] }));
}

export function winnerOf(alive: { role: RoleId }[]): 'villagers' | 'mafia' | null {
  const mafiaAlive = alive.filter((p) => p.role === 'mafia').length;
  const others = alive.length - mafiaAlive;
  if (mafiaAlive === 0 && alive.length > 0) return 'villagers';
  if (mafiaAlive > 0 && mafiaAlive >= others) return 'mafia';
  return null;
}
