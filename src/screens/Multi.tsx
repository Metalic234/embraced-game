import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ROLE_BLURB, ROLE_COLORS, ROLE_NAME, roleHealth, type RoleId } from '../data';
import { useI18n } from '../i18n';
import {
  LanClient,
  LanHost,
  discoverGames,
  type ClientStatus,
  type FoundGame,
  type HostSnapshot,
} from '../net/lan';
import { TCP_PORT, type View as GameView, type ViewPlayer } from '../net/protocol';
import { colors, glow, radius } from '../theme';
import { Btn, Glass, Header, Soft } from '../ui';

export default function Multi({ onExit }: { onExit: () => void }) {
  const { t } = useI18n();
  const [step, setStep] = useState<'menu' | 'host' | 'join'>('menu');

  if (Platform.OS === 'web') {
    return (
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header title={t('multiTitle')} onBack={onExit} />
        <Text style={styles.kicker}>{t('modeMultiBadge')}</Text>
        <Text style={styles.title}>{t('multiTitle')}</Text>
        <Glass style={{ padding: 18, marginTop: 18 }}>
          <Text style={styles.body}>{t('webOnly')}</Text>
        </Glass>
      </View>
    );
  }

  if (step === 'host') {
    return <HostRoom onExit={onExit} onBack={() => setStep('menu')} />;
  }

  if (step === 'join') {
    return <JoinRoom onExit={onExit} onBack={() => setStep('menu')} />;
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title={t('multiTitle')} onBack={onExit} />
      <Text style={styles.kicker}>{t('modeMultiBadge')}</Text>
      <Text style={styles.title}>{t('multiTitle')}</Text>
      <Text style={styles.sub}>{t('multiIntro')}</Text>

      <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
        <Soft onPress={() => setStep('host')} press="medium">
          <View style={[styles.choiceCard, glow, { borderColor: 'rgba(255,92,138,0.35)' }]}>
            <Text style={styles.choiceTitle}>📶 {t('createGame')}</Text>
            <Text style={styles.choiceText}>{t('createGameSub')}</Text>
          </View>
        </Soft>
        <Soft onPress={() => setStep('join')} press="medium">
          <View style={[styles.choiceCard, glow, { borderColor: 'rgba(167,139,250,0.4)' }]}>
            <Text style={styles.choiceTitle}>🔍 {t('joinGame')}</Text>
            <Text style={styles.choiceText}>{t('joinGameSub')}</Text>
          </View>
        </Soft>
      </View>
    </View>
  );
}

function RoleBadge({ role }: { role: RoleId }) {
  const { t } = useI18n();
  const color = ROLE_COLORS[role];
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: color,
        borderRadius: 12,
        paddingHorizontal: 9,
        height: 24,
      }}
    >
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ color, fontSize: 10.5, fontWeight: '800', letterSpacing: 1 }}>
        {t(ROLE_NAME[role])}
      </Text>
    </View>
  );
}

function HostRoom({ onExit, onBack }: { onExit: () => void; onBack: () => void }) {
  const { t } = useI18n();
  // Host screen shows every role, because the host is the teller.
  const [snap, setSnap] = useState<HostSnapshot | null>(null);
  const hostRef = useRef<LanHost | null>(null);

  useEffect(() => {
    const host = new LanHost('Embraced');
    host.onChange = (next) => setSnap({ ...next });
    hostRef.current = host;
    host.start();
    return () => {
      host.onChange = () => {};
      host.stop();
      hostRef.current = null;
    };
  }, []);

  const players = snap?.players ?? [];
  const inGame = snap?.phase === 'playing' || snap?.phase === 'over';

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={t('multiTitle')}
        onBack={() => {
          hostRef.current?.stop();
          onBack();
        }}
        right={<Text style={styles.headerTag}>{t('hostTag')}</Text>}
      />

      {!inGame ? (
        <>
          <Text style={styles.kicker}>{t('lobby')}</Text>
          <Text style={styles.title}>{t('waitingPlayers')}</Text>
          <Text style={styles.sub}>{t('hostHint')}</Text>

          <Glass style={{ padding: 16, marginTop: 14 }}>
            <Text style={styles.label}>{t('gameAddress')}</Text>
            <Text style={styles.ipText}>{snap?.ip ? `${snap.ip}` : '…'}</Text>
            {!snap?.ip ? <Text style={styles.warn}>{t('networkOff')}</Text> : null}
          </Glass>
        </>
      ) : (
        <>
          <Text style={styles.kicker}>{t('tableKicker')}</Text>
          <Text style={styles.title}>{t('nightTitle', { n: snap?.night ?? 1 })}</Text>
          <Text style={styles.sub}>{snap?.phase === 'over' ? t('gameOverSub') : t('tapToOut')}</Text>
        </>
      )}

      <ScrollView
        style={{ flex: 1, marginTop: 14 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>
          {t('playersLabel')} {players.length > 0 ? `· ${players.length}` : ''}
        </Text>
        {players.length === 0 ? (
          <Glass style={{ padding: 16 }}>
            <Text style={styles.body}>{t('noGames')}</Text>
          </Glass>
        ) : null}

        {players.map((p) => {
          const gone = !p.alive;
          return (
            <Soft
              key={p.id}
              onPress={() => hostRef.current?.eliminate(p.id)}
              disabled={snap?.phase !== 'playing' || gone}
              press="select"
            >
              <View
                style={[
                  styles.playerRow,
                  gone && { opacity: 0.5 },
                  p.ready && snap?.phase === 'lobby' && { borderColor: 'rgba(127,231,196,0.5)' },
                ]}
              >
                <View style={{ flex: 1, gap: 6 }}>
                  <Text
                    style={[styles.playerName, gone && { textDecorationLine: 'line-through' }]}
                  >
                    {p.name}
                  </Text>
                  {p.role ? <RoleBadge role={p.role} /> : null}
                </View>
                {p.role && roleHealth(p.role) > 1 ? (
                  <Text style={styles.health}>
                    ❤ {p.health ?? roleHealth(p.role)}
                  </Text>
                ) : null}
                {snap?.phase === 'lobby' ? (
                  <Text style={[styles.tag, { color: p.ready ? colors.mint : colors.muted }]}>
                    {p.ready ? t('readyTag') : t('notReadyTag')}
                  </Text>
                ) : null}
              </View>
            </Soft>
          );
        })}

        {inGame && snap && snap.log.length > 0 ? (
          <View style={{ marginTop: 12, gap: 6 }}>
            <Text style={styles.label}>{t('storySoFar')}</Text>
            {snap.log.map((entry, i) => (
              <Text key={`${entry.name}-${i}`} style={styles.logLine}>
                {t('nightLog', {
                  n: entry.night,
                  name: entry.name,
                  role: t(ROLE_NAME[entry.role]),
                })}
              </Text>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {snap?.phase === 'over' && snap.winner ? (
        <Glass strong style={{ padding: 18, marginBottom: 12, borderColor: colors.pink }}>
          <Text style={[styles.label, { color: colors.pink }]}>{t('gameOverTag')}</Text>
          <Text style={styles.winText}>
            {snap.winner === 'mafia' ? t('impostersWin') : t('villagersWin')}
          </Text>
        </Glass>
      ) : null}

      {!inGame ? (
        <>
          <Text style={styles.helper}>
            {players.length < 3
              ? t('needThree')
              : snap?.allReady
                ? t('allReady')
                : t('waitingReady')}
          </Text>
          <Btn
            label={t('startBtn')}
            onPress={() => hostRef.current?.startGame()}
            disabled={!snap?.canStart}
            style={{ marginBottom: 8 }}
          />
        </>
      ) : (
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
          <Btn
            label={t('undo')}
            variant="soft"
            onPress={() => hostRef.current?.undo()}
            disabled={!snap || snap.log.length === 0}
            style={{ flex: 1 }}
          />
          <Btn
            label={t('newGame')}
            onPress={() => hostRef.current?.newRound()}
            style={{ flex: 1 }}
          />
        </View>
      )}

      <Soft onPress={onExit} press="select">
        <Text style={styles.quit}>{t('leaveGame')}</Text>
      </Soft>
    </View>
  );
}

function JoinRoom({ onExit, onBack }: { onExit: () => void; onBack: () => void }) {
  const { t } = useI18n();
  const [games, setGames] = useState<FoundGame[]>([]);
  const [name, setName] = useState('');
  const [manualIp, setManualIp] = useState('');
  const [status, setStatus] = useState<ClientStatus>('idle');
  const [view, setView] = useState<GameView | null>(null);
  const clientRef = useRef<LanClient | null>(null);

  useEffect(() => {
    const stop = discoverGames(setGames);
    return () => {
      stop();
      clientRef.current?.close();
    };
  }, []);

  const join = (ip: string, port: number) => {
    const client = clientRef.current ?? new LanClient();
    clientRef.current = client;
    client.onView = (next) => setView(next);
    client.onStatus = (next) => setStatus(next);
    setView(null);
    client.connect(ip, port, name.trim() || 'Player');
  };

  const leave = () => {
    const client = clientRef.current;
    if (client) {
      client.onView = () => {};
      client.onStatus = () => {};
      client.close();
    }
    clientRef.current = null;
    setView(null);
    setStatus('idle');
    onBack();
  };

  const connected = status === 'joined' && view;
  const myReady = view?.players.find((p) => p.id === view.you?.id)?.ready ?? false;

  if (connected && view) {
    return (
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header
          title={view.phase === 'lobby' ? t('lobby') : t('multiTitle')}
          onBack={leave}
          right={<Text style={styles.headerTag}>{view.you?.name ?? ''}</Text>}
        />

        {view.phase === 'lobby' ? (
          <>
            <Text style={styles.kicker}>{t('lobby')}</Text>
            <Text style={styles.title}>{t('waitingHost')}</Text>
            <Text style={styles.sub}>{t('hostHint')}</Text>
          </>
        ) : (
          <>
            <Text style={styles.kicker}>{t('tableKicker')}</Text>
            <Text style={styles.title}>
              {view.time === 'day'
                ? t('dayTitle', { n: view.night })
                : t('nightTitle', { n: view.night })}
            </Text>
            <Text style={styles.sub}>
              {view.phase === 'over' ? t('gameOverSub') : t('waitingHost')}
            </Text>
          </>
        )}

        <ScrollView
          style={{ flex: 1, marginTop: 14 }}
          contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {view.you?.role ? (
            <Glass
              strong
              style={{
                padding: 20,
                borderColor: ROLE_COLORS[view.you.role],
                ...glow,
                shadowColor: ROLE_COLORS[view.you.role],
              }}
            >
              <Text style={[styles.label, { color: ROLE_COLORS[view.you.role] }]}>
                {t('yourRole')}
              </Text>
              <Text style={styles.roleName}>{t(ROLE_NAME[view.you.role])}</Text>
              {roleHealth(view.you.role) > 1 ? (
                <Text style={[styles.health, { marginBottom: 6 }]}>
                  ❤ {t('health', { n: view.you.health ?? roleHealth(view.you.role) })}
                </Text>
              ) : null}
              <Text style={styles.body}>{t(ROLE_BLURB[view.you.role])}</Text>
              {!view.you.alive ? (
                <Text style={[styles.warn, { marginTop: 8 }]}>{t('youAreOut')}</Text>
              ) : null}
            </Glass>
          ) : null}

          {view.mates.length > 0 ? (
            <Glass style={{ padding: 14 }}>
              <Text style={styles.label}>{t('yourTeam')}</Text>
              <Text style={styles.playerName}>{view.mates.join(' · ')}</Text>
            </Glass>
          ) : null}

          <Text style={styles.label}>
            {view.phase === 'lobby' ? t('playersLabel') : t('aliveList')}
          </Text>
          {(view.phase === 'lobby'
            ? view.players
            : view.players.filter((p) => p.alive)
          ).map((p) => (
            <PlayerLine key={p.id} player={p} youId={view.you?.id} showRole={view.phase === 'over'} />
          ))}

          {view.log.length > 0 ? (
            <View style={{ marginTop: 10, gap: 6 }}>
              <Text style={styles.label}>{t('storySoFar')}</Text>
              {view.log.map((entry, i) => (
                <Text key={`${entry.name}-${i}`} style={styles.logLine}>
                  {t('nightLog', {
                    n: entry.night,
                    name: entry.name,
                    role: t(ROLE_NAME[entry.role]),
                  })}
                </Text>
              ))}
            </View>
          ) : null}
        </ScrollView>

        {view.phase === 'over' && view.winner ? (
          <Glass strong style={{ padding: 18, marginBottom: 12, borderColor: colors.pink }}>
            <Text style={[styles.label, { color: colors.pink }]}>{t('gameOverTag')}</Text>
            <Text style={styles.winText}>
              {view.winner === 'mafia' ? t('impostersWin') : t('villagersWin')}
            </Text>
          </Glass>
        ) : null}

        {view.phase === 'lobby' ? (
          <Btn
            label={myReady ? t('notReadyBtn') : t('readyBtn')}
            variant={myReady ? 'soft' : 'primary'}
            onPress={() => clientRef.current?.setReady(!myReady)}
            style={{ marginBottom: 8 }}
          />
        ) : null}

        <Soft onPress={leave} press="select">
          <Text style={styles.quit}>{t('leaveRoom')}</Text>
        </Soft>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header title={t('joinGame')} onBack={onBack} />
      <Text style={styles.kicker}>{t('modeMultiBadge')}</Text>
      <Text style={styles.title}>{t('searching')}</Text>
      <Text style={styles.sub}>{t('joinGameSub')}</Text>

      <View style={{ marginTop: 16 }}>
        <Text style={styles.label}>{t('yourName')}</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t('playerNamePlaceholder')}
          placeholderTextColor="rgba(167,156,182,0.7)"
          style={styles.input}
          maxLength={14}
        />
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: 16 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {status === 'connecting' ? (
          <Text style={styles.helper}>{t('connecting')}</Text>
        ) : null}
        {status === 'error' || status === 'closed' ? (
          <Text style={styles.warn}>{t('hostLeft')}</Text>
        ) : null}

        {games.length === 0 ? (
          <Glass style={{ padding: 16 }}>
            <Text style={styles.body}>{t('noGames')}</Text>
          </Glass>
        ) : null}

        {games.map((g) => (
          <Soft key={g.key} onPress={() => join(g.ip, g.port)} press="medium">
            <View style={styles.gameRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.playerName}>{g.game}</Text>
                <Text style={styles.small}>{g.ip}</Text>
              </View>
              <Text style={{ color: colors.mint, fontSize: 13, fontWeight: '700' }}>
                {t('joinGame')} →
              </Text>
            </View>
          </Soft>
        ))}

        <View style={{ marginTop: 12 }}>
          <Text style={styles.label}>{t('joinByIp')}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={manualIp}
              onChangeText={setManualIp}
              placeholder={t('ipPlaceholder')}
              placeholderTextColor="rgba(167,156,182,0.7)"
              style={[styles.input, { flex: 1 }]}
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
            />
            <Btn
              label={t('connect')}
              variant="soft"
              onPress={() => manualIp.trim() && join(manualIp.trim(), TCP_PORT)}
              style={{ minWidth: 116 }}
            />
          </View>
          <Text style={styles.helper}>{t('ipHint')}</Text>
        </View>
      </ScrollView>

      <Soft onPress={onExit} press="select">
        <Text style={styles.quit}>{t('leaveGame')}</Text>
      </Soft>
    </View>
  );
}

function PlayerLine({
  player,
  youId,
  showRole,
}: {
  player: ViewPlayer;
  youId?: string;
  showRole?: boolean;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.playerRow}>
      <Text style={styles.playerName}>
        {player.name}
        {player.id === youId ? ` (${t('you')})` : ''}
      </Text>
      {showRole && player.role ? (
        <RoleBadge role={player.role} />
      ) : player.ready && !showRole ? (
        <Text style={[styles.tag, { color: colors.mint }]}>{t('readyTag')}</Text>
      ) : null}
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
    fontSize: 30,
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
  body: {
    color: 'rgba(246,241,250,0.78)',
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.7,
    marginBottom: 8,
  },
  choiceCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    backgroundColor: colors.glass,
    padding: 22,
    gap: 6,
  },
  choiceTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  choiceText: {
    color: 'rgba(246,241,250,0.72)',
    fontSize: 14,
    lineHeight: 20,
  },
  headerTag: {
    color: colors.pink,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  ipText: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  warn: {
    color: colors.amber,
    fontSize: 12.5,
    lineHeight: 18,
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
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  playerName: {
    flex: 1,
    color: colors.text,
    fontSize: 15.5,
    fontWeight: '600',
  },
  small: {
    color: 'rgba(167,156,182,0.75)',
    fontSize: 12,
    marginTop: 3,
  },
  tag: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  health: {
    color: colors.amber,
    fontSize: 12.5,
    fontWeight: '800',
  },
  roleName: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 8,
  },
  logLine: {
    color: 'rgba(246,241,250,0.8)',
    fontSize: 13,
  },
  winText: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  helper: {
    color: 'rgba(167,156,182,0.8)',
    fontSize: 12.5,
    textAlign: 'center',
    marginBottom: 10,
  },
  input: {
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    paddingHorizontal: 16,
    color: colors.text,
    fontSize: 15.5,
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: 'rgba(127,231,196,0.35)',
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  quit: {
    color: 'rgba(167,156,182,0.7)',
    fontSize: 12.5,
    textAlign: 'center',
    paddingVertical: 10,
  },
});
