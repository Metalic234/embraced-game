import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  dealRoles,
  MAX_PLAYERS,
  MIN_PLAYERS,
  newId,
  ROLES,
  roleSummary,
  type Dealt,
} from '../data';
import { colors, glow, radius } from '../theme';
import type { Player } from '../types';
import { Btn, FlipCard, Glass, haptic, Header, Soft } from '../ui';

type Phase = 'setup' | 'reveal' | 'table';
type Out = { id: string; name: string; role: keyof typeof ROLES; night: number };

export default function Mafia({ onExit }: { onExit: () => void }) {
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
    return (
      <Reveal
        dealt={dealt}
        onBack={backToSetup}
        onDone={() => setPhase('table')}
      />
    );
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
      onExit={onExit}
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
  const [name, setName] = useState('');

  const add = () => {
    if (players.length >= MAX_PLAYERS) return;
    const clean = name.trim() || `Player ${players.length + 1}`;
    setPlayers([...players, { id: newId(), name: clean.slice(0, 14) }]);
    setName('');
  };

  const remove = (id: string) => setPlayers(players.filter((p) => p.id !== id));
  const ready = players.length >= MIN_PLAYERS;

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title="Embraced" onBack={onExit} />
      <Text style={styles.kicker}>SOCIAL DEDUCTION</Text>
      <Text style={styles.title}>Who is playing?</Text>
      <Text style={styles.sub}>
        One phone. Add every player, then pass it around in secret.
      </Text>

      <View style={styles.inputRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Player name"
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
        {players.length === 0 ? (
          <Text style={styles.empty}>
            No players yet. Tap + to add, or press + with an empty field.
          </Text>
        ) : null}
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
            ? `ADD ${MIN_PLAYERS - players.length} MORE TO START`
            : `ROLES FOR ${players.length} PLAYERS`}
        </Text>
        <Text style={styles.planText}>
          {players.length >= MIN_PLAYERS ? roleSummary(players.length) : '3 players minimum'}
        </Text>
      </Glass>

      <Btn label="Deal roles" onPress={onStart} disabled={!ready} style={{ marginBottom: 8 }} />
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
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = dealt[index];
  const role = ROLES[current.role];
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
        title="Secret roles"
        onBack={onBack}
        right={
          <Text style={{ color: colors.muted, fontSize: 13 }}>
            {index + 1} / {dealt.length}
          </Text>
        }
      />

      <Text style={styles.kicker}>PASS THE PHONE</Text>
      <Text style={styles.title}>{current.player.name}</Text>
      <Text style={styles.sub}>
        {revealed ? 'Hide the screen before you pass it on.' : 'Only you should look at this screen.'}
      </Text>

      <View style={{ flex: 1, marginVertical: 18 }}>
        <FlipCard
          revealed={revealed}
          front={
            <Glass strong style={styles.face}>
              <View style={styles.faceCenter}>
                <View style={styles.ring}>
                  <Text style={{ fontSize: 30 }}>🌙</Text>
                </View>
                <Text style={styles.faceLabel}>TAP BELOW TO REVEAL</Text>
                <Text style={styles.faceHint}>Your role stays on this screen until you hide it.</Text>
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
                  borderColor: role.color,
                  ...glow,
                  shadowColor: role.color,
                },
              ]}
            >
              <View style={styles.faceCenter}>
                <Text style={[styles.roleTag, { color: role.color }]}>YOUR ROLE</Text>
                <Text style={styles.roleName}>{role.name}</Text>
                <Text style={styles.roleBlurb}>{role.blurb}</Text>
              </View>
            </View>
          }
        />
      </View>

      <Btn
        label={revealed ? (last ? 'Start the game' : 'Hide and pass') : 'Reveal my role'}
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
  const [out, setOut] = useState<Out[]>([]);
  const [peek, setPeek] = useState(false);

  const alive = dealt.filter((d) => !out.some((o) => o.id === d.player.id));
  const mafiaAlive = alive.filter((d) => d.role === 'mafia');
  const othersAlive = alive.length - mafiaAlive.length;
  const winner =
    mafiaAlive.length === 0
      ? 'Villagers win'
      : mafiaAlive.length >= othersAlive
        ? 'Embraced win'
        : null;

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
        title={`Night ${out.length + 1}`}
        onBack={onBack}
        right={
          <Soft onPress={() => setPeek(!peek)} press="select">
            <View style={[styles.peekBtn, peek && { borderColor: colors.pink }]}>
              <Text style={{ color: peek ? colors.pink : colors.muted, fontSize: 11.5, fontWeight: '700' }}>
                PEEK
              </Text>
            </View>
          </Soft>
        }
      />

      <Text style={styles.kicker}>THE TABLE</Text>
      <Text style={styles.title}>
        {alive.length} still in
      </Text>
      <Text style={styles.sub}>
        {winner ? 'The game is over.' : 'Tap the player the group votes out.'}
      </Text>

      {peek ? (
        <Glass style={{ padding: 14, marginTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Text style={styles.peekLabel}>EMBRACED:</Text>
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
                    {gone || peek ? ROLES[d.role].name : 'Unknown'}
                  </Text>
                </View>
              </Soft>
            );
          })}
        </View>

        {out.length > 0 ? (
          <View style={{ marginTop: 12, gap: 6 }}>
            <Text style={styles.logLabel}>THE STORY SO FAR</Text>
            {out.map((o) => (
              <Text key={`${o.id}-${o.night}`} style={styles.logLine}>
                Night {o.night} · {o.name} was {ROLES[o.role].name}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {winner ? (
        <Glass strong style={{ padding: 18, marginBottom: 12, borderColor: colors.pink }}>
          <Text style={[styles.roleTag, { color: colors.pink }]}>GAME OVER</Text>
          <Text style={styles.winText}>{winner}</Text>
          <Text style={[styles.logLine, { marginTop: 4 }]}>Keep your roles secret next round.</Text>
        </Glass>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
        <Btn label="Undo" variant="soft" onPress={undo} disabled={out.length === 0} style={{ flex: 1 }} />
        <Btn
          label={winner ? 'New game' : 'Players'}
          variant={winner ? 'primary' : 'soft'}
          onPress={winner ? onRestart : onBack}
          style={{ flex: 1 }}
        />
      </View>
      <Soft onPress={onExit} press="select">
        <Text style={styles.quit}>Leave the game</Text>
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
