import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MAX_PLAYERS, ROLE_BLURB, ROLE_COLORS, ROLE_NAME, roleHealth, type RoleId } from '../data';
import { digits, useI18n } from '../i18n';
import { LanHost, type HostSnapshot } from '../net/lan';
import type { View as GameView } from '../net/protocol';
import { colors, glow, radius } from '../theme';
import { Btn, Glass, Header, Soft } from '../ui';

// Developer mode for Mafia. One phone hosts a full 15 player game with test
// players, and you can open any player's phone screen to check what they see.
export default function MafiaDev({ onExit }: { onExit: () => void }) {
  const { t, lang } = useI18n();
  const [snap, setSnap] = useState<HostSnapshot | null>(null);
  const [watching, setWatching] = useState<string | null>(null);
  const [view, setView] = useState<GameView | null>(null);
  const hostRef = useRef<LanHost | null>(null);
  const watchingRef = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const host = new LanHost('Embraced');
    host.onChange = (next) => {
      setSnap({ ...next });
      const id = watchingRef.current;
      if (id) setView(host.viewForPlayer(id));
    };
    hostRef.current = host;
    host.start();
    host.addBots(MAX_PLAYERS);
    return () => {
      host.onChange = () => {};
      host.stop();
      hostRef.current = null;
    };
  }, []);

  const watch = (id: string | null) => {
    watchingRef.current = id;
    setWatching(id);
    setView(id ? (hostRef.current?.viewForPlayer(id) ?? null) : null);
  };

  if (Platform.OS === 'web') {
    return (
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header title={t('mafiaDev')} onBack={onExit} />
        <Text style={styles.kicker}>{t('mafiaDevBadge')}</Text>
        <Text style={styles.title}>{t('mafiaDev')}</Text>
        <Glass style={{ padding: 18, marginTop: 18 }}>
          <Text style={styles.body}>{t('webOnly')}</Text>
        </Glass>
      </View>
    );
  }

  if (watching && view) {
    const me = view.you;
    return (
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header
          title={me?.name ?? ''}
          onBack={() => watch(null)}
          right={<Text style={styles.badge}>{t('mafiaDevBadge')}</Text>}
        />
        <Text style={styles.kicker}>{t('mafiaDevViewSub')}</Text>
        <Text style={styles.title}>
          {view.phase === 'lobby' ? t('lobby') : t('nightTitle', { n: view.night })}
        </Text>

        <ScrollView
          style={{ flex: 1, marginTop: 12 }}
          contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {me?.role ? (
            <Glass
              strong
              style={{
                padding: 18,
                borderColor: ROLE_COLORS[me.role],
                ...glow,
                shadowColor: ROLE_COLORS[me.role],
              }}
            >
              <Text style={[styles.label, { color: ROLE_COLORS[me.role] }]}>{t('yourRole')}</Text>
              <Text style={styles.roleName}>{t(ROLE_NAME[me.role])}</Text>
              {roleHealth(me.role) > 1 ? (
                <Text style={styles.healthText}>
                  ❤ {t('health', { n: me.health ?? roleHealth(me.role) })}
                </Text>
              ) : null}
              <Text style={styles.body}>{t(ROLE_BLURB[me.role])}</Text>
              {!me.alive ? <Text style={styles.out}>{t('youAreOut')}</Text> : null}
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
          {(view.phase === 'lobby' ? view.players : view.players.filter((p) => p.alive)).map((p) => (
            <View key={p.id} style={styles.row}>
              <Text style={styles.playerName}>
                {p.name}
                {p.id === me?.id ? ` (${t('you')})` : ''}
              </Text>
              {view.phase === 'over' && p.role ? (
                <Text style={[styles.roleSmall, { color: ROLE_COLORS[p.role] }]}>
                  {t(ROLE_NAME[p.role])}
                </Text>
              ) : null}
            </View>
          ))}

          {view.log.length > 0 ? (
            <View style={{ marginTop: 6, gap: 6 }}>
              <Text style={styles.label}>{t('storySoFar')}</Text>
              {view.log.map((entry, i) => (
                <Text key={`${entry.name}-${i}`} style={styles.logLine}>
                  {t('nightLog', { n: entry.night, name: entry.name, role: t(ROLE_NAME[entry.role]) })}
                </Text>
              ))}
            </View>
          ) : null}
        </ScrollView>

        <Btn label={t('mafiaDevBack')} onPress={() => watch(null)} style={{ marginBottom: 8 }} />
      </View>
    );
  }

  const players = snap?.players ?? [];
  const inGame = snap?.phase === 'playing' || snap?.phase === 'over';

  const eliminate = (id: string, role: RoleId | null) => {
    if (snap?.phase !== 'playing' || !role) return;
    hostRef.current?.eliminate(id);
  };

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={t('mafiaDev')}
        onBack={() => {
          hostRef.current?.stop();
          onExit();
        }}
        right={<Text style={styles.badge}>{t('mafiaDevBadge')}</Text>}
      />

      <Text style={styles.kicker}>{inGame ? t('tableKicker') : t('lobby')}</Text>
      <Text style={styles.title}>
        {inGame ? t('nightTitle', { n: snap?.night ?? 1 }) : t('mafiaDevPlayers', { n: players.length })}
      </Text>
      <Text style={styles.sub}>{inGame ? t('mafiaDevWatchHint') : t('mafiaDevSub')}</Text>

      {!inGame ? (
        <Glass style={{ padding: 14, marginTop: 12 }}>
          <Text style={styles.label}>{t('gameAddress')}</Text>
          <Text style={styles.ipText}>{snap?.ip ? snap.ip : '…'}</Text>
        </Glass>
      ) : null}

      <ScrollView
        style={{ flex: 1, marginTop: 12 }}
        contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {players.map((p, i) => {
          const gone = !p.alive;
          return (
            <View key={p.id} style={[styles.row, gone && { opacity: 0.5 }]}>
              <Soft
                onPress={() => eliminate(p.id, p.role)}
                disabled={snap?.phase !== 'playing' || gone || !p.role}
                press="select"
                style={{ flex: 1 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                  <View style={styles.index}>
                    <Text style={styles.indexText}>{digits(lang, i + 1)}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={[styles.playerName, gone && { textDecorationLine: 'line-through' }]}>
                      {p.name}
                    </Text>
                    {p.role ? (
                      <Text style={[styles.roleSmall, { color: ROLE_COLORS[p.role] }]}>
                        {t(ROLE_NAME[p.role])}
                        {roleHealth(p.role) > 1 ? ` · ❤ ${digits(lang, p.health)}` : ''}
                      </Text>
                    ) : (
                      <Text style={styles.roleSmall}>{t('unknown')}</Text>
                    )}
                  </View>
                </View>
              </Soft>
              <Soft onPress={() => watch(p.id)} press="select">
                <View style={styles.eye}>
                  <Text style={{ fontSize: 15 }}>👁</Text>
                </View>
              </Soft>
            </View>
          );
        })}
      </ScrollView>

      {snap?.phase === 'over' && snap.winner ? (
        <Glass strong style={{ padding: 16, marginBottom: 10, borderColor: colors.pink }}>
          <Text style={[styles.label, { color: colors.pink }]}>{t('gameOverTag')}</Text>
          <Text style={styles.winText}>
            {snap.winner === 'mafia' ? t('impostersWin') : t('villagersWin')}
          </Text>
        </Glass>
      ) : null}

      {!inGame ? (
        <Btn
          label={t('startBtn')}
          onPress={() => hostRef.current?.startGame()}
          disabled={!snap?.canStart}
          style={{ marginBottom: 8 }}
        />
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
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 6,
  },
  sub: {
    color: colors.muted,
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 6,
  },
  body: {
    color: 'rgba(246,241,250,0.78)',
    fontSize: 14,
    lineHeight: 20,
  },
  badge: {
    color: colors.mint,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  label: {
    color: colors.muted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  ipText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  index: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    color: colors.muted,
    fontSize: 11.5,
    fontWeight: '700',
  },
  playerName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  roleSmall: {
    color: colors.muted,
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  roleName: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  healthText: {
    color: colors.amber,
    fontSize: 12.5,
    fontWeight: '800',
    marginBottom: 6,
  },
  out: {
    color: colors.amber,
    fontSize: 12.5,
    marginTop: 8,
  },
  eye: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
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
});
