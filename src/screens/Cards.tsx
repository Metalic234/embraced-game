import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CARD_KINDS, cardText, deckFor, kindColor, kindNameKey, shuffle } from '../data';
import { digits, useI18n } from '../i18n';
import { colors, glow, radius } from '../theme';
import type { CardKind, CardMode, GameCard } from '../types';
import { Btn, Chip, FlipCard, haptic, Glass, Header, Soft } from '../ui';

type Filter = 'all' | CardKind;

export default function Cards({ deck, onBack }: { deck: GameCard[]; onBack: () => void }) {
  const { t, lang } = useI18n();
  const [mode, setMode] = useState<CardMode | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [card, setCard] = useState<GameCard | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [tossed, setTossed] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The bag holds the cards left in this deck. A card cannot come twice until the bag is empty.
  const bag = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const modeDeck = mode ? deckFor(deck, mode) : [];
  const pool = filter === 'all' ? modeDeck : modeDeck.filter((c) => c.kind === filter);

  const refill = (list: GameCard[], avoidId: string | null) => {
    const ids = shuffle(list.map((c) => c.id));
    if (ids.length > 1 && avoidId && ids[0] === avoidId) {
      [ids[0], ids[1]] = [ids[1], ids[0]];
    }
    bag.current = ids;
  };

  const toss = () => {
    if (pool.length === 0) return;
    haptic('medium');
    const valid = new Set(pool.map((c) => c.id));
    bag.current = bag.current.filter((id) => valid.has(id));
    if (bag.current.length === 0) refill(pool, card?.id ?? null);
    const id = bag.current.pop();
    const pick = pool.find((c) => c.id === id) ?? pool[0];
    setFlipped(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setCard(pick);
      setFlipped(true);
      setTossed((n) => n + 1);
    }, 240);
  };

  const changeFilter = (next: Filter) => {
    setFilter(next);
    setFlipped(false);
    bag.current = [];
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCard(null), 240);
  };

  const pickMode = (next: CardMode) => {
    haptic('medium');
    setMode(next);
    setFilter('all');
    setCard(null);
    setFlipped(false);
    setTossed(0);
    bag.current = [];
  };

  if (!mode) {
    return (
      <View style={{ flex: 1, paddingHorizontal: 22 }}>
        <Header title={t('cardsTitle')} onBack={onBack} />
        <Text style={styles.kicker}>{t('cardsKicker')}</Text>
        <Text style={styles.title}>{t('pickDeck')}</Text>
        <Text style={styles.sub}>{t('pickDeckSub')}</Text>

        <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
          <Soft onPress={() => pickMode('family')} press="medium">
            <View style={[styles.deckCard, glow, { borderColor: 'rgba(127,231,196,0.4)' }]}>
              <Text style={[styles.deckBadge, { color: colors.mint }]}>
                🏡 {t('cardsInDeck', { n: deckFor(deck, 'family').length })}
              </Text>
              <Text style={styles.deckTitle}>{t('deckFamily')}</Text>
              <Text style={styles.deckText}>{t('deckFamilySub')}</Text>
            </View>
          </Soft>

          <Soft onPress={() => pickMode('friends')} press="medium">
            <View style={[styles.deckCard, glow, { borderColor: 'rgba(255,92,138,0.42)' }]}>
              <Text style={[styles.deckBadge, { color: colors.pink }]}>
                🔥 {t('cardsInDeck', { n: deckFor(deck, 'friends').length })}
              </Text>
              <Text style={styles.deckTitle}>{t('deckFriends')}</Text>
              <Text style={styles.deckText}>{t('deckFriendsSub')}</Text>
            </View>
          </Soft>
        </View>

        <Text style={styles.legendText}>
          {t('yourCustom')} · {digits(lang, deck.filter((c) => c.custom).length)}
        </Text>
      </View>
    );
  }

  const accent = card ? kindColor(card.kind) : colors.violet;
  const deckName = mode === 'family' ? t('deckFamily') : t('deckFriends');

  return (
    <View style={{ flex: 1, paddingHorizontal: 22 }}>
      <Header
        title={mode === 'family' ? t('deckFamily') : t('deckFriends')}
        onBack={onBack}
        right={
          <Soft onPress={() => setMode(null)} press="select">
            <View style={styles.switchBtn}>
              <Text style={{ color: colors.muted, fontSize: 11, fontWeight: '700' }}>
                {t('changeDeck')}
              </Text>
            </View>
          </Soft>
        }
      />

      <Text style={styles.kicker}>{t('cardsKicker')}</Text>
      <Text style={styles.title}>{t('drawFate')}</Text>

      <View style={styles.filterRow}>
        <Chip
          label={t('allCards')}
          selected={filter === 'all'}
          color={colors.pink}
          right={digits(lang, modeDeck.length)}
          onPress={() => changeFilter('all')}
        />
        {CARD_KINDS.map((k) => (
          <Chip
            key={k.id}
            label={t(k.nameKey)}
            selected={filter === k.id}
            color={k.color}
            right={digits(lang, modeDeck.filter((c) => c.kind === k.id).length)}
            onPress={() => changeFilter(k.id)}
          />
        ))}
      </View>

      <View style={{ flex: 1, marginBottom: 18 }}>
        <FlipCard
          revealed={flipped}
          front={
            <LinearGradient
              colors={['rgba(167,139,250,0.20)', 'rgba(15,9,26,0.9)', 'rgba(255,92,138,0.16)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.face, { borderColor: colors.stroke }]}
            >
              <View style={styles.cardOrb} />
              <View style={styles.faceCenter}>
                <Text style={styles.cardMark}>E</Text>
                <View style={styles.dash} />
                <Text style={styles.faceLabel}>{t('tapToss')}</Text>
                <Text style={styles.faceHint}>{t('deckHint', { n: pool.length })}</Text>
              </View>
            </LinearGradient>
          }
          back={
            <View
              style={[
                styles.face,
                {
                  borderColor: accent,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  ...glow,
                  shadowColor: accent,
                },
              ]}
            >
              <View style={[styles.badge, { borderColor: accent }]}>
                <View style={[styles.badgeDot, { backgroundColor: accent }]} />
                <Text style={[styles.badgeText, { color: accent }]}>
                  {card ? t(kindNameKey(card.kind)).toUpperCase() : ''}
                </Text>
              </View>
              <ScrollView
                style={{ flexGrow: 0, maxHeight: 260 }}
                contentContainerStyle={{ paddingVertical: 18 }}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.cardText}>
                  {card ? digits(lang, cardText(card, lang)) : ''}
                </Text>
              </ScrollView>
              <Text style={styles.cardFooter}>
                {card?.custom ? t('yourCustom') : deckName}
              </Text>
            </View>
          }
        />
      </View>

      <Btn
        label={tossed === 0 ? t('tossCard') : t('tossAgain')}
        onPress={toss}
        disabled={pool.length === 0}
        style={{ marginBottom: 8 }}
      />

      <View style={styles.legend}>
        {CARD_KINDS.map((k) => (
          <View key={k.id} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: k.color }]} />
            <Text style={styles.legendText}>{t(k.hintKey)}</Text>
          </View>
        ))}
      </View>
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
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    paddingVertical: 16,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 4,
  },
  sub: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  deckCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    backgroundColor: colors.glass,
    padding: 22,
    gap: 6,
  },
  deckBadge: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  deckTitle: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '800',
    marginTop: 2,
  },
  deckText: {
    color: 'rgba(246,241,250,0.72)',
    fontSize: 14,
    lineHeight: 20,
  },
  switchBtn: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  face: {
    flex: 1,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    overflow: 'hidden',
  },
  cardOrb: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(167,139,250,0.16)',
    top: -40,
    right: -70,
  },
  faceCenter: {
    alignItems: 'center',
  },
  cardMark: {
    color: 'rgba(246,241,250,0.9)',
    fontSize: 62,
    fontWeight: '800',
    letterSpacing: -2,
  },
  dash: {
    width: 34,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderRadius: 1,
    marginVertical: 16,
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
    maxWidth: 200,
    lineHeight: 19,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 28,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  cardText: {
    color: colors.text,
    fontSize: 25,
    lineHeight: 34,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  cardFooter: {
    color: 'rgba(167,156,182,0.65)',
    fontSize: 11,
    letterSpacing: 0.6,
    position: 'absolute',
    bottom: 20,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  legendText: {
    color: 'rgba(167,156,182,0.7)',
    fontSize: 11,
  },
});
