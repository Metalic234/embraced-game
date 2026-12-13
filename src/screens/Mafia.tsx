import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  dealRoles,
  MAX_PLAYERS,
  MIN_PLAYERS,
  newId,
  roleHealth,
  ROLE_BLURB,
  ROLE_COLORS,
  ROLE_NAME,
  roleSummary,
  winnerOf,
  type Dealt,
  type RoleId,
} from '../data';
import { digits, useI18n } from '../i18n';
import { colors, glow, radius } from '../theme';
import type { Player } from '../types';
import { Btn, FlipCard, Glass, haptic, Header, Soft } from '../ui';
import Multi from './Multi';
import MafiaDev from './MafiaDev';

type Phase = 'setup' | 'names' | 'reveal' | 'table';
type Event = { id: string; name: string; role: RoleId; night: number; kind: 'hit' | 'out' };

export default function Mafia({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<'single' | 'multi' | 'dev' | null>(null);

  if (mode === null) {
    return <ModePick onPick={setMode} onExit={onExit} />;
  }

  if (mode === 'dev') {
    return <MafiaDev onExit={() => setMode(null)} />;
  }

  if (mode === 'multi') {
    return <Multi onExit={() => setMode(null)} />;
  }

  return <SingleGame onExit={onExit} onModes={() => setMode(null)} />;
}

function ModePick({
  onPick,
  onExit,
}: {
  onPick: (mode: 'single' | 'multi' | 'dev') => void;
  onExit: () => void;
}) {
  const { t } = useI18n();

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title={t('mafiaTitle')} onBack={onExit} />
      <Text style={styles.kicker}>{t('tagSocial')}</Text>
      <Text style={styles.title}>{t('modeTitle')}</Text>
      <Text style={styles.sub}>{t('modeSub')}</Text>

      <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
        <Soft onPress={() => onPick('single')} press="medium">
          <View style={[styles.modeCard, glow, { borderColor: 'rgba(255,92,138,0.35)' }]}>
            <Text style={styles.modeBadge}>{t('modeSingleBadge')}</Text>
            <Text style={styles.modeTitle}>📱 {t('modeSingle')}</Text>
            <Text style={styles.modeText}>{t('modeSingleSub')}</Text>
          </View>
        </Soft>

        <Soft onPress={() => onPick('multi')} press="medium">
          <View style={[styles.modeCard, glow, { borderColor: 'rgba(167,139,250,0.4)' }]}>
            <Text style={[styles.modeBadge, { color: colors.violet }]}>{t('modeMultiBadge')}</Text>
            <Text style={styles.modeTitle}>📶 {t('modeMulti')}</Text>
            <Text style={styles.modeText}>{t('modeMultiSub')}</Text>
          </View>
        </Soft>

        {Platform.OS === 'web' ? <Text style={styles.webNote}>{t('webOnly')}</Text> : null}

        <Soft onPress={() => onPick('dev')} press="medium">
          <View style={styles.devCard}>
            <View style={styles.devDot} />
            <View style={{ flex: 1 }}>
              <Text style={styles.devTitle}>{t('mafiaDev')}</Text>
              <Text style={styles.devText}>{t('mafiaDevShort')}</Text>
            </View>
            <Text style={styles.devBadge}>{t('dev')}</Text>
          </View>
        </Soft>
      </View>
    </View>
  );
}

function SingleGame({ onExit, onModes }: { onExit: () => void; onModes: () => void }) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [count, setCount] = useState(5);
  const [players, setPlayers] = useState<Player[]>([]);
  const [dealt, setDealt] = useState<Dealt[]>([]);

  const startNames = () => {
    setPlayers([]);
    setPhase('names');
  };

  const dealFor = (list: Player[]) => {
    setPlayers(list);
    setDealt(dealRoles(list));
    setPhase('reveal');
  };

  const backToSetup = () => {
    setDealt([]);
    setPhase('setup');
  };

  if (phase === 'names') {
    return <NamePass count={count} onBack={() => setPhase('setup')} onDone={dealFor} />;
  }

  if (phase === 'reveal') {
    return <Reveal dealt={dealt} onBack={backToSetup} onDone={() => setPhase('table')} />;
  }

  if (phase === 'table') {
    return (
      <Table
        dealt={dealt}
        onBack={() => setPhase('setup')}
        onExit={onExit}
        onNewGame={backToSetup}
      />
    );
  }

  return (
    <Setup count={count} setCount={setCount} onExit={onModes} onStart={startNames} />
  );
}

function Setup({
  count,
  setCount,
  onExit,
  onStart,
}: {
  count: number;
  setCount: (n: number) => void;
  onExit: () => void;
  onStart: () => void;
}) {
  const { t, lang } = useI18n();
  const bump = (delta: number) => {
    const next = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, count + delta));
    if (next !== count) haptic('select');
    setCount(next);
  };

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title={t('mafiaTitle')} onBack={onExit} />
      <Text style={styles.kicker}>{t('tagSocial')}</Text>
      <Text style={styles.title}>{t('whoPlays')}</Text>
      <Text style={styles.sub}>{t('countRange')}</Text>

      <Glass style={{ padding: 18, marginTop: 18 }}>
        <Text style={styles.planLabel}>{t('countLabel')}</Text>
        <View style={styles.counterRow}>
          <Soft onPress={() => bump(-1)} press="medium" disabled={count <= MIN_PLAYERS}>
            <View style={[styles.stepBtn, count <= MIN_PLAYERS && { opacity: 0.35 }]}>
              <Text style={styles.stepText}>−</Text>
            </View>
          </Soft>
          <Text style={styles.countText}>{digits(lang, count)}</Text>
          <Soft onPress={() => bump(1)} press="medium" disabled={count >= MAX_PLAYERS}>
            <View style={[styles.stepBtn, count >= MAX_PLAYERS && { opacity: 0.35 }]}>
              <Text style={styles.stepText}>+</Text>
            </View>
          </Soft>
        </View>
      </Glass>

      <Glass style={{ padding: 16, marginTop: 12 }}>
        <Text style={styles.planLabel}>{t('rolesFor', { n: count })}</Text>
        <Text style={styles.planText}>{digits(lang, roleSummary(count, t))}</Text>
      </Glass>

      <View style={{ flex: 1 }} />

      <Btn label={t('startNames')} onPress={onStart} style={{ marginBottom: 18 }} />
    </View>
  );
}

function NamePass({
  count,
  onBack,
  onDone,
}: {
  count: number;
  onBack: () => void;
  onDone: (players: Player[]) => void;
}) {
  const { t, lang } = useI18n();
  const [index, setIndex] = useState(0);
  const [list, setList] = useState<Player[]>([]);
  const [text, setText] = useState('');
  const [warn, setWarn] = useState(false);
  const last = index === count - 1;

  const next = () => {
    const clean = text.trim().slice(0, 14);
    if (!clean) {
      setWarn(true);
      return;
    }
    const player = { id: newId(), name: clean };
    const updated = [...list, player];
    setWarn(false);
    if (last) {
      onDone(updated);
      return;
    }
    setList(updated);
    setIndex(index + 1);
    setText('');
    haptic('select');
  };

  const back = () => {
    if (index === 0) {
      onBack();
      return;
    }
    setList(list.slice(0, -1));
    setIndex(index - 1);
    setText('');
    setWarn(false);
  };

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title={t('secretRoles')} onBack={back} />
      <Text style={styles.kicker}>{t('namePassKicker')}</Text>
      <Text style={styles.title}>{t('namePassTitle')}</Text>
      <Text style={styles.sub}>{t('namePassSub')}</Text>

      <Text style={[styles.planLabel, { marginTop: 18 }]}>
        {t('playerOf', { n: index + 1, total: count })}
      </Text>

      <TextInput
        value={text}
        onChangeText={(value) => {
          setText(value);
          setWarn(false);
        }}
        placeholder={t('playerNamePlaceholder')}
        placeholderTextColor="rgba(167,156,182,0.7)"
        style={styles.input}
        maxLength={14}
        autoFocus
        returnKeyType="done"
        onSubmitEditing={next}
      />
      {warn ? <Text style={styles.warn}>{t('nameRequired')}</Text> : null}

      <View style={{ flex: 1 }} />

      {list.length > 0 ? (
        <Glass style={{ padding: 14, marginBottom: 12 }}>
          <Text style={styles.planLabel}>
            {t('playersLabel')} · {digits(lang, list.length)}
          </Text>
          <Text style={styles.planText}>{list.map((p) => p.name).join(' · ')}</Text>
        </Glass>
      ) : null}

      <Btn
        label={last ? t('dealRoles') : t('nextPlayer')}
        onPress={next}
        disabled={!text.trim()}
        style={{ marginBottom: 8 }}
      />
    </View>
  );
}

function Reveal({
  dealt,
  onBack,
  onDone,
}: {
  dealt: Dealt[];
  onBack: () => void;
  onDone: () => void;
}) {
  const { t, lang } = useI18n();
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  // True while the card flips back. The next role must wait until the flip ends,
  // or the player still holding the phone sees the next role.
  const [passing, setPassing] = useState(false);
  const current = dealt[index];
  const roleColor = ROLE_COLORS[current.role];
  const roleName = t(ROLE_NAME[current.role]);
  const last = index === dealt.length - 1;
  const health = roleHealth(current.role);

  const next = () => {
    if (!revealed) {
      setRevealed(true);
      return;
    }
    if (last) {
      onDone();
      return;
    }
    if (passing) return;
    setPassing(true);
    setRevealed(false);
  };

  const onFlipEnd = () => {
    if (!passing) return;
    setIndex((i) => i + 1);
    setPassing(false);
  };

  // If the flip animation does not report back, show the next role anyway.
  useEffect(() => {
    if (!passing) return;
    const id = setTimeout(() => {
      setIndex((i) => i + 1);
      setPassing(false);
    }, 700);
    return () => clearTimeout(id);
  }, [passing]);

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={t('secretRoles')}
        onBack={onBack}
        right={
          <Text style={{ color: colors.muted, fontSize: 13 }}>
            {digits(lang, index + 1)} / {digits(lang, dealt.length)}
          </Text>
        }
      />

      <Text style={styles.kicker}>{t('passPhone')}</Text>
      <Text style={styles.title}>{current.player.name}</Text>
      <Text style={styles.sub}>{revealed ? t('hideBefore') : t('onlyYou')}</Text>

      <View style={{ flex: 1, marginVertical: 18 }}>
        <FlipCard
          revealed={revealed}
          onFlipEnd={onFlipEnd}
          front={
            <Glass strong style={styles.face}>
              <View style={styles.faceCenter}>
                <View style={styles.ring}>
                  <Text style={{ fontSize: 30 }}>🌙</Text>
                </View>
                <Text style={styles.faceLabel}>{t('tapToReveal')}</Text>
                <Text style={styles.faceHint}>{t('revealHint')}</Text>
              </View>
            </Glass>
          }
          back={
            <View
              style={[
                styles.face,
                {
                  backgroundColor: 'rgba(255,255,255,0.07)',
                  borderWidth: 1,
                  borderColor: roleColor,
                  ...glow,
                  shadowColor: roleColor,
                },
              ]}
            >
              <View style={styles.faceCenter}>
                <Text style={[styles.roleTag, { color: roleColor }]}>{t('yourRoleTag')}</Text>
                <Text style={styles.roleName}>{roleName}</Text>
                {health > 1 ? (
                  <View style={[styles.heartPill, { borderColor: roleColor }]}>
                    <Text style={[styles.heartText, { color: roleColor }]}>
                      ❤ {t('health', { n: health })}
                    </Text>
                  </View>
                ) : null}
                <Text style={styles.roleBlurb}>{t(ROLE_BLURB[current.role])}</Text>
              </View>
            </View>
          }
        />
      </View>

      <Btn
        label={revealed ? (last ? t('startBtn') : t('hidePass')) : passing ? t('passPhone') : t('revealBtn')}
        onPress={next}
        disabled={passing}
        style={{ marginBottom: 8 }}
      />
    </View>
  );
}

function Table({
  dealt,
  onBack,
  onExit,
  onNewGame,
}: {
  dealt: Dealt[];
  onBack: () => void;
  onExit: () => void;
  onNewGame: () => void;
}) {
  const { t, lang } = useI18n();
  const [events, setEvents] = useState<Event[]>([]);
  const [showTeller, setShowTeller] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 4000);
    return () => clearTimeout(id);
  }, [flash]);

  const hitsOn = (id: string) => events.filter((e) => e.id === id).length;
  const healthOf = (d: Dealt) => Math.max(0, roleHealth(d.role) - hitsOn(d.player.id));
  const out = events.filter((e) => e.kind === 'out');
  const alive = dealt.filter((d) => healthOf(d) > 0);
  const winner = winnerOf(alive.map((d) => ({ role: d.role })));
  const winnerLabel =
    winner === 'villagers' ? t('villagersWin') : winner === 'mafia' ? t('impostersWin') : null;
  const night = out.length + 1;

  const eliminate = (d: Dealt) => {
    if (winner) return;
    haptic('medium');
    const left = healthOf(d) - 1;
    if (left > 0) {
      setEvents([...events, { id: d.player.id, name: d.player.name, role: d.role, night, kind: 'hit' }]);
      setFlash(t('noEffect'));
      return;
    }
    setEvents([...events, { id: d.player.id, name: d.player.name, role: d.role, night, kind: 'out' }]);
    setFlash(null);
  };

  const undo = () => {
    setFlash(null);
    setEvents(events.slice(0, -1));
  };

  if (showTeller) {
    return (
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header title={t('tellerTitle')} onBack={() => setShowTeller(false)} />
        <Text style={styles.kicker}>{t('tellerBtn').toUpperCase()}</Text>
        <Text style={styles.title}>{t('allRoles')}</Text>
        <Text style={styles.sub}>{t('tellerSub')}</Text>

        <ScrollView
          style={{ flex: 1, marginTop: 16 }}
          contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {dealt.map((d, i) => {
            const health = healthOf(d);
            const isOut = health <= 0;
            return (
              <View key={d.player.id} style={[styles.playerRow, isOut && { opacity: 0.55 }]}>
                <View style={styles.indexBadge}>
                  <Text style={styles.indexText}>{digits(lang, i + 1)}</Text>
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text
                    style={[styles.playerName, isOut && { textDecorationLine: 'line-through' }]}
                  >
                    {d.player.name}
                  </Text>
                  <Text style={[styles.roleSmall, { color: ROLE_COLORS[d.role] }]}>
                    {t(ROLE_NAME[d.role])}
                  </Text>
                </View>
                {roleHealth(d.role) > 1 ? (
                  <Text style={styles.heartSmall}>
                    ❤{' '}
                    {digits(lang, health)}
                    {' / '}
                    {digits(lang, roleHealth(d.role))}
                  </Text>
                ) : null}
                {isOut ? (
                  <Text style={[styles.tag, { color: colors.muted }]}>{t('outTag')}</Text>
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        <Btn label={t('hideScreen')} onPress={() => setShowTeller(false)} style={{ marginBottom: 8 }} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={t('nightTitle', { n: night })}
        onBack={onBack}
        right={
          <Soft onPress={() => setShowTeller(true)} press="select">
            <View style={styles.peekBtn}>
              <Text style={{ color: colors.pink, fontSize: 11.5, fontWeight: '700' }}>
                {t('tellerBtn')}
              </Text>
            </View>
          </Soft>
        }
      />

      <Text style={styles.kicker}>{t('tableKicker')}</Text>
      <Text style={styles.title}>{t('stillIn', { n: alive.length })}</Text>
      <Text style={styles.sub}>{winner ? t('gameOverSub') : t('voteHint')}</Text>

      {flash ? (
        <Glass style={{ padding: 12, marginTop: 12, borderColor: 'rgba(143,216,255,0.45)' }}>
          <Text style={styles.flashText}>{flash}</Text>
        </Glass>
      ) : null}

      <ScrollView
        style={{ flex: 1, marginTop: 14 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {dealt.map((d) => {
            const health = healthOf(d);
            const gone = health <= 0;
            return (
              <Soft
                key={d.player.id}
                onPress={() => !gone && eliminate(d)}
                disabled={gone || !!winner}
                style={{ width: '48.5%' }}
              >
                <View style={[styles.aliveCard, gone && { opacity: 0.42 }]}>
                  <Text style={[styles.aliveName, gone && { textDecorationLine: 'line-through' }]}>
                    {d.player.name}
                  </Text>
                  <Text style={styles.aliveRole}>
                    {gone ? t(ROLE_NAME[d.role]) : t('unknown')}
                  </Text>
                  {hitsOn(d.player.id) > 0 && !gone ? (
                    <Text style={styles.hitText}>
                      −{digits(lang, hitsOn(d.player.id))} ❤
                    </Text>
                  ) : null}
                </View>
              </Soft>
            );
          })}
        </View>

        {out.length > 0 ? (
          <View style={{ marginTop: 12, gap: 6 }}>
            <Text style={styles.logLabel}>{t('storySoFar')}</Text>
            {out.map((o) => (
              <Text key={`${o.id}-${o.night}`} style={styles.logLine}>
                {t('nightLog', {
                  n: o.night,
                  name: o.name,
                  role: t(ROLE_NAME[o.role]),
                })}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {winnerLabel ? (
        <Glass strong style={{ padding: 18, marginBottom: 12, borderColor: colors.pink }}>
          <Text style={[styles.roleTag, { color: colors.pink }]}>{t('gameOverTag')}</Text>
          <Text style={styles.winText}>{winnerLabel}</Text>
          <Text style={[styles.logLine, { marginTop: 4 }]}>{t('keepSecret')}</Text>
        </Glass>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
        <Btn
          label={t('undo')}
          variant="soft"
          onPress={undo}
          disabled={events.length === 0}
          style={{ flex: 1 }}
        />
        <Btn
          label={winnerLabel ? t('newGame') : t('playersBtn')}
          variant={winnerLabel ? 'primary' : 'soft'}
          onPress={winnerLabel ? onNewGame : onBack}
          style={{ flex: 1 }}
        />
      </View>
      <Soft onPress={onExit} press="select">
        <Text style={styles.quit}>{t('leaveGame')}</Text>
      </Soft>
    </View>
  );
}

const styles = StyleSheet.create({
  kicker: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginTop: 10,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 6,
  },
  sub: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  modeCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    backgroundColor: colors.glass,
    padding: 22,
    gap: 6,
  },
  modeBadge: {
    color: colors.pink,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  modeTitle: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 4,
  },
  modeText: {
    color: 'rgba(246,241,250,0.72)',
    fontSize: 14,
    lineHeight: 20,
  },
  webNote: {
    color: colors.amber,
    fontSize: 12.5,
    textAlign: 'center',
  },
  devCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  devDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.mint,
  },
  devTitle: {
    color: colors.text,
    fontSize: 14.5,
    fontWeight: '700',
  },
  devText: {
    color: 'rgba(167,156,182,0.85)',
    fontSize: 12.5,
    marginTop: 3,
  },
  devBadge: {
    color: colors.mint,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  stepBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
    marginTop: -3,
  },
  countText: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
  },
  input: {
    flex: 0,
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    paddingHorizontal: 18,
    color: colors.text,
    fontSize: 16,
    marginTop: 10,
  },
  warn: {
    color: colors.amber,
    fontSize: 12.5,
    marginTop: 8,
  },
  face: {
    flex: 1,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26,
  },
  faceCenter: {
    alignItems: 'center',
  },
  ring: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  faceLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
  },
  faceHint: {
    color: 'rgba(167,156,182,0.8)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 220,
    lineHeight: 19,
  },
  roleTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
  },
  roleName: {
    color: colors.text,
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
    marginTop: 10,
    textAlign: 'center',
  },
  roleBlurb: {
    color: 'rgba(246,241,250,0.75)',
    fontSize: 14.5,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 14,
    maxWidth: 260,
  },
  heartPill: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  heartText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  peekBtn: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planLabel: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  planText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    marginTop: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  aliveCard: {
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 4,
  },
  aliveName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  aliveRole: {
    color: colors.muted,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  hitText: {
    color: colors.amber,
    fontSize: 11,
    fontWeight: '700',
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  indexBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  playerName: {
    flex: 1,
    color: colors.text,
    fontSize: 15.5,
    fontWeight: '600',
  },
  roleSmall: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heartSmall: {
    color: colors.amber,
    fontSize: 11.5,
    fontWeight: '700',
  },
  tag: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  logLabel: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  logLine: {
    color: 'rgba(246,241,250,0.8)',
    fontSize: 13,
  },
  flashText: {
    color: colors.text,
    fontSize: 13.5,
    lineHeight: 19,
  },
  winText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
  quit: {
    color: 'rgba(167,156,182,0.7)',
    fontSize: 12.5,
    textAlign: 'center',
    paddingVertical: 10,
  },
});
