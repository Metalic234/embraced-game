import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  dealRoles,
  MAX_PLAYERS,
  MIN_PLAYERS,
  newId,
  ROLE_BLURB,
  ROLE_COLORS,
  ROLE_NAME,
  roleSummary,
  winnerOf,
  type Dealt,
} from '../data';
import { digits, useI18n } from '../i18n';
import { colors, glow, radius } from '../theme';
import type { Player } from '../types';
import { Btn, FlipCard, Glass, haptic, Header, Soft } from '../ui';
import Multi from './Multi';

type Phase = 'setup' | 'reveal' | 'table';
type Out = { id: string; name: string; role: keyof typeof ROLE_COLORS; night: number };

export default function Mafia({ onExit }: { onExit: () => void }) {
  const [mode, setMode] = useState<'single' | 'multi' | null>(null);

  if (mode === null) {
    return <ModePick onPick={setMode} onExit={onExit} />;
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
  onPick: (mode: 'single' | 'multi') => void;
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

        {Platform.OS === 'web' ? (
          <Text style={styles.webNote}>{t('webOnly')}</Text>
        ) : null}
      </View>
    </View>
  );
}

function SingleGame({ onExit, onModes }: { onExit: () => void; onModes: () => void }) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [players, setPlayers] = useState<Player[]>([]);
  const [dealt, setDealt] = useState<Dealt[]>([]);

  const startGame = () => {
    setDealt(dealRoles(players));
    setPhase('reveal');
  };

  const backToSetup = () => {
    setDealt([]);
    setPhase('setup');
  };

  if (phase === 'reveal') {
    return <Reveal dealt={dealt} onBack={backToSetup} onDone={() => setPhase('table')} />;
  }

  if (phase === 'table') {
    return (
      <Table
        dealt={dealt}
        onBack={() => setPhase('setup')}
        onExit={onExit}
        onRestart={backToSetup}
      />
    );
  }

  return (
    <Setup
      players={players}
      setPlayers={setPlayers}
      onExit={onModes}
      onStart={startGame}
    />
  );
}

function Setup({
  players,
  setPlayers,
  onExit,
  onStart,
}: {
  players: Player[];
  setPlayers: (next: Player[]) => void;
  onExit: () => void;
  onStart: () => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState('');

  const add = () => {
    if (players.length >= MAX_PLAYERS) return;
    const clean = name.trim() || `${players.length + 1}`;
    setPlayers([...players, { id: newId(), name: clean.slice(0, 14) }]);
    setName('');
  };

  const remove = (id: string) => setPlayers(players.filter((p) => p.id !== id));
  const ready = players.length >= MIN_PLAYERS;

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title={t('mafiaTitle')} onBack={onExit} />
      <Text style={styles.kicker}>{t('tagSocial')}</Text>
      <Text style={styles.title}>{t('whoPlays')}</Text>
      <Text style={styles.sub}>{t('setupSub')}</Text>

      <View style={styles.inputRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('playerNamePlaceholder')}
          placeholderTextColor="rgba(167,156,182,0.7)"
          style={styles.input}
          maxLength={14}
          returnKeyType="done"
          onSubmitEditing={add}
        />
        <Soft onPress={add} press="medium">
          <View style={styles.addBtn}>
            <Text style={{ color: '#2B0713', fontSize: 22, fontWeight: '700', marginTop: -2 }}>
              +
            </Text>
          </View>
        </Soft>
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: 16 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {players.length === 0 ? <Text style={styles.empty}>{t('noPlayers')}</Text> : null}
        {players.map((p, i) => (
          <View key={p.id} style={styles.playerRow}>
            <View style={styles.indexBadge}>
              <Text style={styles.indexText}>{i + 1}</Text>
            </View>
            <Text style={styles.playerName}>{p.name}</Text>
            <Soft onPress={() => remove(p.id)} press="select">
              <View style={styles.removeBtn}>
                <Text style={{ color: colors.muted, fontSize: 16 }}>×</Text>
              </View>
            </Soft>
          </View>
        ))}
      </ScrollView>

      <Glass style={{ padding: 16, marginBottom: 14 }}>
        <Text style={styles.planLabel}>
          {players.length < MIN_PLAYERS
            ? t('addMore', { n: MIN_PLAYERS - players.length })
            : t('rolesFor', { n: players.length })}
        </Text>
        <Text style={styles.planText}>
          {players.length >= MIN_PLAYERS ? roleSummary(players.length, t) : t('minPlayers')}
        </Text>
      </Glass>

      <Btn label={t('dealRoles')} onPress={onStart} disabled={!ready} style={{ marginBottom: 8 }} />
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
  const current = dealt[index];
  const roleColor = ROLE_COLORS[current.role];
  const roleName = t(ROLE_NAME[current.role]);
  const last = index === dealt.length - 1;

  const next = () => {
    if (!revealed) {
      setRevealed(true);
      return;
    }
    if (last) {
      onDone();
      return;
    }
    setRevealed(false);
    setIndex(index + 1);
  };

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
                <Text style={styles.roleBlurb}>{t(ROLE_BLURB[current.role])}</Text>
              </View>
            </View>
          }
        />
      </View>

      <Btn
        label={revealed ? (last ? t('startBtn') : t('hidePass')) : t('revealBtn')}
        onPress={next}
        style={{ marginBottom: 8 }}
      />
    </View>
  );
}

function Table({
  dealt,
  onBack,
  onExit,
  onRestart,
}: {
  dealt: Dealt[];
  onBack: () => void;
  onExit: () => void;
  onRestart: () => void;
}) {
  const { t } = useI18n();
  const [out, setOut] = useState<Out[]>([]);
  const [peek, setPeek] = useState(false);

  const alive = dealt.filter((d) => !out.some((o) => o.id === d.player.id));
  const winner = winnerOf(alive.map((d) => ({ role: d.role })));
  const winnerLabel =
    winner === 'villagers' ? t('villagersWin') : winner === 'mafia' ? t('impostersWin') : null;

  const eliminate = (d: Dealt) => {
    if (winner) return;
    haptic('medium');
    setOut([
      ...out,
      { id: d.player.id, name: d.player.name, role: d.role, night: out.length + 1 },
    ]);
  };

  const undo = () => setOut(out.slice(0, -1));

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={t('nightTitle', { n: out.length + 1 })}
        onBack={onBack}
        right={
          <Soft onPress={() => setPeek(!peek)} press="select">
            <View style={[styles.peekBtn, peek && { borderColor: colors.pink }]}>
              <Text
                style={{
                  color: peek ? colors.pink : colors.muted,
                  fontSize: 11.5,
                  fontWeight: '700',
                }}
              >
                {t('peek')}
              </Text>
            </View>
          </Soft>
        }
      />

      <Text style={styles.kicker}>{t('tableKicker')}</Text>
      <Text style={styles.title}>{t('stillIn', { n: alive.length })}</Text>
      <Text style={styles.sub}>{winner ? t('gameOverSub') : t('voteHint')}</Text>

      {peek ? (
        <Glass style={{ padding: 14, marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Text style={styles.peekLabel}>{t('impostersLabel')}</Text>
          {dealt
            .filter((d) => d.role === 'mafia')
            .map((d) => (
              <Text key={d.player.id} style={{ color: colors.pink, fontSize: 13, fontWeight: '700' }}>
                {d.player.name}
              </Text>
            ))}
        </Glass>
      ) : null}

      <ScrollView
        style={{ flex: 1, marginTop: 14 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {dealt.map((d) => {
            const gone = out.some((o) => o.id === d.player.id);
            const mine = d.role === 'mafia';
            return (
              <Soft
                key={d.player.id}
                onPress={() => !gone && eliminate(d)}
                disabled={gone || !!winner}
                style={{ width: '48.5%' }}
              >
                <View
                  style={[
                    styles.aliveCard,
                    gone && { opacity: 0.42 },
                    peek && mine && !gone && { borderColor: 'rgba(255,92,138,0.55)' },
                  ]}
                >
                  <Text style={[styles.aliveName, gone && { textDecorationLine: 'line-through' }]}>
                    {d.player.name}
                  </Text>
                  <Text style={styles.aliveRole}>
                    {gone || peek ? t(ROLE_NAME[d.role]) : t('unknown')}
                  </Text>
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
          disabled={out.length === 0}
          style={{ flex: 1 }}
        />
        <Btn
          label={winnerLabel ? t('newGame') : t('playersBtn')}
          variant={winnerLabel ? 'primary' : 'soft'}
          onPress={winnerLabel ? onRestart : onBack}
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
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    paddingHorizontal: 18,
    color: colors.text,
    fontSize: 15.5,
  },
  addBtn: {
    width: 54,
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.pink,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  empty: {
    color: 'rgba(167,156,182,0.7)',
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 6,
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
    fontSize: 16,
    fontWeight: '600',
  },
  removeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.05)',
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
  peekBtn: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peekLabel: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.6,
    alignSelf: 'center',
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
