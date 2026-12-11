import type { Key } from './i18n';
import type { CardKind, GameCard, Player } from './types';

export const CARD_KINDS: { id: CardKind; color: string; nameKey: Key; hintKey: Key }[] = [
  { id: 'truth', color: '#A78BFA', nameKey: 'kindTruth', hintKey: 'hintTruth' },
  { id: 'secret', color: '#7FE7C4', nameKey: 'kindSecret', hintKey: 'hintSecret' },
  { id: 'dare', color: '#FFC46B', nameKey: 'kindDare', hintKey: 'hintDare' },
];

export const kindColor = (kind: CardKind) =>
  CARD_KINDS.find((k) => k.id === kind)?.color ?? '#A78BFA';

export const kindNameKey = (kind: CardKind): Key =>
  CARD_KINDS.find((k) => k.id === kind)?.nameKey ?? 'kindTruth';

const seed: Omit<GameCard, 'id'>[] = [
  { kind: 'truth', text: 'What is the last lie you told someone in this room?' },
  { kind: 'truth', text: 'What do you notice first about a person?' },
  { kind: 'truth', text: 'Who in this room would you call at 3 a.m.?' },
  { kind: 'truth', text: 'What is one thing you pretend not to care about?' },
  { kind: 'truth', text: 'What compliment do you wish someone would give you?' },
  { kind: 'truth', text: 'What is the bravest thing you did this year?' },
  { kind: 'truth', text: 'Which of your habits would you like to lose?' },
  { kind: 'truth', text: 'What is a small thing that always makes your day better?' },
  { kind: 'truth', text: 'Who was your first real crush?' },
  { kind: 'truth', text: 'What do you wish people asked you more often?' },
  { kind: 'truth', text: 'What is the kindest thing someone here has done for you?' },
  { kind: 'truth', text: 'What do you do when you feel lonely?' },

  { kind: 'secret', text: 'Say the first thing you thought when you woke up today.' },
  { kind: 'secret', text: 'Name one song you are embarrassed to love.' },
  { kind: 'secret', text: 'Show your most used emoji.' },
  { kind: 'secret', text: 'Tell the room one thing you have never told them.' },
  { kind: 'secret', text: 'Name a person you follow but never talk to. Say why.' },
  { kind: 'secret', text: 'Say one thing you like about the person on your left.' },
  { kind: 'secret', text: 'Describe your worst haircut.' },
  { kind: 'secret', text: 'Say the nickname your family uses for you.' },
  { kind: 'secret', text: 'Tell one small wish for next year.' },
  { kind: 'secret', text: 'Name a film you pretend to have seen.' },
  { kind: 'secret', text: 'Show the last photo in your camera roll.' },
  { kind: 'secret', text: 'Read your last sent message out loud. Hide the name.' },

  { kind: 'dare', text: 'Speak in an accent until your next turn.' },
  { kind: 'dare', text: 'Give a 15 second speech about the person on your right.' },
  { kind: 'dare', text: 'Do your best impression of someone in this room.' },
  { kind: 'dare', text: 'Say a tongue twister three times fast.' },
  { kind: 'dare', text: 'Compliment every person here in one sentence.' },
  { kind: 'dare', text: 'Sing the chorus of the last song you listened to.' },
  { kind: 'dare', text: 'Talk without using the letter "e" until your next turn.' },
  { kind: 'dare', text: 'Hold a plank until the next person draws.' },
  { kind: 'dare', text: 'Take ten slow breaths with your eyes closed. The room stays quiet.' },
  { kind: 'dare', text: 'Give a high five or a hug to everyone who wants one.' },
  { kind: 'dare', text: 'Let the room name your next profile photo caption.' },
  { kind: 'dare', text: 'Say the alphabet backwards. Stop when the group laughs.' },
];

export const DEFAULT_CARDS: GameCard[] = seed.map((card, i) => ({
  ...card,
  id: `seed-${i}`,
}));

export type RoleId = 'mafia' | 'doctor' | 'detective' | 'villager';

export const ROLE_COLORS: Record<RoleId, string> = {
  mafia: '#FF5C8A',
  doctor: '#7FE7C4',
  detective: '#A78BFA',
  villager: '#FFC46B',
};

export const ROLE_NAME: Record<RoleId, Key> = {
  mafia: 'role_mafia',
  doctor: 'role_doctor',
  detective: 'role_detective',
  villager: 'role_villager',
};

export const ROLE_BLURB: Record<RoleId, Key> = {
  mafia: 'blurb_mafia',
  doctor: 'blurb_doctor',
  detective: 'blurb_detective',
  villager: 'blurb_villager',
};

export const MAX_PLAYERS = 10;
export const MIN_PLAYERS = 3;

export function mafiaCount(count: number) {
  if (count >= 8) return 3;
  if (count >= 5) return 2;
  return 1;
}

export function rolePlan(count: number): RoleId[] {
  const mafia = mafiaCount(count);
  const detective = count >= 5 ? 1 : 0;
  const doctor = count >= 4 ? 1 : 0;
  const villagers = Math.max(0, count - mafia - detective - doctor);
  const plan: RoleId[] = [];
  for (let i = 0; i < mafia; i++) plan.push('mafia');
  if (doctor) plan.push('doctor');
  if (detective) plan.push('detective');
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
